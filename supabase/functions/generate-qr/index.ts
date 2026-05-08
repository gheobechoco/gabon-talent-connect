import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import QRCode from "npm:qrcode@1.5.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claims } = await supabase.auth.getClaims(token);
    if (!claims?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { portecv_id, target_url } = await req.json();
    if (!portecv_id || !target_url) {
      return new Response(JSON.stringify({ error: "Missing portecv_id or target_url" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Generate QR code as PNG buffer
    const buffer = await QRCode.toBuffer(target_url, {
      type: "png", width: 512, margin: 2,
      color: { dark: "#0F172A", light: "#FFFFFF" },
    });

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const fileName = `${portecv_id}-${Date.now()}.png`;
    const { error: upErr } = await admin.storage
      .from("qrcodes")
      .upload(fileName, buffer, { contentType: "image/png", upsert: true });
    if (upErr) throw upErr;

    const { data: pub } = admin.storage.from("qrcodes").getPublicUrl(fileName);
    const qr_code_url = pub.publicUrl;

    // Upsert into qr_codes
    await supabase.from("qr_codes").upsert({
      portecv_id, target_url, qr_code_url,
    }, { onConflict: "portecv_id" });

    return new Response(JSON.stringify({ qr_code_url }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-qr error:", e);
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
