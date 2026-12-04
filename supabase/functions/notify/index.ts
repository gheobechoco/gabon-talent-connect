/**
 * E-mails transactionnels PorteCV (via Resend).
 *
 *   { type: "application_received",  application_id }   → au recruteur qui a publié l'offre
 *   { type: "certification_decided", certification_id } → à l'étudiant
 *   { type: "payment_confirmed",     order_id }         → au client (appel interne de « mobile-money »)
 *   { type: "application_status",    application_id }   → au candidat quand le recruteur change l'étape
 *
 * Le destinataire est toujours retrouvé côté serveur à partir de l'identifiant : un appelant ne peut
 * pas choisir à qui écrire. L'appelant doit être concerné par l'objet (candidat, membre de l'école,
 * ou appel interne avec la clé service). Les préférences « e-mail » de Paramètres → Notifications
 * sont respectées (profiles.notification_preferences).
 *
 * Secrets : RESEND_API_KEY, MAIL_FROM (ex. « PorteCV <notifications@portecv.ga> », domaine vérifié
 * dans Resend), SITE_URL (ex. https://portecv.ga). Sans RESEND_API_KEY, rien n'est envoyé.
 */
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const env = (k: string) => Deno.env.get(k) ?? "";
const SITE = () => env("SITE_URL") || "https://portecv.ga";
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(n)} FCFA`;

interface Mail { userId: string; pref: string; subject: string; title: string; body: string; cta: { label: string; path: string } }

const layout = (m: Mail, firstName: string) => `<!DOCTYPE html><html lang="fr"><body style="margin:0;background:#f1f5f9;font-family:Arial,sans-serif;color:#0f172a">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden">
<tr><td style="padding:24px 32px;background:#0f172a;color:#fff;font-size:22px;font-weight:800">Porte<span style="color:#60a5fa">CV</span></td></tr>
<tr><td style="padding:32px">
<h1 style="font-size:20px;margin:0 0 16px">${esc(m.title)}</h1>
<p style="margin:0 0 12px">Bonjour ${esc(firstName)},</p>
${m.body}
<p style="margin:28px 0"><a href="${SITE()}${m.cta.path}" style="background:#2563eb;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:700">${esc(m.cta.label)}</a></p>
<p style="font-size:12px;color:#64748b;margin:24px 0 0">Vous recevez cet e-mail car vous avez un compte PorteCV.
Gérez vos préférences dans <a href="${SITE()}/settings" style="color:#64748b">Paramètres → Notifications</a>.</p>
</td></tr></table></td></tr></table></body></html>`;

async function send(admin: SupabaseClient, m: Mail): Promise<{ sent: boolean; reason?: string }> {
  const { data: profile } = await admin.from("profiles").select("first_name, notification_preferences").eq("id", m.userId).maybeSingle();
  const pref = profile?.notification_preferences?.[m.pref];
  if (pref && pref.email === false) return { sent: false, reason: "désactivé par l'utilisateur" };

  const { data: u } = await admin.auth.admin.getUserById(m.userId);
  const to = u?.user?.email;
  if (!to) return { sent: false, reason: "pas d'adresse e-mail" };
  if (!env("RESEND_API_KEY")) return { sent: false, reason: "RESEND_API_KEY non configurée" };

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env("MAIL_FROM") || "PorteCV <notifications@portecv.ga>",
      to: [to],
      subject: m.subject,
      html: layout(m, profile?.first_name || ""),
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  return { sent: true };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const admin = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));

  try {
    const token = (req.headers.get("Authorization") ?? "").replace("Bearer ", "");
    const internal = token === env("SUPABASE_SERVICE_ROLE_KEY");
    let callerId: string | null = null;
    if (!internal) {
      const { data } = await admin.auth.getUser(token);
      callerId = data?.user?.id ?? null;
      if (!callerId) return json({ error: "Connexion requise" }, 401);
    }

    const payload = await req.json();

    if (payload.type === "application_received") {
      const { data: a } = await admin.from("job_applications")
        .select("id, job_id, students(user_id), job_postings(title, created_by)")
        .eq("id", payload.application_id).single();
      if (!a) return json({ error: "Candidature introuvable" }, 404);
      if (!internal && a.students?.user_id !== callerId) return json({ error: "Non autorisé" }, 403);
      const { data: cand } = await admin.from("profiles").select("first_name, last_name").eq("id", a.students?.user_id).maybeSingle();
      const name = [cand?.first_name, cand?.last_name].filter(Boolean).join(" ") || "Un candidat";
      return json(await send(admin, {
        userId: a.job_postings.created_by,
        pref: "applications",
        subject: `Nouvelle candidature : ${a.job_postings.title}`,
        title: "Vous avez reçu une candidature",
        body: `<p style="margin:0 0 12px"><strong>${esc(name)}</strong> a postulé à votre offre <strong>${esc(a.job_postings.title)}</strong>.</p>
<p style="margin:0">Consultez son PorteCV, sa lettre de motivation et ses réponses depuis votre espace recruteur.</p>`,
        cta: { label: "Voir la candidature", path: "/recruiter/applications" },
      }));
    }

    if (payload.type === "application_status") {
      const { data: a } = await admin.from("job_applications")
        .select("id, status, students(user_id), job_postings(title, company_id, companies(name))")
        .eq("id", payload.application_id).single();
      if (!a) return json({ error: "Candidature introuvable" }, 404);
      if (!internal) {
        const { data: rec } = await admin.from("company_recruiters").select("user_id").eq("company_id", a.job_postings?.company_id).eq("user_id", callerId).maybeSingle();
        if (!rec) return json({ error: "Non autorisé" }, 403);
      }
      const { data: ev } = await admin.from("application_events").select("message").eq("application_id", a.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
      const labels: Record<string, string> = {
        viewed: "a consulté votre candidature",
        shortlisted: "vous a présélectionné(e)",
        interview: "vous propose un entretien",
        offer: "vous fait une proposition d'embauche",
        hired: "a confirmé votre recrutement 🎉",
        rejected: "n'a pas retenu votre candidature",
      };
      const what = labels[a.status];
      if (!what) return json({ sent: false, reason: "statut sans e-mail" });
      const company = a.job_postings?.companies?.name || "Le recruteur";
      const title = a.job_postings?.title || "votre candidature";
      return json(await send(admin, {
        userId: a.students?.user_id,
        pref: "applications",
        subject: `${company} ${what} — ${title}`,
        title: `${company} ${what}`,
        body: `<p style="margin:0 0 12px">Offre : <strong>${esc(title)}</strong>.</p>${ev?.message ? `<p style="margin:0 0 12px;padding:12px;border-left:3px solid #0f766e;background:#f4f4f5">${esc(ev.message)}</p>` : ""}
<p style="margin:0">Suivez chaque étape depuis votre espace candidat.</p>`,
        cta: { label: "Suivre ma candidature", path: "/dashboard/applications" },
      }));
    }

    if (payload.type === "certification_decided") {
      const { data: c } = await admin.from("certifications")
        .select("id, title, status, school_id, students(user_id)")
        .eq("id", payload.certification_id).single();
      if (!c) return json({ error: "Certification introuvable" }, 404);
      if (!internal) {
        const { data: member } = await admin.from("school_admins").select("user_id").eq("school_id", c.school_id).eq("user_id", callerId).maybeSingle();
        if (!member) return json({ error: "Non autorisé" }, 403);
      }
      const ok = c.status === "validated";
      return json(await send(admin, {
        userId: c.students?.user_id,
        pref: "certification",
        subject: ok ? `Certification validée : ${c.title}` : `Certification refusée : ${c.title}`,
        title: ok ? "Votre certification est validée ✅" : "Votre demande de certification a été refusée",
        body: ok
          ? `<p style="margin:0">Votre école a validé <strong>${esc(c.title)}</strong>. Le badge est maintenant visible sur votre PorteCV, et les recruteurs savent que vos informations ont été vérifiées.</p>`
          : `<p style="margin:0">Votre école n'a pas pu valider <strong>${esc(c.title)}</strong>. Vérifiez vos justificatifs et renvoyez une demande, ou contactez votre école.</p>`,
        cta: { label: "Voir mes certifications", path: "/student/certifications" },
      }));
    }

    if (payload.type === "payment_confirmed") {
      if (!internal) return json({ error: "Non autorisé" }, 403);
      const { data: o } = await admin.from("orders").select("id, user_id, total_amount, created_at, status, order_items(item_name, quantity)").eq("id", payload.order_id).single();
      if (!o || o.status !== "paid") return json({ error: "Commande non payée" }, 400);
      const items = (o.order_items ?? []).map((i: { item_name: string; quantity: number | null }) => `<li>${esc(i.item_name)}${(i.quantity ?? 1) > 1 ? ` × ${i.quantity}` : ""}</li>`).join("");
      const number = `PCV-${new Date(o.created_at).getFullYear()}-${o.id.slice(0, 8).toUpperCase()}`;
      return json(await send(admin, {
        userId: o.user_id,
        pref: "billing",
        subject: `Paiement confirmé — facture ${number}`,
        title: "Paiement reçu, merci !",
        body: `<p style="margin:0 0 12px">Nous avons bien reçu votre paiement de <strong>${fcfa(o.total_amount)}</strong> (TTC).</p>
<ul style="margin:0 0 12px;padding-left:20px">${items}</ul>
<p style="margin:0">Votre facture ${number} est disponible dans votre espace Facturation.</p>`,
        cta: { label: "Voir ma facture", path: "/facturation" },
      }));
    }

    return json({ error: "Type inconnu" }, 400);
  } catch (e) {
    console.error("notify", e);
    return json({ error: e instanceof Error ? e.message : "Erreur" }, 500);
  }
});
