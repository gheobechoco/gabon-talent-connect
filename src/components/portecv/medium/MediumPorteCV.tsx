/**
 * PorteCV Medium — reproduction fidèle du modèle de référence
 * https://ogoulajesse-replica-react.vercel.app/
 *
 * Ce composant est utilisé à la fois :
 *  - par la page publique (/portecv/:id)            → embedded = false
 *  - par l'aperçu en direct du wizard Medium         → embedded = true
 * Les deux rendus sont donc strictement identiques.
 */
import { useEffect, useRef, useState } from "react";
import { Flag } from "@/components/ui/flag";
import { Award, Briefcase, Calendar, CheckCircle, ChevronLeft, ChevronRight, Clock, Download, ExternalLink, FileText, Filter, GraduationCap, Linkedin, Mail, MapPin, MessageSquare, Monitor, Moon, Phone, Play, Scale, Share2, ShoppingCart, Sun, TrendingUp, Truck, User, Users, Volume2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MediumData, MediumDomain, niveauFromScore } from "./types";

/* ───────────── Icônes & couleurs (identiques au modèle) ───────────── */

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const domainStyle = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes("commerce") || n.includes("vente")) return { Icon: ShoppingCart, gradient: "from-orange-400 to-orange-500" };
  if (n.includes("logistique") || n.includes("distribution")) return { Icon: Truck, gradient: "from-blue-500 to-blue-600" };
  if (n.includes("marketing") || n.includes("communication")) return { Icon: MessageSquare, gradient: "from-pink-500 to-rose-500" };
  if (n.includes("informatique") || n.includes("numérique") || n.includes("numerique")) return { Icon: Monitor, gradient: "from-teal-400 to-cyan-500" };
  if (n.includes("droit") || n.includes("gestion")) return { Icon: Scale, gradient: "from-slate-500 to-slate-600" };
  return { Icon: Briefcase, gradient: "from-indigo-400 to-violet-500" };
};

const documentStyle = (badge: string) => {
  const b = badge.toLowerCase();
  if (b.includes("jour")) return { box: "bg-red-100", icon: "text-red-500", badge: "bg-emerald-500" };
  if (b.includes("modèle") || b.includes("modele")) return { box: "bg-slate-100", icon: "text-slate-600", badge: "bg-slate-700" };
  if (b.includes("valid")) return { box: "bg-slate-100", icon: "text-slate-600", badge: "bg-emerald-600" };
  if (b.includes("vérifi") || b.includes("verifi")) return { box: "bg-blue-100", icon: "text-blue-500", badge: "bg-blue-500" };
  if (b.includes("officiel")) return { box: "bg-amber-100", icon: "text-amber-500", badge: "bg-amber-500" };
  return { box: "bg-primary/10", icon: "text-primary", badge: "bg-emerald-500" };
};

const getYouTubeId = (url?: string) => {
  if (!url) return null;
  const m = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
};

/* ───────────── Thème clair / sombre (comme le modèle) ───────────── */

const THEME_KEY = "portecv-medium-theme";
const useMediumTheme = () => {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) return saved === "dark";
    } catch { /* stockage indisponible */ }
    return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  });
  const toggle = () =>
    setDark((d) => {
      try { localStorage.setItem(THEME_KEY, d ? "light" : "dark"); } catch { /* ignore */ }
      return !d;
    });
  return { dark, toggle };
};

/* ───────────────────────────── Composant ───────────────────────────── */

interface Props {
  data: MediumData;
  /** Rendu dans l'aperçu du wizard (pas d'éléments fixed, pas d'animation d'entrée). */
  embedded?: boolean;
  /** Force un thème (aperçu) ; sinon bouton clair/sombre comme le modèle. */
  forceDark?: boolean;
}

type TabType = "competences" | "preuves" | "temoignages";

const MediumPorteCV = ({ data, embedded = false, forceDark }: Props) => {
  const theme = useMediumTheme();
  const dark = forceDark ?? theme.dark;
  const rootRef = useRef<HTMLDivElement>(null);
  const docsRef = useRef<HTMLDivElement>(null);

  const [selectedLang, setSelectedLang] = useState(0);
  const [filter, setFilter] = useState("Tous les domaines");
  const [openDomain, setOpenDomain] = useState<MediumDomain | null>(null);
  const [tab, setTab] = useState<TabType>("competences");
  const [docPage, setDocPage] = useState(0);
  const [showVideo, setShowVideo] = useState(false);

  const { hero, video, skills, experiences, documents, contact, footer } = data;
  const languages = video.languages || [];
  const lang = languages[Math.min(selectedLang, Math.max(languages.length - 1, 0))];
  const domains = skills.domains || [];
  const visibleDomains = filter === "Tous les domaines" ? domains : domains.filter((d) => d.name === filter);
  const ytId = getYouTubeId(video.videoUrl);
  const docPages = Math.max(documents.length - 2, 1);

  // Animations d'apparition au défilement (identiques au modèle)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = root.querySelectorAll(".fade-in-up, .fade-in");
    if (embedded || typeof IntersectionObserver === "undefined") {
      els.forEach((el) => el.classList.add("animate"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("animate")),
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [embedded, data]);

  const nameWords = (hero.name || "").trim().split(/\s+/).filter(Boolean);
  const firstPart = nameWords.length > 1 ? nameWords.slice(0, -1).join(" ") : "";
  const lastWord = nameWords[nameWords.length - 1] || "";

  const scrollDocs = (page: number) => {
    const p = Math.max(0, Math.min(docPages - 1, page));
    setDocPage(p);
    const el = docsRef.current;
    const card = el?.children[p] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  const whatsappHref = contact.whatsappNumber ? `https://wa.me/${contact.whatsappNumber}` : undefined;
  const bookHref = contact.calendlyUrl || (contact.email ? `mailto:${contact.email}` : undefined);
  const scrollTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    rootRef.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div ref={rootRef} className={`portecv-medium ${dark ? "dark" : ""} min-h-screen bg-background relative ${embedded ? "!min-h-0" : ""}`}>
      {/* Motif de fond « PortCV » */}
      <div className={`portecv-background ${embedded ? "is-embedded" : ""}`}>
        <div className="portecv-text-pattern" style={{ top: "10%", left: 0 }}>PortCV PortCV PortCV PortCV</div>
        <div className="portecv-text-pattern" style={{ top: "40%", left: "20%" }}>PortCV PortCV PortCV PortCV</div>
        <div className="portecv-text-pattern" style={{ top: "70%", left: "10%" }}>PortCV PortCV PortCV PortCV</div>
      </div>

      {/* En-tête du modèle */}
      <header className="absolute top-0 left-0 right-0 z-30 bg-transparent">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">PC</span>
              </div>
              <span className="text-lg font-bold text-primary hidden sm:block">PortCV Étudiant</span>
            </div>
            {forceDark === undefined && (
              <button
                type="button"
                onClick={theme.toggle}
                className="relative w-14 h-7 bg-secondary rounded-full transition-all duration-300 hover:bg-secondary/80 flex items-center p-1"
                aria-label={dark ? "Passer en mode clair" : "Passer en mode sombre"}
              >
                <div className={`absolute w-5 h-5 bg-primary rounded-full transition-all duration-300 flex items-center justify-center ${dark ? "translate-x-7" : "translate-x-0"}`}>
                  {dark ? <Moon className="w-3 h-3 text-primary-foreground" /> : <Sun className="w-3 h-3 text-primary-foreground" />}
                </div>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* ═════════ Accueil ═════════ */}
        <section id="accueil" className={`${embedded ? "min-h-[850px]" : "min-h-screen"} flex items-center justify-center section-spacing relative overflow-hidden`}>
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-success/5 rounded-full blur-3xl" />
          </div>
          <div className="container mx-auto px-4 z-10">
            <div className="max-w-6xl mx-auto flex flex-col-reverse lg:grid lg:grid-cols-2 gap-12 items-center">
              <div className="fade-in-up space-y-6 w-full">
                {hero.title && (
                  <div className="inline-block">
                    <span className="bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">{hero.title}</span>
                  </div>
                )}
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                  {firstPart && (<>{firstPart}<br /></>)}
                  <span className="text-primary">{lastWord || "Votre nom"}</span>
                </h1>
                {hero.tagline && <p className="text-xl text-primary font-semibold">{hero.tagline}</p>}
                <p className="text-sm text-success font-medium">{hero.searchLine || "📌 Recherche Job étudiant • Stages • Alternances"}</p>
                {hero.description && <p className="text-base text-muted-foreground max-w-xl">{hero.description}</p>}
                <div className="grid grid-cols-2 gap-6 pt-6">
                  <div className="portecv-card text-center">
                    <div className="text-3xl font-bold text-primary mb-1">{hero.stats.projects}+</div>
                    <div className="text-sm text-muted-foreground">Projets</div>
                  </div>
                  <div className="portecv-card text-center">
                    <div className="text-3xl font-bold text-success mb-1">{hero.stats.skills}+</div>
                    <div className="text-sm text-muted-foreground">Compétences</div>
                  </div>
                </div>
              </div>
              <div className="relative flex justify-center fade-in">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-success/20 rounded-full transform rotate-6 scale-105" />
                  <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-full overflow-hidden border-4 border-primary shadow-2xl bg-card">
                    {hero.photoUrl ? (
                      <img src={hero.photoUrl} alt={`${hero.name} - Photo professionnelle`} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/10">
                        <User className="w-20 h-20 text-primary/40" />
                      </div>
                    )}
                  </div>
                  {hero.schoolName && (
                    <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-card rounded-xl px-4 py-2 shadow-lg border border-border flex items-center gap-2 whitespace-nowrap">
                      {hero.schoolLogoUrl && <img src={hero.schoolLogoUrl} alt={hero.schoolName} className="w-8 h-8 object-contain" />}
                      <span className="text-sm font-semibold text-primary">{hero.schoolName}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
            <div className="w-6 h-10 border-2 border-primary rounded-full flex justify-center">
              <div className="w-1 h-3 bg-primary rounded-full mt-2 animate-pulse" />
            </div>
          </div>
        </section>

        {/* ═════════ Vidéo & Langues ═════════ */}
        <section id="video" className="section-spacing bg-secondary/30">
          <div className="container mx-auto px-4">
            <div className="fade-in-up">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto items-start">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">{video.title || "Ma présentation en vidéo"}</h2>
                  <p className="text-muted-foreground mb-6">{video.subtitle || "Découvrez mon parcours et mes ambitions"}</p>
                  <div
                    className="relative rounded-2xl overflow-hidden aspect-video bg-gradient-to-br from-rose-200/60 via-rose-100/40 to-muted/30 flex items-center justify-center cursor-pointer group"
                    onClick={() => video.videoUrl && setShowVideo(true)}
                  >
                    {showVideo && ytId ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${ytId}?autoplay=1`}
                        className="absolute inset-0 w-full h-full"
                        title="Présentation vidéo"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : showVideo && video.videoUrl ? (
                      <video src={video.videoUrl} className="absolute inset-0 w-full h-full object-cover" controls autoPlay />
                    ) : (
                      <>
                        <div className="absolute top-4 right-4 flex gap-1">
                          <span className="w-2 h-2 rounded-full bg-destructive/40" />
                          <span className="w-2 h-2 rounded-full bg-destructive/30" />
                          <span className="w-2 h-2 rounded-full bg-destructive/20" />
                        </div>
                        <div className="w-16 h-16 bg-white/80 backdrop-blur rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <Play className="w-7 h-7 text-slate-800 ml-1" />
                        </div>
                        <p className="absolute bottom-6 left-0 right-0 text-center text-sm text-muted-foreground">Cliquez pour regarder la vidéo</p>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">Mes Compétences Linguistiques</h2>
                  <p className="text-muted-foreground mb-6">Écoutez ma maîtrise des langues étrangères</p>
                  <div className="flex gap-3 mb-6">
                    {languages.map((l, i) => (
                      <button
                        key={`${l.code}-${i}`}
                        type="button"
                        onClick={() => setSelectedLang(i)}
                        className={`flex-1 rounded-xl border-2 py-4 px-3 text-center transition-all duration-300 ${
                          lang === l ? "border-destructive bg-destructive/5" : "border-border bg-card hover:border-muted-foreground/30"
                        }`}
                      >
                        <div className="flex items-center justify-center gap-2 text-2xl font-bold text-foreground"><Flag code={[l.code, l.name]} className="h-4 w-6" />{l.code}</div>
                        <div className="text-sm font-medium text-foreground">{l.name}</div>
                        <div className="text-xs text-muted-foreground">{l.level}</div>
                      </button>
                    ))}
                  </div>
                  {lang && (
                    <div className="bg-card rounded-2xl border border-border p-5 space-y-4">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-2 text-3xl font-bold text-foreground"><Flag code={[lang.code, lang.name]} className="h-5 w-[30px]" />{lang.code}</span>
                        <div>
                          <div className="font-semibold text-foreground">{lang.name}</div>
                          <div className="text-sm text-muted-foreground">{lang.level}</div>
                        </div>
                      </div>
                      {lang.audioUrl ? (
                        <audio src={lang.audioUrl} controls className="w-full h-10" />
                      ) : (
                        <>
                          <div className="flex items-center gap-3">
                            <button type="button" className="w-10 h-10 rounded-full bg-destructive flex items-center justify-center flex-shrink-0 hover:bg-destructive/90 transition-colors">
                              <Play className="w-4 h-4 text-destructive-foreground ml-0.5" />
                            </button>
                            <div className="flex-1">
                              <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                                <div className="h-full bg-destructive rounded-full" style={{ width: "35%" }} />
                              </div>
                            </div>
                            <span className="text-xs text-muted-foreground whitespace-nowrap">1:23 / 3:45</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Volume2 className="w-4 h-4 text-muted-foreground" />
                            <div className="w-20 h-1 bg-secondary rounded-full overflow-hidden">
                              <div className="h-full bg-destructive rounded-full" style={{ width: "60%" }} />
                            </div>
                          </div>
                        </>
                      )}
                      <div className="bg-secondary/50 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="w-4 h-4 text-primary" />
                          <span className="text-sm font-semibold text-foreground">Transcription</span>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {lang.transcript || `Bonjour, je m'appelle ${hero.name || "…"}.`}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═════════ Domaines de compétences ═════════ */}
        <section id="competences" className="section-spacing">
          <div className="container mx-auto px-4">
            <div className="fade-in-up">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Briefcase className="w-10 h-10 text-primary" />
                <h2 className="section-title !mb-0">Mes Domaines de Compétences</h2>
              </div>
              <p className="section-subtitle">Compétences opérationnelles validées par des preuves concrètes</p>
              <div className="max-w-5xl mx-auto">
                <div className="portecv-card mb-8 bg-gradient-to-br from-primary/5 to-success/5">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { Icon: User, label: "Profil", value: `${skills.profile.type} – ${skills.profile.field}` },
                      { Icon: Clock, label: "Disponibilité", value: skills.profile.availability },
                      { Icon: TrendingUp, label: "Niveau Global", value: `${niveauFromScore(skills.profile.level)} (${skills.profile.level}%)` },
                      { Icon: Briefcase, label: "Expérience", value: skills.profile.experience },
                    ].map(({ Icon, label, value }) => (
                      <div key={label} className="flex items-center gap-2">
                        <Icon className="w-5 h-5 text-primary flex-shrink-0" />
                        <div>
                          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
                          <div className="text-sm font-semibold text-foreground">{value}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {domains.length > 0 ? (
                  <>
                    <div className="text-center mb-6">
                      <p className="text-sm text-muted-foreground italic mb-2">Filtrer par domaine professionnel</p>
                      <div className="flex justify-center">
                        <div className="relative inline-flex items-center gap-2">
                          <Filter className="w-4 h-4 text-muted-foreground" />
                          <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="bg-card border border-border rounded-lg px-6 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 min-w-[260px] sm:min-w-[300px] appearance-none cursor-pointer"
                          >
                            <option value="Tous les domaines">Tous les domaines</option>
                            {domains.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                      {visibleDomains.map((d) => {
                        const { Icon, gradient } = domainStyle(d.name);
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => { setOpenDomain(d); setTab("competences"); }}
                            className="portecv-card text-center !p-5 cursor-pointer hover:scale-[1.04] transition-all duration-300 group relative"
                          >
                            <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                              <CheckCircle className="w-3.5 h-3.5 text-primary-foreground" />
                            </div>
                            <div className={`w-16 h-16 bg-gradient-to-br ${gradient} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:shadow-xl transition-shadow`}>
                              <Icon className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-sm font-bold text-foreground mb-2 leading-tight">{d.name}</h3>
                            <p className="text-xs text-muted-foreground">
                              <span className="text-primary font-bold">{d.percentage}%</span> {d.count} compétence{d.count > 1 ? "s" : ""}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <p className="text-center text-sm text-muted-foreground italic">Ajoutez des compétences pour afficher vos domaines.</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ═════════ Expériences ═════════ */}
        <section id="experiences" className="section-spacing">
          <div className="container mx-auto px-4">
            <div className="fade-in-up">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Award className="w-10 h-10 text-primary" />
                <h2 className="section-title !mb-0">Expériences Professionnelles Acquises</h2>
              </div>
              <p className="section-subtitle">Compétences démontrées dans des contextes réels</p>
              <div className="max-w-3xl mx-auto relative">
                {experiences.length > 0 && (
                  <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-primary/30 transform md:-translate-x-1/2" />
                )}
                {experiences.map((exp, i) => (
                  <div key={i} className={`relative flex items-start mb-12 ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}>
                    <div className="w-full pl-10 md:pl-0 md:w-[calc(50%-24px)]">
                      <div className="portecv-card hover:scale-[1.02] transition-transform duration-300">
                        <h3 className="text-lg font-bold text-foreground mb-1">{exp.company}</h3>
                        <p className="text-primary font-semibold text-sm mb-3">{exp.role}</p>
                        <div className="flex flex-wrap gap-3 mb-4 text-xs text-muted-foreground">
                          {exp.period && <div className="flex items-center gap-1"><Calendar className="w-3 h-3" />{exp.period}</div>}
                          {exp.location && <div className="flex items-center gap-1"><MapPin className="w-3 h-3" />{exp.location}</div>}
                        </div>
                        {exp.achievements.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-foreground flex items-center gap-1">
                              <TrendingUp className="w-4 h-4 text-primary" />Réalisations
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {exp.achievements.map((a, j) => <span key={j} className="badge-skill !text-xs">{a}</span>)}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="absolute left-4 md:left-1/2 top-4 w-3 h-3 bg-primary rounded-full transform -translate-x-1/2 z-10 shadow-md" />
                    <div className="hidden md:block w-[calc(50%-24px)]" />
                  </div>
                ))}
                {experiences.length === 0 && (
                  <p className="text-center text-sm text-muted-foreground italic">Vos expériences apparaîtront ici.</p>
                )}
              </div>
              <div className="max-w-3xl mx-auto mt-8">
                <div className="portecv-card">
                  <h4 className="text-sm font-semibold text-foreground mb-3">Indicateurs de niveaux</h4>
                  <div className="flex flex-wrap gap-4">
                    {[
                      { c: "bg-primary", l: "Avancé: 90%+" },
                      { c: "bg-primary/70", l: "Autonome: 75-89%" },
                      { c: "bg-primary/40", l: "Opérationnel: 60-74%" },
                      { c: "bg-success", l: "Certifié: 100%" },
                    ].map((n) => (
                      <div key={n.l} className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${n.c}`} />
                        <span className="text-xs text-muted-foreground">{n.l}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-3 italic">
                    Les scores sont calculés automatiquement à partir des preuves fournies : Formation (20%) + Dynamique/Droits/Stratégie (35%) + Certification (25%) + Environnement (20%)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═════════ Documents ═════════ */}
        {documents.length > 0 && (
          <section id="documents" className="section-spacing bg-background">
            <div className="container mx-auto px-4">
              <div className="fade-in-up">
                <h2 className="text-3xl md:text-4xl font-bold text-center text-foreground mb-2">Mes documents académiques</h2>
                <p className="text-center text-muted-foreground mb-12">Diplômes, attestations et certifications disponibles en téléchargement</p>
                <div className="max-w-5xl mx-auto relative">
                  <button type="button" onClick={() => scrollDocs(docPage - 1)} disabled={docPage === 0} aria-label="Documents précédents"
                    className="absolute -left-2 md:-left-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 bg-card rounded-full shadow-md border border-border flex items-center justify-center hover:bg-secondary transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                    <ChevronLeft className="w-5 h-5 text-foreground" />
                  </button>
                  <button type="button" onClick={() => scrollDocs(docPage + 1)} disabled={docPage >= docPages - 1} aria-label="Documents suivants"
                    className="absolute -right-2 md:-right-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 bg-card rounded-full shadow-md border border-border flex items-center justify-center hover:bg-secondary transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                    <ChevronRight className="w-5 h-5 text-foreground" />
                  </button>
                  <div ref={docsRef} className="flex gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory">
                    {documents.map((doc, i) => {
                      const s = documentStyle(doc.badge);
                      return (
                        <div key={i} className="bg-card rounded-2xl border border-border p-6 flex-shrink-0 flex flex-col shadow-sm hover:shadow-lg transition-shadow duration-300 snap-start w-[85%] sm:w-[calc(50%-12px)] lg:w-[calc(33.3333%-16px)]">
                          <div className="flex items-start justify-between mb-5">
                            <div className={`w-14 h-14 ${s.box} rounded-2xl flex items-center justify-center`}>
                              <FileText className={`w-7 h-7 ${s.icon}`} />
                            </div>
                            <span className={`${s.badge} text-white text-xs font-semibold px-3 py-1 rounded-full`}>{doc.badge}</span>
                          </div>
                          <h3 className="text-lg font-bold text-foreground mb-1">{doc.title}</h3>
                          <p className="text-sm text-muted-foreground mb-1">{doc.type}</p>
                          <p className="text-sm text-muted-foreground mb-5">{doc.description}</p>
                          <div className="mb-5">
                            <span className="text-xs px-3 py-1.5 border border-border rounded-full text-muted-foreground">{doc.size || "PDF"}</span>
                          </div>
                          <div className="flex items-center gap-3 mt-auto">
                            <a href={doc.downloadUrl || undefined} download={doc.downloadUrl ? doc.title : undefined}
                              className="flex-1 flex items-center justify-center gap-2 bg-destructive text-destructive-foreground font-medium h-9 rounded-md hover:bg-destructive/90 transition-colors text-sm">
                              <Download className="w-4 h-4" />Télécharger
                            </a>
                            <a href={doc.downloadUrl || undefined} target="_blank" rel="noopener noreferrer" aria-label="Ouvrir le document"
                              className="w-11 h-11 border border-border rounded-xl flex items-center justify-center hover:bg-secondary transition-colors">
                              <ExternalLink className="w-4 h-4 text-muted-foreground" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {docPages > 1 && (
                    <div className="flex justify-center gap-2 mt-8">
                      {Array.from({ length: docPages }).map((_, i) => (
                        <button key={i} type="button" onClick={() => scrollDocs(i)} aria-label={`Page ${i + 1}`}
                          className={`w-2.5 h-2.5 rounded-full transition-colors ${i === docPage ? "bg-primary" : "bg-border"}`} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ═════════ Contact ═════════ */}
        <section id="contact" className="relative section-spacing overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-rose-400/90 via-red-400/80 to-slate-500/70" />
          <div className="absolute inset-0 bg-background/5 backdrop-blur-[2px]" />
          <div className="container mx-auto px-4 relative z-10">
            <div className="fade-in-up text-center">
              <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/20 rounded-full px-5 py-2.5 mb-8">
                <Calendar className="w-4 h-4 text-white" />
                <span className="text-sm font-medium text-white">Disponible pour entretiens</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">{contact.title || "Prêt à Me Rencontrer ?"}</h2>
              <p className="text-lg text-white/80 mb-12 max-w-xl mx-auto">{contact.subtitle || "Planifiez un entretien directement depuis mon portfolio"}</p>
              <div className="max-w-2xl mx-auto">
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 sm:p-10 shadow-2xl">
                  <div className="flex flex-col sm:flex-row gap-5 justify-center">
                    <a href={bookHref} target={contact.calendlyUrl ? "_blank" : undefined} rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 bg-white text-rose-500 h-10 px-5 rounded-md text-sm font-medium hover:bg-white/90 transition-colors">
                      <Calendar className="w-4 h-4" />Réserver un appel
                    </a>
                    {whatsappHref && (
                      <a href={whatsappHref} target="_blank" rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 bg-white/90 text-emerald-600 h-10 px-5 rounded-md text-sm font-medium hover:bg-white transition-colors">
                        <WhatsAppIcon className="w-4 h-4" />Message WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              </div>
              {contact.email && (
                <div className="mt-10 flex items-center justify-center gap-2 text-white/70">
                  <Mail className="w-4 h-4" />
                  <span className="text-sm">Notifications envoyées à <strong className="text-white">{contact.email}</strong></span>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* ═════════ Pied de page ═════════ */}
      <footer className="bg-card border-t border-border section-spacing relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-success/5 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-4 gap-8 mb-12">
              <div className="md:col-span-1">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                    <span className="text-primary-foreground font-bold">PC</span>
                  </div>
                  <span className="text-lg font-bold text-primary">PortCV Étudiant</span>
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">{footer.name}</h3>
                {footer.description && <p className="text-sm text-muted-foreground">{footer.description}</p>}
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-4">Navigation</h4>
                <ul className="space-y-2">
                  {[["accueil", "Présentation"], ["competences", "Compétences"], ["documents", "Documents"], ["contact", "Rendez-vous"]].map(([id, l]) => (
                    <li key={id}><a href={`#${id}`} onClick={scrollTo(id)} className="text-sm text-muted-foreground hover:text-primary transition-colors">{l}</a></li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-4">Liens Rapides</h4>
                <ul className="space-y-2">
                  {[["video", "Présentation Vidéo"], ["video", "Compétences Linguistiques"], ["competences", "Mes Compétences"], ["contact", "Prendre Rendez-vous"]].map(([id, l]) => (
                    <li key={l}><a href={`#${id}`} onClick={scrollTo(id)} className="text-sm text-muted-foreground hover:text-primary transition-colors">{l}</a></li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-4">Contact</h4>
                <ul className="space-y-3">
                  {footer.email && (
                    <li><a href={`mailto:${footer.email}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors break-all"><Mail className="w-4 h-4 flex-shrink-0" />{footer.email}</a></li>
                  )}
                  {footer.phone && (
                    <li><a href={whatsappHref || `tel:${footer.phone}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"><Phone className="w-4 h-4 flex-shrink-0" />{footer.phone}</a></li>
                  )}
                  {footer.location && (
                    <li><a href={`https://www.google.com/maps/search/${encodeURIComponent(footer.location)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"><MapPin className="w-4 h-4 flex-shrink-0" />{footer.location}</a></li>
                  )}
                  {footer.linkedinUrl && (
                    <li><a href={footer.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"><Linkedin className="w-4 h-4 flex-shrink-0" />LinkedIn</a></li>
                  )}
                </ul>
              </div>
            </div>
            <div className="pt-8 border-t border-border text-center">
              <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} {footer.name}. Tous droits réservés.</p>
              <p className="text-xs text-muted-foreground mt-2">Développé par {footer.developerCredit || "Gabon Talent Connect"}</p>
            </div>
          </div>
        </div>
      </footer>

      {/* ═════════ Détail d'un domaine ═════════ */}
      <Dialog open={!!openDomain} onOpenChange={(o) => !o && setOpenDomain(null)}>
        <DialogContent className={`portecv-medium ${dark ? "dark" : ""} max-w-[600px] max-h-[85vh] overflow-y-auto rounded-[20px] p-0 gap-0 border-border bg-background`}>
          {openDomain && (() => {
            const { Icon, gradient } = domainStyle(openDomain.name);
            const temoignages = openDomain.temoignages || [];
            return (
              <>
                <div className="bg-[hsl(var(--primary)/0.9)] text-primary-foreground p-6 rounded-t-[20px]">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-primary-foreground flex items-center gap-3">
                      <span className={`w-10 h-10 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center`}>
                        <Icon className="w-5 h-5 text-white" />
                      </span>
                      {openDomain.name}
                    </DialogTitle>
                  </DialogHeader>
                  <p className="text-sm text-primary-foreground/80 mt-1">{openDomain.count} compétences • Score moyen : {openDomain.percentage} %</p>
                </div>
                <div className="px-6 pt-4">
                  <div className="flex gap-6 border-b border-border">
                    {([
                      ["competences", "Compétences", CheckCircle],
                      ["preuves", "Preuves", FileText],
                      ["temoignages", "Témoignages", Users],
                    ] as const).map(([id, label, TIcon]) => (
                      <button key={id} type="button" onClick={() => setTab(id)}
                        className={`flex items-center gap-2 pb-3 text-sm font-medium transition-colors ${tab === id ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground"}`}>
                        <TIcon className="w-4 h-4" />{label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="p-6 pt-4">
                  {tab === "competences" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {openDomain.competences.map((c, i) => (
                        <div key={i} className="border border-border rounded-xl p-4">
                          <div className="flex items-start justify-between mb-2 gap-2">
                            <h4 className="font-semibold text-foreground text-sm">{c.name}</h4>
                            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium whitespace-nowrap">{c.niveau || niveauFromScore(c.score)}</span>
                          </div>
                          {c.description && <p className="text-xs text-muted-foreground mb-3">{c.description}</p>}
                          <div className="mb-3">
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-muted-foreground">Score</span>
                              <span className="font-bold text-primary">{c.score} %</span>
                            </div>
                            <div className="relative w-full overflow-hidden rounded-full bg-secondary h-1.5">
                              <div className="h-full bg-primary transition-all" style={{ width: `${c.score}%` }} />
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {(c.preuves || []).map((p, j) => (
                              <span key={j} className="text-[10px] bg-destructive/10 text-destructive px-2 py-0.5 rounded-full">✦ {p.type}</span>
                            ))}
                          </div>
                          {c.preuves?.[0]?.lieu && (
                            <div className="flex items-center gap-1 mt-2 text-[10px] text-muted-foreground"><MapPin className="w-3 h-3" />{c.preuves[0].lieu}</div>
                          )}
                        </div>
                      ))}
                      {openDomain.competences.length === 0 && <p className="text-sm text-muted-foreground">Détail des compétences bientôt disponible.</p>}
                    </div>
                  )}
                  {tab === "preuves" && (
                    <div className="space-y-4">
                      {openDomain.competences.map((c, i) => (
                        <div key={i} className="border border-border rounded-xl p-4">
                          <h4 className="font-semibold text-foreground text-sm mb-2">{c.name}</h4>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <GraduationCap className="w-4 h-4" />
                            <span>{(c.preuves || []).map((p) => `${p.type} — ${p.lieu}`).join(" · ") || "Formation"}</span>
                          </div>
                          <button type="button" className="text-xs text-primary mt-2 hover:underline flex items-center gap-1">📄 Voir les preuves</button>
                        </div>
                      ))}
                    </div>
                  )}
                  {tab === "temoignages" && (
                    temoignages.length ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {temoignages.map((t, i) => (
                          <div key={i} className="text-center">
                            <div className="text-primary/30 text-2xl mb-2">"</div>
                            <div className="w-16 h-16 rounded-full bg-secondary mx-auto mb-3 flex items-center justify-center"><User className="w-7 h-7 text-muted-foreground" /></div>
                            <h4 className="font-semibold text-foreground text-sm">{t.nom}</h4>
                            <p className="text-xs text-muted-foreground">{t.role}</p>
                            {t.texte && <p className="text-xs text-muted-foreground italic mt-2">« {t.texte} »</p>}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">Aucun témoignage pour ce domaine.</p>
                    )
                  )}
                </div>
                <div className="flex items-center justify-between px-6 pb-6">
                  <button type="button" onClick={() => setOpenDomain(null)} className="text-sm text-muted-foreground hover:text-foreground transition-colors">Fermer</button>
                  <button
                    type="button"
                    onClick={() => navigator.share?.({ title: openDomain.name, url: window.location.href }) ?? navigator.clipboard?.writeText(window.location.href)}
                    className="bg-destructive text-destructive-foreground px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity"
                  >
                    <Share2 className="w-4 h-4" />Partager ce domaine
                  </button>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MediumPorteCV;
