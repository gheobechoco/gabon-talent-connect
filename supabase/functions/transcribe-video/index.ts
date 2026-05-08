const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { video_url, context } = await req.json();
    if (!video_url) {
      return new Response(JSON.stringify({ error: "video_url required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY missing");

    // We can't truly transcribe arbitrary YouTube/Vimeo audio here without download rights.
    // Generate a structured suggested transcription template using Gemini.
    const prompt = `Tu es un assistant qui aide un étudiant à rédiger la transcription écrite de sa vidéo de présentation pour un CV en ligne.
URL de la vidéo : ${video_url}
Contexte fourni : ${context || "(aucun)"}

Rédige une transcription type, professionnelle, en français, d'environ 150 mots, structurée ainsi :
1. Présentation (nom, formation)
2. Parcours et compétences clés
3. Projet professionnel et motivation

Retourne uniquement le texte de la transcription, sans titres ni puces.`;

    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!r.ok) {
      const txt = await r.text();
      throw new Error(`AI gateway ${r.status}: ${txt}`);
    }
    const data = await r.json();
    const transcript = data?.choices?.[0]?.message?.content?.trim() || "";

    return new Response(JSON.stringify({ transcript }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("transcribe-video error:", e);
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
