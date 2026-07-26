import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const TWIML_EMPTY = `<?xml version="1.0" encoding="UTF-8"?><Response></Response>`;

async function validateTwilioSignature(
  authToken: string,
  url: string,
  params: Record<string, string>,
  signature: string,
): Promise<boolean> {
  const sortedKeys = Object.keys(params).sort();
  let data = url;
  for (const key of sortedKeys) data += key + params[key];

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(authToken),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"],
  );
  const sigBuffer = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  const computed = btoa(String.fromCharCode(...new Uint8Array(sigBuffer)));
  return computed === signature;
}

function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return null;
}

serve(async (req) => {
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const rawBody = await req.text();
    const params = Object.fromEntries(new URLSearchParams(rawBody));

    const TWILIO_AUTH_TOKEN = Deno.env.get("TWILIO_AUTH_TOKEN");
    if (TWILIO_AUTH_TOKEN) {
      const signature = req.headers.get("x-twilio-signature") ?? "";
      // Must match the exact URL configured in the Twilio console for this webhook.
      const publicUrl = Deno.env.get("TWILIO_WEBHOOK_URL") ?? req.url;
      const valid = await validateTwilioSignature(TWILIO_AUTH_TOKEN, publicUrl, params, signature);
      if (!valid) {
        console.error("Invalid Twilio signature for inbound webhook");
        return new Response("Forbidden", { status: 403 });
      }
    }

    const from = params.From ?? "";
    const bodyText = params.Body ?? "";
    const normalized = from ? normalizePhone(from) : null;

    if (normalized) {
      const { data: agent } = await supabase
        .from("agents")
        .select("id")
        .eq("phone", normalized)
        .maybeSingle();

      if (agent) {
        await supabase.from("sms_messages").insert({
          agent_id: agent.id,
          direction: "inbound",
          body: bodyText,
          status: "received",
        });

        if (/^\s*(stop|unsubscribe|quit|end|cancel)\s*$/i.test(bodyText)) {
          await supabase
            .from("agents")
            .update({ opted_out: true, opted_out_at: new Date().toISOString() })
            .eq("id", agent.id);
        }
      }
    }

    return new Response(TWIML_EMPTY, { headers: { "Content-Type": "text/xml" } });
  } catch (e) {
    console.error("sms-webhook error:", e);
    return new Response(TWIML_EMPTY, { headers: { "Content-Type": "text/xml" } });
  }
});
