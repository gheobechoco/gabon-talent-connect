/**
 * Aperçu de partage d'un PorteCV (WhatsApp, Facebook, LinkedIn, X, Telegram, Slack…).
 *
 * Ces robots n'exécutent pas le JavaScript : sans cette fonction, un lien /portecv/<id> partagé
 * affiche l'aperçu générique du site. vercel.json redirige uniquement les robots d'aperçu vers
 * cette fonction (Vercel Edge), qui renvoie une page HTML minimale avec les balises Open Graph
 * du PorteCV. Les visiteurs humains reçoivent l'application normale.
 *
 * Variables d'environnement Vercel : VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY (déjà
 * utilisées par l'application) et, si besoin, VITE_SITE_URL.
 */
export const config = { runtime: "edge" };

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface Row { id: string; title: string | null; summary: string | null; content: { hero?: { name?: string; title?: string; tagline?: string; photoUrl?: string } } | null }

export default async function handler(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const id = url.searchParams.get("id") ?? "";
  const site = (process.env.VITE_SITE_URL || url.origin).replace(/\/$/, "");
  const pageUrl = `${site}/portecv/${encodeURIComponent(id)}`;

  let row: Row | undefined;
  if (UUID.test(id) && process.env.VITE_SUPABASE_URL) {
    const headers = { apikey: process.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? "", Accept: "application/json" };
    const base = `${process.env.VITE_SUPABASE_URL}/rest/v1/portecv?select=id,title,summary,content&is_public=eq.true&limit=1`;
    for (const filter of [`id=eq.${id}`, `student_id=eq.${id}`]) {
      const res = await fetch(`${base}&${filter}`, { headers }).catch(() => null);
      const rows = res?.ok ? ((await res.json()) as Row[]) : [];
      if (rows[0]) { row = rows[0]; break; }
    }
  }

  const hero = row?.content?.hero ?? {};
  const name = hero.name || row?.title || "PorteCV";
  const title = hero.title && hero.name ? `${hero.name} — ${hero.title}` : `${name} · PorteCV`;
  const description = (hero.tagline || row?.summary || "Découvrez ce PorteCV : vidéo de présentation, langues, compétences prouvées et diplômes certifiés par l'école.").slice(0, 200);
  const image = hero.photoUrl?.startsWith("https://") ? hero.photoUrl : `${site}/portecvIcon.png`;

  const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(pageUrl)}">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="PorteCV">
<meta property="og:locale" content="fr_GA">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(pageUrl)}">
<meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="${hero.photoUrl ? "summary_large_image" : "summary"}">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(image)}">
<meta http-equiv="refresh" content="0;url=${esc(pageUrl)}">
</head><body><a href="${esc(pageUrl)}">${esc(title)}</a></body></html>`;

  return new Response(html, {
    status: row || !UUID.test(id) ? 200 : 404,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300, s-maxage=3600" },
  });
}
