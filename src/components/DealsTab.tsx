import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface Agent {
  id: string;
  name: string | null;
  phone: string;
  email: string | null;
  brokerage: string | null;
  opted_out: boolean;
  last_contacted_at: string | null;
}

interface Listing {
  id: string;
  address: string;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  price: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  square_footage: number | null;
  days_on_market: number | null;
  fixer_score: number;
  fixer_signals: string[];
  status: string;
  listing_url: string | null;
  agent: Agent | null;
}

const defaultTemplate = (listing: Listing) =>
  `Hi${listing.agent?.name ? ` ${listing.agent.name.split(" ")[0]}` : ""}, this is PH Acquisitions Corp -- we're cash buyers and noticed ${listing.address}. Would your seller consider a fast, as-is cash offer with a flexible closing? Happy to send proof of funds.`;

const scoreColor = (score: number) => {
  if (score >= 60) return "bg-emerald-600 hover:bg-emerald-600";
  if (score >= 30) return "bg-amber-500 hover:bg-amber-500";
  return "bg-muted text-muted-foreground";
};

const DealsTab = () => {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [scraping, setScraping] = useState(false);
  const [sending, setSending] = useState(false);
  const [messageListing, setMessageListing] = useState<Listing | null>(null);
  const [messageBody, setMessageBody] = useState("");

  const [form, setForm] = useState({
    city: "",
    state: "",
    zipCode: "",
    minPrice: "",
    maxPrice: "",
    minFixerScore: "20",
  });

  const { toast } = useToast();

  const fetchListings = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("scraped_listings")
      .select(
        "id, address, city, state, zip_code, price, bedrooms, bathrooms, square_footage, days_on_market, fixer_score, fixer_signals, status, listing_url, agent:agents(id, name, phone, email, brokerage, opted_out, last_contacted_at)",
      )
      .order("fixer_score", { ascending: false })
      .limit(200);

    if (error) {
      toast({ title: "Failed to load listings", description: error.message, variant: "destructive" });
    } else if (data) {
      setListings(data as unknown as Listing[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const runScraper = async () => {
    if (!form.state && !form.zipCode) {
      toast({ title: "Enter a state or zip code", variant: "destructive" });
      return;
    }
    setScraping(true);
    const { data, error } = await supabase.functions.invoke("fetch-deals", {
      body: {
        city: form.city || undefined,
        state: form.state || undefined,
        zipCode: form.zipCode || undefined,
        minPrice: form.minPrice ? Number(form.minPrice) : undefined,
        maxPrice: form.maxPrice ? Number(form.maxPrice) : undefined,
        minFixerScore: form.minFixerScore ? Number(form.minFixerScore) : 0,
      },
    });
    setScraping(false);

    if (error) {
      toast({ title: "Scrape failed", description: error.message, variant: "destructive" });
      return;
    }
    toast({
      title: "Scrape complete",
      description: `Fetched ${data.fetched}, saved ${data.saved}, skipped ${data.skipped}.`,
    });
    fetchListings();
  };

  const openMessageDialog = (listing: Listing) => {
    setMessageListing(listing);
    setMessageBody(defaultTemplate(listing));
  };

  const sendMessage = async () => {
    if (!messageListing?.agent) return;
    setSending(true);
    const { data, error } = await supabase.functions.invoke("send-agent-sms", {
      body: {
        agentId: messageListing.agent.id,
        listingId: messageListing.id,
        body: messageBody,
      },
    });
    setSending(false);

    if (error) {
      toast({ title: "Send failed", description: error.message, variant: "destructive" });
      return;
    }
    if (data?.status === "queued_manual") {
      toast({
        title: "Twilio not configured",
        description: "Message saved. Copy it and text the agent manually, or add Twilio secrets to send automatically.",
      });
    } else {
      toast({ title: "Text sent", description: `Sent to ${messageListing.agent.phone}` });
    }
    setMessageListing(null);
    fetchListings();
  };

  const updateStatus = async (listing: Listing, status: string) => {
    const { error } = await supabase.from("scraped_listings").update({ status }).eq("id", listing.id);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
      return;
    }
    setListings((prev) => prev.map((l) => (l.id === listing.id ? { ...l, status } : l)));
  };

  return (
    <div>
      <div className="mb-6 rounded-xl border gold-border bg-card p-4">
        <h2 className="mb-3 font-display text-lg font-semibold">Run Deal Scraper</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Pulls active on-market listings from RentCast and scores them for fix-and-flip signals (fixer keywords,
          days on market, age, price/sqft). Requires the <code>RENTCAST_API_KEY</code> secret to be set.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
          <Input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <Input
            placeholder="State (e.g. TX)"
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
          />
          <Input
            placeholder="Zip code"
            value={form.zipCode}
            onChange={(e) => setForm({ ...form, zipCode: e.target.value })}
          />
          <Input
            placeholder="Min price"
            type="number"
            value={form.minPrice}
            onChange={(e) => setForm({ ...form, minPrice: e.target.value })}
          />
          <Input
            placeholder="Max price"
            type="number"
            value={form.maxPrice}
            onChange={(e) => setForm({ ...form, maxPrice: e.target.value })}
          />
          <Input
            placeholder="Min fixer score"
            type="number"
            value={form.minFixerScore}
            onChange={(e) => setForm({ ...form, minFixerScore: e.target.value })}
          />
        </div>
        <Button className="mt-4" onClick={runScraper} disabled={scraping}>
          {scraping ? "Scraping..." : "Run Scraper"}
        </Button>
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : listings.length === 0 ? (
        <div className="py-20 text-center text-muted-foreground">No scraped listings yet. Run the scraper above.</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border gold-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b gold-border bg-secondary">
                <th className="px-4 py-3 text-left font-semibold">Score</th>
                <th className="px-4 py-3 text-left font-semibold">Property</th>
                <th className="px-4 py-3 text-left font-semibold">Price / Beds / Baths</th>
                <th className="px-4 py-3 text-left font-semibold">Signals</th>
                <th className="px-4 py-3 text-left font-semibold">Agent</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-left font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((listing) => (
                <tr key={listing.id} className="border-b border-border align-top hover:bg-secondary/50 transition-colors">
                  <td className="px-4 py-3">
                    <Badge className={scoreColor(listing.fixer_score)}>{listing.fixer_score}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    {listing.listing_url ? (
                      <a
                        href={listing.listing_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium hover:text-primary transition-colors"
                      >
                        {listing.address}
                      </a>
                    ) : (
                      <span className="font-medium">{listing.address}</span>
                    )}
                    <div className="text-muted-foreground">
                      {[listing.city, listing.state, listing.zip_code].filter(Boolean).join(", ")}
                    </div>
                    {listing.days_on_market != null && (
                      <div className="text-xs text-muted-foreground">{listing.days_on_market} days on market</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {listing.price != null && <div>${listing.price.toLocaleString()}</div>}
                    <div className="text-muted-foreground">
                      {listing.bedrooms ?? "?"} bd / {listing.bathrooms ?? "?"} ba
                      {listing.square_footage ? ` / ${listing.square_footage.toLocaleString()} sqft` : ""}
                    </div>
                  </td>
                  <td className="px-4 py-3 max-w-[220px]">
                    <div className="flex flex-wrap gap-1">
                      {listing.fixer_signals.slice(0, 4).map((s) => (
                        <Badge key={s} variant="secondary" className="text-xs">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {listing.agent ? (
                      <div>
                        <div className="font-medium">{listing.agent.name ?? "Unknown"}</div>
                        <a href={`tel:${listing.agent.phone}`} className="hover:text-primary transition-colors">
                          {listing.agent.phone}
                        </a>
                        {listing.agent.brokerage && (
                          <div className="text-xs text-muted-foreground">{listing.agent.brokerage}</div>
                        )}
                        {listing.agent.opted_out && (
                          <Badge variant="destructive" className="mt-1 text-xs">
                            Opted out
                          </Badge>
                        )}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">No agent phone found</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline">{listing.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      <Button
                        size="sm"
                        disabled={!listing.agent || listing.agent.opted_out}
                        onClick={() => openMessageDialog(listing)}
                      >
                        Text Agent
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => updateStatus(listing, "skipped")}>
                        Skip
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={!!messageListing} onOpenChange={(open) => !open && setMessageListing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Text {messageListing?.agent?.name ?? "Agent"}</DialogTitle>
            <DialogDescription>
              {messageListing?.agent?.phone} &middot; {messageListing?.address}
            </DialogDescription>
          </DialogHeader>
          <Textarea rows={6} value={messageBody} onChange={(e) => setMessageBody(e.target.value)} />
          <p className="text-xs text-muted-foreground">
            An opt-out footer ("Reply STOP to opt out.") is appended automatically. Messages are blocked outside
            8am-9pm and if this agent was already texted in the last 24h, unless overridden.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMessageListing(null)}>
              Cancel
            </Button>
            <Button onClick={sendMessage} disabled={sending}>
              {sending ? "Sending..." : "Send"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DealsTab;
