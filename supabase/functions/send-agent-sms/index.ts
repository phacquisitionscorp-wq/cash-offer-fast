import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const OPT_OUT_FOOTER = "Reply STOP to opt out.";
const DEFAULT_COOLDOWN_HOURS = 24;

function isQuietHours(timeZone: string): boolean {
  const hour = Number(
    new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone }).format(new Date()),
  );
  // No texts before 8am or after 9pm local time, per TCPA/CTIA best practice.
  return hour < 8 || hour >= 21;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const input = await req.json().catch(() => ({}));
    const {
      agentId,
      listingId,
      body,
      force = false,
      cooldownHours = DEFAULT_COOLDOWN_HOURS,
      timeZone = "America/New_York",
    } = input;

    if (!agentId || !body || !String(body).trim()) {
      return new Response(JSON.stringify({ error: "agentId and body are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: agent, error: agentErr } = await supabase
      .from("agents")
      .select("id, phone, name, opted_out, last_contacted_at")
      .eq("id", agentId)
      .single();

    if (agentErr || !agent) {
      return new Response(JSON.stringify({ error: "Agent not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (agent.opted_out) {
      return new Response(JSON.stringify({ error: "This agent has opted out of texts" }), {
        status: 409,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!force && agent.last_contacted_at) {
      const hoursSince = (Date.now() - new Date(agent.last_contacted_at).getTime()) / 3_600_000;
      if (hoursSince < cooldownHours) {
        return new Response(
          JSON.stringify({
            error: `Agent was texted ${hoursSince.toFixed(1)}h ago. Wait ${cooldownHours}h cooldown or pass force:true.`,
          }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
    }

    if (!force && isQuietHours(timeZone)) {
      return new Response(
        JSON.stringify({ error: `Outside allowed send window (8am-9pm ${timeZone}). Pass force:true to override.` }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const trimmedBody = String(body).trim();
    const finalBody = trimmedBody.toLowerCase().includes("stop to opt")
      ? trimmedBody
      : `${trimmedBody}\n\n${OPT_OUT_FOOTER}`;

    const TWILIO_ACCOUNT_SID = Deno.env.get("TWILIO_ACCOUNT_SID");
    const TWILIO_AUTH_TOKEN = Deno.env.get("TWILIO_AUTH_TOKEN");
    const TWILIO_FROM_NUMBER = Deno.env.get("TWILIO_FROM_NUMBER");

    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_FROM_NUMBER) {
      const { data: queued, error: insertErr } = await supabase
        .from("sms_messages")
        .insert({
          agent_id: agentId,
          listing_id: listingId ?? null,
          direction: "outbound",
          body: finalBody,
          status: "queued_manual",
        })
        .select()
        .single();

      if (insertErr) throw insertErr;

      return new Response(
        JSON.stringify({
          status: "queued_manual",
          message: "Twilio isn't configured yet. Message saved -- send it manually or set TWILIO_ACCOUNT_SID/TWILIO_AUTH_TOKEN/TWILIO_FROM_NUMBER to send automatically.",
          agentPhone: agent.phone,
          body: finalBody,
          record: queued,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const twilioRes = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${btoa(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`)}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          To: agent.phone,
          From: TWILIO_FROM_NUMBER,
          Body: finalBody,
        }),
      },
    );

    const twilioData = await twilioRes.json();

    if (!twilioRes.ok) {
      console.error("Twilio error:", twilioData);
      await supabase.from("sms_messages").insert({
        agent_id: agentId,
        listing_id: listingId ?? null,
        direction: "outbound",
        body: finalBody,
        status: "failed",
        error: twilioData?.message ?? `Twilio error ${twilioRes.status}`,
      });
      return new Response(JSON.stringify({ error: twilioData?.message ?? "Failed to send SMS" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: sent, error: insertErr } = await supabase
      .from("sms_messages")
      .insert({
        agent_id: agentId,
        listing_id: listingId ?? null,
        direction: "outbound",
        body: finalBody,
        status: "sent",
        provider_sid: twilioData.sid ?? null,
      })
      .select()
      .single();
    if (insertErr) throw insertErr;

    await supabase.from("agents").update({ last_contacted_at: new Date().toISOString() }).eq("id", agentId);
    if (listingId) {
      await supabase.from("scraped_listings").update({ status: "contacted" }).eq("id", listingId);
    }

    return new Response(JSON.stringify({ status: "sent", record: sent }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("send-agent-sms error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
