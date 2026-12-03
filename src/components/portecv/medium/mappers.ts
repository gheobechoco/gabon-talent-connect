import { MediumData, MediumDomain, MediumSkill, niveauFromScore } from "./types";

/* ─────────────────────────── Wizard → Medium ─────────────────────────── */

interface WizardSkill { name: string; description?: string; percentage: number; evidence?: string[]; certification?: boolean }
interface WizardDomain {
  id: string;
  name: string;
  skills?: WizardSkill[];
  testimonies?: Array<{ author: string; role: string; company?: string; text?: string }>;
}

export interface WizardMediumForm {
  hero: {
    name: string; title: string; tagline: string; description: string; photoUrl?: string;
    roles?: string[]; searchTypes?: string[]; projectsCount?: number; skillsCount?: number;
  };
  video: { url?: string; transcript?: string; title?: string; subtitle?: string };
  languages: Array<{ code: string; name: string; level: string; audioUrl?: string; audioTranscript?: string }>;
  digitalSkills?: { officeSuite?: WizardSkill[]; managementTools?: WizardSkill[] };
  professionalDomains?: WizardDomain[];
  experiences: Array<{ company: string; position: string; period: string; result?: string; description?: string; location?: string; skills?: Array<{ name: string; percentage: number }> }>;
  documents: Array<{ title: string; type: string; description: string; size?: string; badge: string; fileUrl?: string }>;
  appointment?: { title?: string; subtitle?: string; notificationEmail?: string; calendlyUrl?: string };
  footer: { description?: string; email?: string; phone?: string; location?: string; linkedinUrl?: string; whatsappUrl?: string; developerCredit?: string };
}

const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);

const toSkill = (s: WizardSkill, lieu: string): MediumSkill => ({
  name: s.name,
  description: s.description,
  score: s.certification ? 100 : s.percentage,
  niveau: s.certification ? "Certifié" : niveauFromScore(s.percentage),
  preuves: (s.evidence && s.evidence.length ? s.evidence : ["Formation"]).map((type) => ({ type, lieu })),
});

const buildDomain = (id: string, name: string, competences: MediumSkill[], temoignages: MediumDomain["temoignages"] = []): MediumDomain => ({
  id,
  name,
  competences,
  count: competences.length,
  percentage: avg(competences.map((c) => c.score)),
  temoignages,
});

/** Langue → code pays affiché (le modèle affiche FR / GB / ES …). */
export const displayLangCode = (code: string, name = "") => {
  const c = (code || name.slice(0, 2)).toLowerCase();
  const map: Record<string, string> = { en: "GB", an: "GB", fr: "FR", es: "ES", pt: "PT", de: "DE", al: "DE", zh: "CN", ch: "CN", ar: "SA" };
  return map[c] || c.toUpperCase();
};

export function wizardToMedium(form: WizardMediumForm, school: { name?: string; logo?: string } = {}): MediumData {
  const lieu = school.name || "Formation académique";
  const domains: MediumDomain[] = (form.professionalDomains || [])
    .filter((d) => (d.skills || []).length > 0)
    .map((d) =>
      buildDomain(
        d.id,
        d.name,
        (d.skills || []).map((s) => toSkill(s, lieu)),
        (d.testimonies || []).map((t) => ({ nom: t.author, role: [t.role, t.company].filter(Boolean).join(" — "), texte: t.text })),
      ),
    );

  const digital = [...(form.digitalSkills?.officeSuite || []), ...(form.digitalSkills?.managementTools || [])];
  if (digital.length) {
    const it = domains.find((d) => /informatique|num[ée]rique/i.test(d.name));
    const skills = digital.map((s) => toSkill(s, lieu));
    if (it) {
      it.competences = [...it.competences, ...skills];
      it.count = it.competences.length;
      it.percentage = avg(it.competences.map((c) => c.score));
    } else {
      domains.push(buildDomain("informatique", "Informatique & Numérique", skills));
    }
  }

  const allScores = domains.flatMap((d) => d.competences.map((c) => c.score));
  const level = avg(allScores);
  const searchTypes = form.hero.searchTypes || [];
  const skillsTotal = allScores.length;
  const whatsapp = (form.footer.whatsappUrl || form.footer.phone || "").replace(/[^\d]/g, "");

  return {
    hero: {
      name: form.hero.name,
      title: form.hero.title,
      tagline: form.hero.tagline,
      searchLine: searchTypes.length ? `📌 Recherche ${searchTypes.join(" • ")}` : undefined,
      description: form.hero.description,
      photoUrl: form.hero.photoUrl || undefined,
      stats: {
        projects: form.hero.projectsCount || form.experiences.length,
        skills: form.hero.skillsCount || skillsTotal,
      },
      schoolName: school.name,
      schoolLogoUrl: school.logo,
    },
    video: {
      videoUrl: form.video.url,
      title: form.video.title,
      subtitle: form.video.subtitle,
      languages: form.languages
        .filter((l) => l.name)
        .map((l) => ({ code: displayLangCode(l.code, l.name), name: l.name, level: l.level, transcript: l.audioTranscript, audioUrl: l.audioUrl })),
    },
    skills: {
      profile: {
        type: "Étudiant",
        field: form.hero.roles?.[0] || form.hero.title || "—",
        availability: searchTypes.length ? searchTypes.slice(0, 2).join(" / ") : "Stage / Contrat junior",
        level,
        experience: form.experiences.length ? `${form.experiences.length} expérience${form.experiences.length > 1 ? "s" : ""}` : "—",
      },
      domains,
    },
    experiences: form.experiences
      .filter((e) => e.company || e.position)
      .map((e) => ({
        company: e.company,
        role: e.position,
        period: e.period,
        location: e.location || form.footer.location,
        achievements: [e.result, ...(e.skills || []).map((s) => s.name)].filter((x): x is string => !!x && !!x.trim()),
      })),
    documents: form.documents.map((d) => ({ title: d.title, type: d.type, description: d.description, size: d.size, badge: d.badge, downloadUrl: d.fileUrl })),
    contact: {
      title: form.appointment?.title,
      subtitle: form.appointment?.subtitle,
      email: form.appointment?.notificationEmail || form.footer.email,
      whatsappNumber: whatsapp || undefined,
      calendlyUrl: form.appointment?.calendlyUrl,
    },
    footer: {
      name: form.hero.name,
      description: form.footer.description,
      email: form.footer.email,
      phone: form.footer.phone,
      location: form.footer.location,
      linkedinUrl: form.footer.linkedinUrl,
      developerCredit: form.footer.developerCredit,
    },
  };
}

/* ───────────────────── Page publique (PorteCVPublic) → Medium ───────────────────── */

export function publicToMedium(d: any): MediumData {
  return {
    hero: {
      name: d.hero.name,
      title: d.hero.title,
      tagline: d.hero.tagline,
      description: d.hero.description,
      photoUrl: d.hero.photoUrl,
      stats: { projects: d.hero.stats?.projects ?? 0, skills: d.hero.stats?.skills ?? 0 },
      schoolName: d.hero.schoolName,
      schoolLogoUrl: d.hero.schoolLogoUrl,
    },
    video: {
      videoUrl: d.video.videoUrl,
      title: d.video.videoTitle,
      subtitle: d.video.videoSubtitle,
      languages: (d.video.languages || []).map((l: any, i: number) => ({
        code: displayLangCode(l.code, l.name),
        name: l.name,
        level: l.level,
        audioUrl: l.audioUrl,
        transcript: l.transcript ?? (i === 0 ? d.video.transcript : undefined),
      })),
    },
    skills: {
      profile: d.skills.profile,
      domains: (d.skills.domains || []).map((dom: any) => ({
        id: dom.id,
        name: dom.name,
        percentage: dom.percentage,
        count: dom.count ?? dom.competences?.length ?? 0,
        competences: dom.competences || [],
        temoignages: dom.temoignages,
      })),
    },
    experiences: (d.experiences.experiences || []).map((e: any) => ({
      company: e.company,
      role: e.role,
      period: e.period,
      location: e.location,
      achievements: (e.achievements || []).map((a: any) => (typeof a === "string" ? a : a.text)),
    })),
    documents: (d.documents.documents || []).map((doc: any) => ({
      title: doc.title, type: doc.type, description: doc.description, size: doc.size, badge: doc.badge, downloadUrl: doc.downloadUrl,
    })),
    contact: {
      title: d.contact.title,
      subtitle: d.contact.subtitle,
      email: d.contact.notificationEmail || d.footer.email,
      whatsappNumber: d.contact.whatsappNumber || (d.footer.phone || "").replace(/[^\d]/g, "") || undefined,
      calendlyUrl: d.contact.calendlyUrl,
    },
    footer: {
      name: d.footer.name,
      description: d.footer.description,
      email: d.footer.email,
      phone: d.footer.phone,
      location: d.footer.location,
      linkedinUrl: d.footer.linkedinUrl,
      developerCredit: d.footer.developerCredit,
    },
  };
}
