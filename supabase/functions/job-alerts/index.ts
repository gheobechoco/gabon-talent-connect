/**
 * Alertes emploi : envoie à chaque abonné les nouvelles offres correspondant à ses critères
 * (mots-clés, ville, contrat, secteur), par e-mail (Resend) ou WhatsApp (WhatsApp Cloud API de Meta).
 *
 * Appel réservé au planificateur (clé service). Planification conseillée, une fois par jour à 8 h
 * (heure de Libreville = UTC+1), dans le SQL Editor :
 *   select cron.schedule('job-alerts', '0 7 * * *', $$
 *     select net.http_post(
 *       url := 'https://<PROJET>.supabase.co/functions/v1/job-alerts',
 *       headers := jsonb_build_object('Authorization', 'Bearer ' || '<SERVICE_ROLE_KEY>', 'Content-Type', 'application/json'),
 *       body := '{}'::jsonb)
 *   $$);
 * (stockez la clé dans Vault plutôt qu'en clair : vault.decrypted_secrets)
 *
 * Secrets : RESEND_API_KEY, MAIL_FROM, SITE_URL ; pour WhatsApp : WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID
 * et un modèle de message approuvé par Meta nommé WHATSAPP_TEMPLATE (par défaut « portecv_job_alert »,
 * deux variables : nombre d'offres, lien). Sans ces secrets, le canal correspondant est ignoré.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const env = (k: string) => Deno.env.get(k) ?? "";
const SITE = () => env("SITE_URL") || "https://portecv.ga";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const norm = (s: unknown) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });

interface Alert { id: string; user_id: string; keywords: string | null; location: string | null; contract_type: string | null; sector: string | null; channel: "email" | "whatsapp"; whatsapp_phone: string | null; last_sent_at: string | null; created_at: string }
interface Job { id: string; title: string; description: string | null; location: string | null; contract_type: string | null; sector: string | null; skills_required: string[] | null; salary_min: number | null; created_at: string; companies: { name: string } | null }

const matches = (a: Alert, j: Job) => {
  const words = norm(a.keywords).split(/[\s,]+/).filter(Boolean);
  const hay = norm([j.title, j.description, j.companies?.name, ...(j.skills_required ?? [])].join(" "));
  return (!words.length || words.some((w) => hay.includes(w)))
    && (!a.location || norm(j.location).includes(norm(a.location)))
    && (!a.contract_type || norm(j.contract_type) === norm(a.contract_type))
    && (!a.sector || norm(j.sector).includes(norm(a.sector)));
};

const searchLink = (a: Alert) => {
  const p = new URLSearchParams();
  if (a.keywords) p.set("q", a.keywords);
  if (a.location) p.set("city", a.location);
  if (a.contract_type) p.set("type", a.contract_type);
  if (a.sector) p.set("sector", a.sector);
  return `${SITE()}/jobs?${p}`;
};

async function sendEmail(to: string, jobs: Job[], a: Alert) {
  if (!env("RESEND_API_KEY")) return false;
  const list = jobs.slice(0, 10).map((j) => `<li style="margin:0 0 10px"><a href="${SITE()}/jobs/${j.id}" style="color:#0f766e;font-weight:700">${esc(j.title)}</a><br><span style="color:#64748b">${esc(j.companies?.name ?? "")} · ${esc(j.location ?? "")}${j.salary_min ? ` · dès ${new Intl.NumberFormat("fr-FR").format(j.salary_min)} FCFA` : ""}</span></li>`).join("");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env("MAIL_FROM") || "PorteCV <notifications@portecv.ga>",
      to: [to],
      subject: `${jobs.length} nouvelle${jobs.length > 1 ? "s" : ""} offre${jobs.length > 1 ? "s" : ""} pour vous`,
      html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#0f172a"><h1 style="font-size:20px">Nouvelles offres correspondant à votre alerte</h1><ul style="padding-left:18px">${list}</ul>
<p><a href="${searchLink(a)}" style="background:#0f766e;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">Voir toutes les offres</a></p>
<p style="font-size:12px;color:#64748b">Gérez vos alertes dans Paramètres → Notifications.</p></div>`,
    }),
  });
  return res.ok;
}

async function sendWhatsApp(phone: string, jobs: Job[], a: Alert) {
  if (!env("WHATSAPP_TOKEN") || !env("WHATSAPP_PHONE_NUMBER_ID")) return false;
  const res = await fetch(`https://graph.facebook.com/v21.0/${env("WHATSAPP_PHONE_NUMBER_ID")}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env("WHATSAPP_TOKEN")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: phone.replace(/^\+/, ""),
      type: "template",
      template: {
        name: env("WHATSAPP_TEMPLATE") || "portecv_job_alert",
        language: { code: "fr" },
        components: [{ type: "body", parameters: [{ type: "text", text: String(jobs.length) }, { type: "text", text: searchLink(a) }] }],
      },
    }),
  });
  return res.ok;
}

Deno.serve(async (req) => {
  const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
  if (token !== env("SUPABASE_SERVICE_ROLE_KEY")) return json({ error: "Réservé au planificateur" }, 403);
  const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));

  const since = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const { data: jobs } = await admin.from("job_postings")
    .select("id, title, description, location, contract_type, sector, skills_required, salary_min, created_at, companies(name)")
    .eq("status", "active").gte("created_at", since);
  const { data: alerts } = await admin.from("job_alerts").select("*").eq("active", true);

  let sent = 0;
  for (const a of (alerts ?? []) as Alert[]) {
    const from = a.last_sent_at ?? a.created_at;
    const fresh = ((jobs ?? []) as Job[]).filter((j) => j.created_at > from && matches(a, j));
    if (!fresh.length) continue;
    let ok = false;
    if (a.channel === "whatsapp" && a.whatsapp_phone) ok = await sendWhatsApp(a.whatsapp_phone, fresh, a);
    else {
      const { data: u } = await admin.auth.admin.getUserById(a.user_id);
      if (u?.user?.email) ok = await sendEmail(u.user.email, fresh, a);
    }
    if (ok) { sent++; await admin.from("job_alerts").update({ last_sent_at: new Date().toISOString() }).eq("id", a.id); }
  }
  return json({ alerts: alerts?.length ?? 0, sent });
});
