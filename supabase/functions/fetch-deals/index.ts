import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface RentCastListing {
  id?: string;
  formattedAddress?: string;
  addressLine1?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  latitude?: number;
  longitude?: number;
  price?: number;
  bedrooms?: number;
  bathrooms?: number;
  squareFootage?: number;
  lotSize?: number;
  yearBuilt?: number;
  propertyType?: string;
  daysOnMarket?: number;
  status?: string;
  description?: string;
  remarks?: string;
  publicRemarks?: string;
  photos?: string[];
  photoUrl?: string;
  listingUrl?: string;
  url?: string;
  mlsNumber?: string;
  history?: Record<string, { event?: string; priceChange?: boolean }>;
  listingAgent?: { name?: string; phone?: string; email?: string };
  listingOffice?: { name?: string; phone?: string; email?: string };
}

// Keyword signals commonly used in listing remarks for properties investors flip.
// Weighted heuristic, not a guarantee -- always eyeball the listing before contacting the agent.
const FIXER_KEYWORDS: { pattern: RegExp; weight: number; label: string }[] = [
  { pattern: /fixer[\s-]?upper/i, weight: 20, label: "fixer-upper" },
  { pattern: /handyman special/i, weight: 20, label: "handyman special" },
  { pattern: /investor special/i, weight: 18, label: "investor special" },
  { pattern: /\btlc\b/i, weight: 15, label: "needs TLC" },
  { pattern: /as[\s-]?is\b/i, weight: 12, label: "sold as-is" },
  { pattern: /cash (buyers?|only|offers?)/i, weight: 15, label: "cash only" },
  { pattern: /needs? (work|renovation|repairs?|updating)/i, weight: 15, label: "needs work" },
  { pattern: /\brehab\b/i, weight: 15, label: "rehab" },
  { pattern: /distressed/i, weight: 15, label: "distressed" },
  { pattern: /foreclosure/i, weight: 15, label: "foreclosure" },
  { pattern: /short sale/i, weight: 12, label: "short sale" },
  { pattern: /estate sale/i, weight: 10, label: "estate sale" },
  { pattern: /diamond in the rough/i, weight: 15, label: "diamond in the rough" },
  { pattern: /great bones/i, weight: 12, label: "great bones" },
  { pattern: /bring your (contractor|imagination|vision)/i, weight: 15, label: "bring your contractor" },
  { pattern: /motivated seller/i, weight: 10, label: "motivated seller" },
  { pattern: /no financing/i, weight: 10, label: "no financing" },
  { pattern: /priced to sell/i, weight: 8, label: "priced to sell" },
  { pattern: /value[\s-]?add/i, weight: 12, label: "value-add" },
  { pattern: /\boutdated\b/i, weight: 8, label: "outdated" },
];

function scoreListing(listing: RentCastListing): { score: number; signals: string[] } {
  const text = [listing.description, listing.remarks, listing.publicRemarks]
    .filter(Boolean)
    .join(" ");
  let score = 0;
  const signals: string[] = [];

  for (const { pattern, weight, label } of FIXER_KEYWORDS) {
    if (pattern.test(text)) {
      score += weight;
      signals.push(label);
    }
  }

  const dom = listing.daysOnMarket ?? 0;
  if (dom >= 90) {
    score += 15;
    signals.push("90+ days on market");
  } else if (dom >= 45) {
    score += 10;
    signals.push("45+ days on market");
  } else if (dom >= 21) {
    score += 5;
    signals.push("3+ weeks on market");
  }

  const yearBuilt = listing.yearBuilt ?? null;
  if (yearBuilt) {
    if (yearBuilt < 1960) {
      score += 12;
      signals.push("built before 1960");
    } else if (yearBuilt < 1980) {
      score += 7;
      signals.push("built before 1980");
    }
  }

  const price = listing.price ?? 0;
  const sqft = listing.squareFootage ?? 0;
  if (price && sqft) {
    const pricePerSqft = price / sqft;
    if (pricePerSqft < 80) {
      score += 15;
      signals.push("low price/sqft");
    } else if (pricePerSqft < 120) {
      score += 8;
      signals.push("below-average price/sqft");
    }
  }

  const history = listing.history ? Object.values(listing.history) : [];
  if (history.some((event) => event?.event === "Price Change" || event?.priceChange)) {
    score += 10;
    signals.push("price reduced");
  }

  return { score: Math.min(score, 100), signals };
}

function normalizePhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const RENTCAST_API_KEY = Deno.env.get("RENTCAST_API_KEY");
    if (!RENTCAST_API_KEY) throw new Error("RENTCAST_API_KEY is not configured");

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const input = await req.json().catch(() => ({}));
    const {
      city,
      state,
      zipCode,
      minPrice,
      maxPrice,
      propertyType,
      limit = 100,
      minFixerScore = 0,
    } = input;

    if (!state && !zipCode) {
      return new Response(JSON.stringify({ error: "Provide at least a state or zipCode to search" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (state) params.set("state", state);
    if (zipCode) params.set("zipCode", zipCode);
    if (propertyType) params.set("propertyType", propertyType);
    params.set("status", "Active");
    params.set("limit", String(Math.min(Number(limit) || 100, 500)));

    const rentcastRes = await fetch(`https://api.rentcast.io/v1/listings/sale?${params.toString()}`, {
      headers: { "X-Api-Key": RENTCAST_API_KEY, Accept: "application/json" },
    });

    if (!rentcastRes.ok) {
      const t = await rentcastRes.text();
      console.error("RentCast error:", rentcastRes.status, t);
      return new Response(JSON.stringify({ error: `RentCast API error (${rentcastRes.status})` }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const listings: RentCastListing[] = await rentcastRes.json();

    let saved = 0;
    let skipped = 0;
    const results: { address: string; score: number; signals: string[] }[] = [];

    for (const listing of listings) {
      const price = listing.price ?? null;
      if (minPrice && price && price < minPrice) {
        skipped++;
        continue;
      }
      if (maxPrice && price && price > maxPrice) {
        skipped++;
        continue;
      }

      const { score, signals } = scoreListing(listing);
      if (score < minFixerScore) {
        skipped++;
        continue;
      }

      let agentId: string | null = null;
      const agentPhone = normalizePhone(listing.listingAgent?.phone ?? listing.listingOffice?.phone);
      if (agentPhone) {
        const { data: agentRow, error: agentErr } = await supabase
          .from("agents")
          .upsert(
            {
              phone: agentPhone,
              name: listing.listingAgent?.name ?? null,
              email: listing.listingAgent?.email ?? listing.listingOffice?.email ?? null,
              brokerage: listing.listingOffice?.name ?? null,
            },
            { onConflict: "phone" },
          )
          .select("id")
          .single();

        if (agentErr) {
          console.error("agent upsert error:", agentErr.message);
        } else {
          agentId = agentRow?.id ?? null;
        }
      }

      const externalId = listing.id ?? listing.mlsNumber ?? listing.formattedAddress;
      if (!externalId) {
        skipped++;
        continue;
      }

      const { error: upsertErr } = await supabase.from("scraped_listings").upsert(
        {
          source: "rentcast",
          external_id: String(externalId),
          address: listing.formattedAddress ?? listing.addressLine1 ?? "Unknown address",
          city: listing.city ?? null,
          state: listing.state ?? null,
          zip_code: listing.zipCode ?? null,
          latitude: listing.latitude ?? null,
          longitude: listing.longitude ?? null,
          price: listing.price ?? null,
          bedrooms: listing.bedrooms ?? null,
          bathrooms: listing.bathrooms ?? null,
          square_footage: listing.squareFootage ?? null,
          lot_size: listing.lotSize ?? null,
          year_built: listing.yearBuilt ?? null,
          property_type: listing.propertyType ?? null,
          days_on_market: listing.daysOnMarket ?? null,
          listing_status: listing.status ?? null,
          description: listing.description ?? listing.publicRemarks ?? null,
          photo_url: Array.isArray(listing.photos) ? listing.photos[0] : listing.photoUrl ?? null,
          listing_url: listing.listingUrl ?? listing.url ?? null,
          fixer_score: score,
          fixer_signals: signals,
          agent_id: agentId,
          raw_data: listing,
        },
        { onConflict: "source,external_id" },
      );

      if (upsertErr) {
        console.error("listing upsert error:", upsertErr.message);
        skipped++;
        continue;
      }

      saved++;
      results.push({ address: listing.formattedAddress ?? String(externalId), score, signals });
    }

    return new Response(JSON.stringify({ fetched: listings.length, saved, skipped, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("fetch-deals error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
