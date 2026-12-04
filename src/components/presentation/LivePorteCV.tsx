import { useLayoutEffect, useMemo, useRef, useState } from "react";
import MediumPorteCV from "@/components/portecv/medium/MediumPorteCV";
import PreviewFrame from "@/components/portecv/medium/PreviewFrame";
import { MediumData } from "@/components/portecv/medium/types";
import { getDemoProfileById } from "@/data/demoProfiles";
import { displayLangCode } from "@/components/portecv/medium/mappers";
import { getSchoolLogo } from "@/lib/schoolLogos";

/** PorteCV de démonstration (profil Medium « Jean-Pierre Mba ») au format du rendu public. */
export const useShowcaseData = (id = "jean-pierre-mba"): MediumData | null =>
  useMemo(() => {
    const p = getDemoProfileById(id);
    if (!p) return null;
    const skills = p.skills || [];
    const avg = skills.length ? Math.round(skills.reduce((a, s) => a + s.percentage, 0) / skills.length) : 70;
    return {
      hero: {
        name: p.name.toUpperCase(),
        title: p.diplome,
        tagline: "Du potentiel à l'opportunité",
        searchLine: "📌 Recherche Stage • Alternance • Premier emploi",
        description: p.description || "",
        photoUrl: p.photo,
        stats: { projects: p.experiences.length + 4, skills: skills.length + 6 },
        schoolName: p.schoolName,
        schoolLogoUrl: getSchoolLogo(p.schoolName, p.schoolLogoUrl),
      },
      video: {
        languages: p.languages.map((l, i) => ({
          code: displayLangCode(l.code, l.name),
          name: l.name,
          level: l.level,
          transcript: i === 0 ? `Bonjour, je m'appelle ${p.name}. Bienvenue sur mon PorteCV !` : undefined,
        })),
      },
      skills: {
        profile: { type: "Étudiant", field: p.filiere, availability: p.disponibilite, level: avg, experience: `${p.experiences.length} expériences` },
        domains: (p.domaines.length ? p.domaines : ["Informatique & Numérique"]).map((name, i) => {
          const part = skills.slice(i * 2, i * 2 + 3);
          const comps = (part.length ? part : skills).map((s) => ({ name: s.name, score: s.percentage, preuves: [{ type: "Formation", lieu: p.schoolName || "École" }] }));
          return {
            id: `d${i}`,
            name,
            competences: comps,
            count: comps.length,
            percentage: comps.length ? Math.round(comps.reduce((a, c) => a + c.score, 0) / comps.length) : avg,
          };
        }),
      },
      experiences: p.experiences.map((e) => ({ company: e.company, role: e.role, period: e.period, location: `${p.localisation}, Gabon`, achievements: [e.result] })),
      documents: (p.documents || []).map((d) => ({ ...d, size: "PDF" })),
      contact: { email: p.email, whatsappNumber: (p.phone || "").replace(/[^\d]/g, "") },
      footer: { name: p.name, description: p.description, email: p.email, phone: p.phone, location: `${p.localisation}, Gabon` },
    };
  }, [id]);

/**
 * Le vrai rendu d'un PorteCV Medium, réduit pour tenir dans une maquette
 * d'ordinateur ou de téléphone. `scroll` permet de le faire défiler à la souris.
 */
export const LivePorteCV = ({
  device = "desktop",
  dark = true,
  scroll = false,
  autoScroll = false,
  className = "",
}: { device?: "desktop" | "mobile"; dark?: boolean; scroll?: boolean; autoScroll?: boolean; className?: string }) => {
  const data = useShowcaseData();
  const boxRef = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(300);
  const [h, setH] = useState(0);
  const virtual = device === "desktop" ? 1280 : 390;
  // Le rendu (iframe + PorteCV complet) n'est monté qu'à l'approche de l'écran : page d'accueil plus légère
  const [visible, setVisible] = useState(false);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return setVisible(true);
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setVisible(true);
        io.disconnect();
      }
    }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // Défilement automatique lent (effet « démonstration »)
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!autoScroll || !el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let dir = 1;
    let paused = false;
    const pause = () => { paused = true; };
    const resume = () => { paused = false; };
    el.addEventListener("pointerenter", pause);
    el.addEventListener("pointerleave", resume);
    const id = window.setInterval(() => {
      if (paused) return;
      const max = el.scrollHeight - el.clientHeight;
      if (max <= 0) return;
      if (el.scrollTop >= max - 1) dir = -1;
      if (el.scrollTop <= 0) dir = 1;
      el.scrollTop += dir * 1.2;
    }, 30);
    return () => {
      window.clearInterval(id);
      el.removeEventListener("pointerenter", pause);
      el.removeEventListener("pointerleave", resume);
    };
  }, [autoScroll]);

  if (!data) return null;
  const scale = w / virtual;

  return (
    <div
      ref={boxRef}
      className={`relative w-full h-full ${scroll || autoScroll ? "overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : "overflow-hidden"} ${className}`}
      aria-label="Exemple de PorteCV"
    >
      <div style={{ height: h * scale }}>
        <div style={{ width: virtual, transform: `scale(${scale})`, transformOrigin: "top left", pointerEvents: scroll ? "auto" : "none" }}>
          {visible && (
            <PreviewFrame width={virtual} onHeight={setH} title="Exemple de PorteCV">
              <MediumPorteCV data={data} embedded forceDark={dark} />
            </PreviewFrame>
          )}
        </div>
      </div>
    </div>
  );
};

/* ───────────── Maquettes d'appareils ───────────── */

export const PhoneMockup = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`relative rounded-[2.6rem] bg-[#0b0f17] p-[9px] shadow-[0_40px_80px_-20px_rgba(0,0,0,.7)] ring-1 ring-white/10 ${className}`}>
    <div className="absolute left-1/2 top-[14px] z-20 h-[22px] w-[34%] -translate-x-1/2 rounded-full bg-black" />
    <div className="relative h-full w-full overflow-hidden rounded-[2.1rem] bg-white">{children}</div>
  </div>
);

export const LaptopMockup = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={className}>
    <div className="rounded-t-2xl bg-[#0b0f17] p-2.5 pb-0 ring-1 ring-white/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,.8)]">
      <div className="flex items-center gap-1.5 px-2 pb-2">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        <span className="ml-3 flex-1 truncate rounded-md bg-white/5 px-3 py-1 text-[11px] text-white/50">portecv.ga/portecv/jean-pierre-mba</span>
      </div>
      <div className="aspect-[16/10] overflow-hidden rounded-t-lg bg-white">{children}</div>
    </div>
    <div className="mx-auto h-3 w-[104%] -translate-x-[2%] rounded-b-2xl bg-gradient-to-b from-[#2a3242] to-[#151b26]" />
  </div>
);
