/**
 * Page de présentation de PorteCV (Gabon Talent Connect).
 * Inspirée de la structure de monverso.com : grand titre à mot animé, personnes réelles
 * avec des éléments d'interface flottants, bandeau défilant, étapes, bento de fonctionnalités,
 * chiffres clés, FAQ et appel à l'action final.
 * Les visuels « produit » sont le VRAI rendu d'un PorteCV, affiché en direct.
 */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, BadgeCheck, Bell, Briefcase, Building2, CalendarCheck, Check, ChevronDown, Eye,
  FileText, Filter, GraduationCap, Languages, Menu, MessageCircle, Mic, MonitorSmartphone,
  PlayCircle, QrCode, Search, Share2, ShieldCheck, Sparkles, Upload, Users, Video, X,
} from "lucide-react";
import Footer from "@/components/layout/Footer";
import { MobileMoneyBadge } from "@/components/payments/MobileMoney";
import { LaptopMockup, LivePorteCV, PhoneMockup } from "@/components/presentation/LivePorteCV";

import heroStudent from "@/assets/landing/hero-etudiante-telephone.jpg";
import studentDesk from "@/assets/landing/etudiante-bureau.jpg";
import studentLaptop from "@/assets/landing/etudiant-ordinateur.jpg";
import recruitersMeeting from "@/assets/landing/recruteurs-reunion.jpg";
import recruiterLaptop from "@/assets/landing/recruteuse-ordinateur.jpg";
import graduate from "@/assets/landing/diplomee.jpg";
import student1 from "@/assets/students/student-1.jpg";
import student2 from "@/assets/students/student-2.jpg";
import student3 from "@/assets/students/student-3.jpg";
import student4 from "@/assets/students/student-4.jpg";
import airtelMoney from "@/assets/payments/airtel-money.png";
import uobLogo from "@/assets/Ecole-img/UOB-Logo.webp";
import supComLogo from "@/assets/Ecole-img/Sup-Com-Logo.jpg";
import bbsLogo from "@/assets/Ecole-img/BBS-Logo.jpg";
import aumLogo from "@/assets/Ecole-img/AUM-Logo.jpg";
import emLogo from "@/assets/Ecole-img/EM-Gabon-Logo.jpg";
import esgiLogo from "@/assets/Ecole-img/ESGI-Logo.png";
import istaLogo from "@/assets/Ecole-img/ISTA-Logo.jpg";
import upsLogo from "@/assets/Ecole-img/UPS-Logo.jpg";
import supManagementLogo from "@/assets/Ecole-img/SupManagement.png";
import escomLogo from "@/assets/Ecole-img/ES-COM-Logo.jpg";

/* ───────────────────────────── Contenu ───────────────────────────── */

const ROTATING = ["convainc.", "rassure.", "parle pour vous.", "décroche l'entretien."];

const MARQUEE = [
  "PorteCV", "Vidéo de présentation", "Langues à l'oral", "Compétences scorées", "Certification école",
  "CVthèque", "Offres d'emploi", "Stages", "Alternance", "QR code", "Rendez-vous", "WhatsApp", "Airtel Money", "Mobicash",
];

const SCHOOLS = [
  { name: "Université Omar Bongo", logo: uobLogo }, { name: "Sup de Com", logo: supComLogo }, { name: "BBS", logo: bbsLogo },
  { name: "AUM", logo: aumLogo }, { name: "EM Gabon", logo: emLogo }, { name: "ESGIS", logo: esgiLogo },
  { name: "ISTA", logo: istaLogo }, { name: "UPS", logo: upsLogo }, { name: "Sup Management", logo: supManagementLogo }, { name: "ES-COM", logo: escomLogo },
];

const STEPS = [
  { n: "01", title: "Créez", icon: Sparkles, text: "Un assistant en 6 étapes vous guide : identité, vidéo et langues, compétences, expériences, documents, contact. L'aperçu se met à jour en direct." },
  { n: "02", title: "Faites certifier", icon: BadgeCheck, text: "Ajoutez vos preuves (attestations, projets, diplômes). Votre école les vérifie et appose son badge sur votre PorteCV." },
  { n: "03", title: "Partagez", icon: Share2, text: "Un lien unique et un QR code à glisser dans votre CV papier, votre signature mail, LinkedIn ou WhatsApp." },
  { n: "04", title: "Décrochez", icon: CalendarCheck, text: "Les recruteurs vous trouvent dans la CVthèque, regardent votre vidéo et réservent un appel en un clic." },
];

type FaqGroup = "Étudiants" | "Recruteurs" | "Écoles";
const FAQ: Record<FaqGroup, Array<{ q: string; a: string }>> = {
  "Étudiants": [
    { q: "C'est quoi, un PorteCV ?", a: "C'est votre CV transformé en page web : votre photo, une vidéo de présentation, vos langues à l'oral, vos compétences avec leurs preuves, vos expériences, vos documents à télécharger et un bouton pour réserver un entretien. Un seul lien suffit pour tout montrer." },
    { q: "Est-ce vraiment gratuit ?", a: "Oui. Créer, publier et partager votre PorteCV est entièrement gratuit pour les étudiants et les jeunes diplômés." },
    { q: "Medium ou Premium : lequel choisir ?", a: "Les deux contiennent les mêmes informations. Medium a un style épuré et professionnel, avec une frise d'expériences et un mode clair/sombre. Premium ajoute des animations, de grands compteurs et un effet verre plus spectaculaire. Vous choisissez au moment de la création." },
    { q: "Combien de temps faut-il pour le créer ?", a: "L'assistant tient en 6 étapes et vous montre le résultat en direct. Vous pouvez enregistrer un brouillon à tout moment et reprendre plus tard." },
    { q: "Comment faire certifier mes compétences ?", a: "Ajoutez des preuves à vos compétences (PDF, images, attestations). Votre école les vérifie puis appose son badge de certification, visible par les recruteurs." },
    { q: "Comment partager mon PorteCV ?", a: "Chaque PorteCV a un lien unique et un QR code. Collez le lien dans vos candidatures, sur LinkedIn ou WhatsApp, et imprimez le QR code sur votre CV papier." },
    { q: "Puis-je le modifier après publication ?", a: "Oui, à tout moment depuis votre tableau de bord, avec le bouton Modifier. Les changements sont visibles immédiatement." },
  ],
  "Recruteurs": [
    { q: "Comment trouver des candidats ?", a: "La CVthèque vous permet de filtrer les profils par domaine, niveau d'études et disponibilité. Une sélection des 25 meilleurs profils est aussi mise en avant." },
    { q: "Les profils sont-ils vérifiés ?", a: "Les profils certifiés ont été validés par l'établissement de l'étudiant à partir de preuves concrètes. Le badge de l'école apparaît directement sur le PorteCV." },
    { q: "Comment contacter un candidat ?", a: "Depuis son PorteCV : réservation d'un appel, message WhatsApp ou e-mail. Vous pouvez aussi publier une offre et recevoir les candidatures dans votre espace." },
    { q: "Comment payer les offres et les packs de CV ?", a: "Les paiements se font par mobile money, avec Airtel Money ou Mobicash. Aucune carte bancaire n'est nécessaire." },
  ],
  "Écoles": [
    { q: "Comment rejoindre PorteCV en tant qu'école ?", a: "Contactez-nous via la page Devenir partenaire. Un forfait annuel donne accès au tableau de bord école." },
    { q: "Puis-je importer mes étudiants ?", a: "Oui, par import d'un fichier CSV depuis la rubrique Étudiants de votre espace école." },
    { q: "Que gagne mon école ?", a: "Votre logo apparaît sur chaque PorteCV certifié, vous suivez les statistiques de vos étudiants et vous renforcez le lien avec les entreprises qui recrutent." },
    { q: "Mes données et celles de mes étudiants sont-elles protégées ?", a: "Chaque utilisateur ne voit que les données auxquelles il a droit. Un PorteCV n'est visible publiquement que si l'étudiant le publie." },
  ],
};

/* ───────────────────────────── Petits composants ───────────────────────────── */

const Reveal = ({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[hsl(var(--l-yellow))]">{children}</p>
);

const Chip = ({ icon: Icon, children, className = "", tone = "blue" }: { icon: typeof Check; children: React.ReactNode; className?: string; tone?: "blue" | "green" | "yellow" }) => {
  const tones = { blue: "bg-blue-100 text-blue-600", green: "bg-emerald-100 text-emerald-600", yellow: "bg-amber-100 text-amber-600" };
  return (
    <div className={`l-chip absolute z-20 flex items-center gap-2.5 py-2 pl-2 pr-4 text-[13px] ${className}`}>
      <span className={`flex h-8 w-8 items-center justify-center rounded-full ${tones[tone]}`}><Icon className="h-4 w-4" /></span>
      <span className="max-w-[150px] leading-tight sm:max-w-none sm:whitespace-nowrap">{children}</span>
    </div>
  );
};

const PrimaryCta = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} className="group inline-flex items-center justify-center gap-2 rounded-full bg-[hsl(var(--l-blue))] px-7 py-4 text-base font-semibold text-white shadow-[0_10px_30px_-8px_hsl(216_92%_60%/.6)] transition hover:brightness-110">
    {children}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
  </Link>
);

const SecondaryCta = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-7 py-4 text-base font-semibold text-white transition hover:bg-white/10">
    {children}
  </Link>
);

/* ───────────────────────────── Page ───────────────────────────── */

const Presentation = () => {
  const [word, setWord] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [faqGroup, setFaqGroup] = useState<FaqGroup>("Étudiants");
  const [openQ, setOpenQ] = useState<number | null>(0);

  useEffect(() => {
    const id = window.setInterval(() => setWord((w) => (w + 1) % ROTATING.length), 2600);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.title = "PorteCV — Le CV vivant et certifié des talents gabonais";
  }, []);

  const nav = [
    { href: "#fonctionnement", label: "Comment ça marche" },
    { href: "#etudiants", label: "Étudiants" },
    { href: "#recruteurs", label: "Recruteurs" },
    { href: "#ecoles", label: "Écoles" },
    { href: "#faq", label: "FAQ" },
    { href: "/tarifs", label: "Tarifs" },
  ];

  return (
    <div className="pcv-landing min-h-screen overflow-x-clip">
      {/* ═════════ Navigation ═════════ */}
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "l-glass py-3" : "py-5"}`}>
        <div className="container mx-auto flex items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2" aria-label="PorteCV, accueil">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[hsl(var(--l-blue))] font-display text-xl font-bold text-white">P</span>
            <span className="font-display text-xl font-bold">Porte<span className="text-[hsl(var(--l-yellow))]">CV</span></span>
          </Link>
          <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigation principale">
            {nav.map((n) => <a key={n.href} href={n.href} className="text-sm font-medium text-white/75 transition hover:text-white">{n.label}</a>)}
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <Link to="/auth" className="text-sm font-semibold text-white/80 hover:text-white">Se connecter</Link>
            <Link to="/student/portecv/select" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0b1220] transition hover:bg-white/90">Créer mon PorteCV</Link>
          </div>
          <button type="button" className="rounded-lg p-2 lg:hidden" onClick={() => setMenuOpen((o) => !o)} aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={menuOpen}>
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.nav initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="l-glass mx-4 mt-3 rounded-2xl p-4 lg:hidden">
              {nav.map((n) => <a key={n.href} href={n.href} onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-3 text-base font-medium text-white/85 hover:bg-white/5">{n.label}</a>)}
              <div className="mt-3 grid gap-2 border-t border-white/10 pt-4">
                <Link to="/auth" className="rounded-full border border-white/20 py-3 text-center font-semibold">Se connecter</Link>
                <Link to="/student/portecv/select" className="rounded-full bg-white py-3 text-center font-semibold text-[#0b1220]">Créer mon PorteCV</Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main>
        {/* ═════════ Hero ═════════ */}
        <section className="relative overflow-hidden pb-20 pt-32 lg:pb-28 lg:pt-40">
          <div className="pointer-events-none absolute -left-40 top-20 h-[420px] w-[420px] rounded-full bg-[hsl(var(--l-blue)/.18)] blur-[120px]" />
          <div className="pointer-events-none absolute -right-20 bottom-0 h-[380px] w-[380px] rounded-full bg-[hsl(var(--l-yellow)/.12)] blur-[120px]" />
          <div className="container relative mx-auto grid grid-cols-1 items-center gap-16 px-4 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <Reveal><Eyebrow>PorteCV gratuit pour les étudiants</Eyebrow></Reveal>
              <Reveal delay={0.05}>
                <h1 className="font-display text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                  Votre CV devient<br />une page qui<br />
                  <span className="relative inline-block h-[1.15em] min-w-[6ch] align-bottom text-[hsl(var(--l-yellow))]">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={word}
                        className="l-serif absolute left-0 top-0 whitespace-nowrap"
                        initial={{ y: "60%", opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: "-60%", opacity: 0 }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {ROTATING[word]}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </h1>
              </Reveal>
              <Reveal delay={0.12}>
                <p className="l-muted mt-7 max-w-xl text-lg leading-relaxed">
                  PorteCV transforme votre parcours en une page web vivante : votre vidéo, vos langues à l'oral, vos compétences
                  prouvées, vos documents et un bouton pour réserver un entretien. Votre école le certifie, les recruteurs vous trouvent.
                </p>
              </Reveal>
              <Reveal delay={0.18}>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <PrimaryCta to="/student/portecv/select">Créer mon PorteCV gratuitement</PrimaryCta>
                  <SecondaryCta to="/espace-recruteur"><Briefcase className="h-4 w-4" />Je recrute</SecondaryCta>
                </div>
              </Reveal>
              <Reveal delay={0.24}>
                <div className="mt-10 flex items-center gap-4">
                  <div className="flex -space-x-3">
                    {[student1, student2, student3, student4].map((s, i) => (
                      <img key={i} src={s} alt="" className="h-10 w-10 rounded-full border-2 border-[hsl(var(--l-bg))] object-cover" />
                    ))}
                  </div>
                  <p className="text-sm text-white/70">Gratuit · Sans carte bancaire · Prêt en 6 étapes</p>
                </div>
              </Reveal>
            </div>

            {/* Visuel : une étudiante + son PorteCV sur téléphone + notifications */}
            <Reveal delay={0.1} className="relative mx-auto w-full max-w-[540px]">
              <div className="relative aspect-[4/5] w-full">
                <div className="absolute inset-[6%_0_0_14%] overflow-hidden rounded-[2.5rem] bg-[#f5a524]">
                  <img src={heroStudent} alt="Une étudiante sourit en découvrant sur son téléphone qu'un recruteur a consulté son PorteCV" className="h-full w-full object-cover object-top" />
                </div>
                <PhoneMockup className="absolute bottom-[-4%] left-0 z-10 h-[64%] w-[38%] min-w-[150px]">
                  <LivePorteCV device="mobile" autoScroll />
                </PhoneMockup>
                <Chip icon={Eye} className="l-float right-1 top-[10%] sm:right-[-2%]">Un recruteur a vu votre profil</Chip>
                <Chip icon={BadgeCheck} tone="green" className="l-float delay-1 right-[4%] top-[46%]">Certifié par votre école</Chip>
                <Chip icon={CalendarCheck} tone="yellow" className="l-float delay-2 bottom-[6%] right-1 sm:right-[-1%]">Entretien réservé · jeudi 10 h</Chip>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ═════════ Bandeau défilant ═════════ */}
        <section aria-label="Fonctionnalités" className="border-y border-white/10 bg-[hsl(var(--l-surface))] py-5">
          <div className="overflow-hidden">
            <div className="l-marquee gap-10">
              {[...MARQUEE, ...MARQUEE].map((m, i) => (
                <span key={i} className="flex items-center gap-10 whitespace-nowrap text-lg font-semibold text-white/80">
                  {m}<span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--l-yellow))]" />
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ═════════ Comment ça marche ═════════ */}
        <section id="fonctionnement" className="scroll-mt-24 py-24 lg:py-32">
          <div className="container mx-auto px-4">
            <Reveal className="mx-auto max-w-3xl text-center">
              <Eyebrow>Comment ça marche</Eyebrow>
              <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
                De l'inscription à l'entretien, <span className="l-serif text-[hsl(var(--l-yellow))]">en quatre temps.</span>
              </h2>
            </Reveal>
            <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <Reveal key={s.n} delay={i * 0.08}>
                  <article className="l-card group relative h-full overflow-hidden p-7 transition hover:-translate-y-1 hover:border-[hsl(var(--l-blue)/.6)]">
                    <span className="absolute -right-2 -top-4 font-display text-8xl font-bold text-white/[0.04]">{s.n}</span>
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[hsl(var(--l-blue)/.15)] text-[hsl(var(--l-blue))]"><s.icon className="h-6 w-6" /></span>
                    <p className="mt-6 text-sm font-semibold text-[hsl(var(--l-yellow))]">Étape {s.n}</p>
                    <h3 className="mt-1 text-2xl font-bold">{s.title}</h3>
                    <p className="l-muted mt-3 leading-relaxed">{s.text}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ═════════ Le produit en vrai ═════════ */}
        <section className="relative overflow-hidden bg-[hsl(var(--l-surface))] py-24 lg:py-32">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[1fr_1.35fr]">
              <Reveal>
                <Eyebrow>À quoi ça ressemble</Eyebrow>
                <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
                  Une page qui montre <span className="l-serif text-[hsl(var(--l-yellow))]">tout votre talent.</span>
                </h2>
                <p className="l-muted mt-6 text-lg leading-relaxed">
                  Voici un vrai PorteCV Medium. Faites-le défiler : présentation, vidéo, langues, domaines de compétences avec
                  leurs scores, expériences, documents et prise de rendez-vous. Il s'affiche aussi bien sur ordinateur que sur téléphone.
                </p>
                <ul className="mt-8 space-y-3">
                  {["Mise en page soignée, sans compétence technique", "Lisible sur mobile, partageable par lien ou QR code", "Deux modèles au choix : Medium ou Premium"].map((t) => (
                    <li key={t} className="flex items-start gap-3"><span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-[hsl(var(--l-green)/.2)] text-[hsl(var(--l-green))]"><Check className="h-4 w-4" /></span><span className="text-white/85">{t}</span></li>
                  ))}
                </ul>
                <div className="mt-9 flex flex-wrap gap-3">
                  <PrimaryCta to="/portecv/jean-pierre-mba">Voir l'exemple en grand</PrimaryCta>
                  <SecondaryCta to="/portecv/marie-ndong">Exemple Premium</SecondaryCta>
                </div>
              </Reveal>
              <Reveal delay={0.1} className="relative">
                <LaptopMockup>
                  <LivePorteCV device="desktop" scroll />
                </LaptopMockup>
                <PhoneMockup className="absolute -bottom-10 -right-2 hidden h-[78%] w-[27%] sm:block">
                  <LivePorteCV device="mobile" dark={false} />
                </PhoneMockup>
                <p className="mt-5 text-center text-xs text-white/50 lg:text-left">Astuce : faites défiler l'écran de l'ordinateur ↑↓</p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ═════════ Étudiants ═════════ */}
        <section id="etudiants" className="scroll-mt-24 py-24 lg:py-32">
          <div className="container mx-auto grid grid-cols-1 items-center gap-16 px-4 lg:grid-cols-2">
            <Reveal className="relative order-2 lg:order-1">
              <div className="relative overflow-hidden rounded-[2rem]">
                <img src={studentDesk} alt="Une étudiante complète son PorteCV sur son ordinateur" className="aspect-[4/3] w-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
              <div className="l-glass l-float absolute -bottom-8 left-4 w-[280px] rounded-2xl p-4 sm:left-8">
                <div className="flex items-center justify-between text-xs text-white/70"><span>Création du PorteCV</span><span>Étape 3 / 6</span></div>
                <p className="mt-1 font-semibold">Compétences</p>
                <div className="mt-3 flex gap-1.5">{[1, 2, 3, 4, 5, 6].map((s) => <span key={s} className={`h-1.5 flex-1 rounded-full ${s <= 3 ? "bg-[hsl(var(--l-blue))]" : "bg-white/15"}`} />)}</div>
                <div className="mt-4 space-y-2.5">
                  {[["Excel", 85], ["Prospection commerciale", 70]].map(([n, v]) => (
                    <div key={n as string}>
                      <div className="flex justify-between text-xs"><span>{n}</span><span className="text-white/60">{v}%</span></div>
                      <div className="mt-1 h-1.5 rounded-full bg-white/10"><div className="h-full rounded-full bg-[hsl(var(--l-green))]" style={{ width: `${v}%` }} /></div>
                    </div>
                  ))}
                </div>
              </div>
              <Chip icon={Upload} tone="yellow" className="l-float delay-1 -top-5 right-4">Attestation ajoutée</Chip>
            </Reveal>
            <Reveal className="order-1 lg:order-2">
              <Eyebrow><GraduationCap className="mr-2 inline h-4 w-4" />Pour les étudiants et jeunes diplômés</Eyebrow>
              <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">Montrez ce que vous savez faire, <span className="l-serif text-[hsl(var(--l-yellow))]">pas seulement ce que vous avez étudié.</span></h2>
              <p className="l-muted mt-6 text-lg leading-relaxed">Un CV papier ne dit pas comment vous parlez, ce que vous avez réellement accompli ni si votre école vous recommande. Votre PorteCV, si.</p>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                {[
                  { i: Video, t: "Vidéo de présentation", d: "Faites bonne impression avant même l'entretien." },
                  { i: Mic, t: "Langues à l'oral", d: "Un extrait audio et sa transcription par langue." },
                  { i: ShieldCheck, t: "Compétences prouvées", d: "Chaque compétence a un score et ses preuves." },
                  { i: QrCode, t: "Lien + QR code", d: "À mettre partout où vous postulez." },
                ].map(({ i: I, t, d }) => (
                  <li key={t} className="l-card p-5"><I className="h-5 w-5 text-[hsl(var(--l-blue))]" /><p className="mt-3 font-semibold">{t}</p><p className="l-muted mt-1 text-sm">{d}</p></li>
                ))}
              </ul>
              <div className="mt-9"><PrimaryCta to="/student/portecv/select">Je crée mon PorteCV</PrimaryCta></div>
            </Reveal>
          </div>
        </section>

        {/* ═════════ Recruteurs ═════════ */}
        <section id="recruteurs" className="scroll-mt-24 bg-[hsl(var(--l-surface))] py-24 lg:py-32">
          <div className="container mx-auto grid grid-cols-1 items-center gap-16 px-4 lg:grid-cols-2">
            <Reveal>
              <Eyebrow><Building2 className="mr-2 inline h-4 w-4" />Pour les recruteurs</Eyebrow>
              <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">Des profils vérifiés, <span className="l-serif text-[hsl(var(--l-yellow))]">prêts à rencontrer.</span></h2>
              <p className="l-muted mt-6 text-lg leading-relaxed">Fini les piles de CV identiques. Écoutez un candidat, voyez ses preuves et réservez un appel, sans quitter sa page.</p>
              <ul className="mt-8 space-y-4">
                {[
                  { i: Search, t: "CVthèque filtrable", d: "Par domaine, niveau d'études et disponibilité, plus une sélection des 25 meilleurs profils." },
                  { i: BadgeCheck, t: "Badge de certification école", d: "Les compétences sont validées par l'établissement à partir de preuves." },
                  { i: Briefcase, t: "Offres d'emploi et candidatures", d: "Publiez une offre en 3 étapes et suivez les candidatures dans votre espace." },
                  { i: MessageCircle, t: "Contact direct", d: "Rendez-vous, WhatsApp ou e-mail depuis chaque PorteCV." },
                ].map(({ i: I, t, d }) => (
                  <li key={t} className="flex gap-4"><span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-[hsl(var(--l-blue)/.15)] text-[hsl(var(--l-blue))]"><I className="h-5 w-5" /></span><div><p className="font-semibold">{t}</p><p className="l-muted text-sm">{d}</p></div></li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <PrimaryCta to="/espace-recruteur">Découvrir l'espace recruteur</PrimaryCta>
                <div className="flex items-center gap-2 text-sm text-white/60">
                  Paiement par
                  <img src={airtelMoney} alt="Airtel Money" className="h-7 rounded bg-white p-1" />
                  <MobileMoneyBadge id="mobicash" className="h-7" />
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="relative">
              <div className="overflow-hidden rounded-[2rem]">
                <img src={recruitersMeeting} alt="Une équipe de recrutement parcourt des PorteCV pendant une réunion" className="aspect-[4/3] w-full object-cover" loading="lazy" />
              </div>
              <div className="l-chip l-float absolute -bottom-10 left-4 w-[300px] rounded-2xl p-4 text-left sm:left-8">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500"><Filter className="h-3.5 w-3.5" />CVthèque · Commerce & Vente · Bac+3</div>
                <div className="mt-3 space-y-2.5">
                  {[[student1, "Marie N.", "Master 2 Management", 92], [student3, "Christelle O.", "Licence Marketing", 88], [student2, "Jean-Pierre M.", "Master 1 Ingénierie", 85]].map(([img, n, d, s]) => (
                    <div key={n as string} className="flex items-center gap-3">
                      <img src={img as string} alt="" className="h-9 w-9 rounded-full object-cover" />
                      <div className="min-w-0 flex-1"><p className="flex items-center gap-1 text-sm font-semibold text-slate-900">{n}<BadgeCheck className="h-3.5 w-3.5 text-emerald-500" /></p><p className="truncate text-xs text-slate-500">{d}</p></div>
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-600">{s}%</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="absolute -right-3 -top-8 hidden w-40 overflow-hidden rounded-2xl border-4 border-[hsl(var(--l-surface))] sm:block">
                <img src={recruiterLaptop} alt="Une recruteuse consulte un PorteCV sur son ordinateur" className="aspect-[3/4] w-full object-cover" loading="lazy" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ═════════ Écoles ═════════ */}
        <section id="ecoles" className="scroll-mt-24 py-24 lg:py-32">
          <div className="container mx-auto grid grid-cols-1 items-center gap-16 px-4 lg:grid-cols-2">
            <Reveal className="relative order-2 lg:order-1">
              <div className="overflow-hidden rounded-[2rem]">
                <img src={graduate} alt="Une jeune diplômée tient son diplôme, fière de son PorteCV certifié" className="aspect-[4/3] w-full object-cover" loading="lazy" />
              </div>
              <div className="l-glass l-float absolute -bottom-8 right-4 w-[290px] rounded-2xl p-4 sm:right-8">
                <p className="text-xs text-white/60">Espace école · Demande de certification</p>
                <p className="mt-1 font-semibold">Négociation commerciale · 78 %</p>
                <p className="mt-1 text-xs text-white/60">Preuve : attestation de stage (PDF)</p>
                <div className="mt-3 flex gap-2">
                  <span className="flex-1 rounded-full bg-[hsl(var(--l-green))] py-2 text-center text-xs font-semibold">Valider</span>
                  <span className="flex-1 rounded-full border border-white/20 py-2 text-center text-xs font-semibold text-white/80">Demander une preuve</span>
                </div>
              </div>
              <Chip icon={BadgeCheck} tone="green" className="l-float delay-2 -top-5 left-4">Badge école ajouté au PorteCV</Chip>
            </Reveal>
            <Reveal className="order-1 lg:order-2">
              <Eyebrow><Users className="mr-2 inline h-4 w-4" />Pour les écoles et universités</Eyebrow>
              <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">Certifiez vos talents, <span className="l-serif text-[hsl(var(--l-yellow))]">valorisez votre école.</span></h2>
              <p className="l-muted mt-6 text-lg leading-relaxed">Vos étudiants gagnent en crédibilité, et votre établissement gagne en visibilité auprès des entreprises qui recrutent.</p>
              <ul className="mt-8 space-y-3">
                {["Import de vos étudiants par fichier CSV", "Validation des compétences en un clic, preuves à l'appui", "Logo de l'école sur chaque PorteCV certifié", "Statistiques de suivi de vos étudiants"].map((t) => (
                  <li key={t} className="flex items-start gap-3"><span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-[hsl(var(--l-green)/.2)] text-[hsl(var(--l-green))]"><Check className="h-4 w-4" /></span><span className="text-white/85">{t}</span></li>
                ))}
              </ul>
              <div className="mt-9 flex flex-wrap gap-3">
                <PrimaryCta to="/devenir-partenaire">Devenir école partenaire</PrimaryCta>
                <SecondaryCta to="/ecoles-partenaires">Voir les écoles</SecondaryCta>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ═════════ Bento des fonctionnalités ═════════ */}
        <section className="bg-[hsl(var(--l-surface))] py-24 lg:py-32">
          <div className="container mx-auto px-4">
            <Reveal className="max-w-3xl">
              <Eyebrow>Tout sur une seule page</Eyebrow>
              <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">Tout ce qu'un recruteur veut voir. <span className="l-serif text-[hsl(var(--l-yellow))]">Rien de superflu.</span></h2>
            </Reveal>
            <div className="mt-14 grid auto-rows-[minmax(190px,auto)] gap-5 md:grid-cols-6">
              <Reveal className="md:col-span-4 md:row-span-2">
                <div className="l-card relative flex h-full flex-col overflow-hidden p-8">
                  <PlayCircle className="h-7 w-7 text-[hsl(var(--l-yellow))]" />
                  <h3 className="mt-4 text-2xl font-bold">Vidéo de présentation</h3>
                  <p className="l-muted mt-2 max-w-md">Une minute pour vous présenter, à votre façon. Le recruteur vous voit et vous entend avant même de vous appeler.</p>
                  <div className="relative mt-6 flex-1 overflow-hidden rounded-2xl">
                    <img src={studentLaptop} alt="Un étudiant enregistre sa vidéo de présentation" className="absolute inset-0 h-full w-full object-cover object-[50%_25%]" loading="lazy" />
                    <div className="absolute inset-0 bg-black/30" />
                    <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0b1220] shadow-xl"><PlayCircle className="h-8 w-8" /></span>
                    <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs">0:58</span>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={0.05} className="md:col-span-2">
                <div className="l-card h-full p-7">
                  <Languages className="h-6 w-6 text-[hsl(var(--l-blue))]" />
                  <h3 className="mt-4 text-xl font-bold">Langues à l'écoute</h3>
                  <div className="mt-4 flex gap-2">{["FR · C2", "GB · B2", "ES · B1"].map((l, i) => <span key={l} className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${i === 0 ? "border-rose-400 text-rose-300" : "border-white/15 text-white/70"}`}>{l}</span>)}</div>
                  <div className="mt-4 flex items-end gap-[3px]">{[6, 12, 9, 16, 11, 18, 8, 14, 10, 17, 7, 12, 15, 9, 13].map((h, i) => <span key={i} className="w-1.5 rounded-full bg-rose-400/80" style={{ height: h * 1.6 }} />)}</div>
                </div>
              </Reveal>
              <Reveal delay={0.1} className="md:col-span-2">
                <div className="l-card h-full p-7">
                  <Sparkles className="h-6 w-6 text-[hsl(var(--l-green))]" />
                  <h3 className="mt-4 text-xl font-bold">Compétences scorées</h3>
                  <div className="mt-4 space-y-2">{[["Avancé", 92], ["Autonome", 80], ["Opérationnel", 65]].map(([l, v]) => (<div key={l as string} className="flex items-center gap-3 text-xs"><span className="w-20 text-white/60">{l}</span><div className="h-1.5 flex-1 rounded-full bg-white/10"><div className="h-full rounded-full bg-[hsl(var(--l-green))]" style={{ width: `${v}%` }} /></div></div>))}</div>
                </div>
              </Reveal>
              <Reveal className="md:col-span-2">
                <div className="l-card h-full p-7">
                  <FileText className="h-6 w-6 text-[hsl(var(--l-yellow))]" />
                  <h3 className="mt-4 text-xl font-bold">Documents à télécharger</h3>
                  <p className="l-muted mt-2 text-sm">CV, diplômes, relevés de notes, lettres de recommandation.</p>
                </div>
              </Reveal>
              <Reveal delay={0.05} className="md:col-span-2">
                <div className="l-card h-full p-7">
                  <CalendarCheck className="h-6 w-6 text-[hsl(var(--l-blue))]" />
                  <h3 className="mt-4 text-xl font-bold">Rendez-vous en un clic</h3>
                  <p className="l-muted mt-2 text-sm">Réservation d'appel et message WhatsApp, avec notification par e-mail.</p>
                </div>
              </Reveal>
              <Reveal delay={0.1} className="md:col-span-2">
                <div className="l-card h-full p-7">
                  <MonitorSmartphone className="h-6 w-6 text-[hsl(var(--l-green))]" />
                  <h3 className="mt-4 text-xl font-bold">Mobile et mode sombre</h3>
                  <p className="l-muted mt-2 text-sm">Parfait sur téléphone, avec un mode clair et un mode sombre.</p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ═════════ Phrase forte ═════════ */}
        <section className="relative overflow-hidden py-28 lg:py-40">
          <div className="container mx-auto px-4">
            <Reveal>
              <p className="mx-auto max-w-5xl text-center font-display text-3xl font-bold leading-tight sm:text-5xl lg:text-6xl">
                Fini le CV papier qu'on oublie au fond d'un tiroir. <span className="l-serif text-[hsl(var(--l-yellow))]">Votre talent devient visible, vérifiable et joignable.</span>
              </p>
            </Reveal>
          </div>
        </section>

        {/* ═════════ Chiffres clés ═════════ */}
        <section className="pb-24 lg:pb-32">
          <div className="container mx-auto px-4">
            <div className="l-gabon-bar mx-auto mb-12 h-1 w-24 rounded-full" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["0 F", "pour créer et publier votre PorteCV"],
                ["6", "étapes guidées, avec aperçu en direct"],
                ["2", "modèles au choix : Medium ou Premium"],
                ["24 h/24", "votre PorteCV travaille pour vous"],
              ].map(([n, t], i) => (
                <Reveal key={t} delay={i * 0.06}>
                  <div className="l-card h-full p-8 text-center">
                    <p className="font-display text-5xl font-bold text-[hsl(var(--l-yellow))]">{n}</p>
                    <p className="l-muted mt-3 text-sm uppercase tracking-wider">{t}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ═════════ Écoles partenaires ═════════ */}
        <section aria-label="Écoles partenaires" className="border-y border-white/10 bg-white py-10">
          <p className="mb-6 text-center text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Nos écoles partenaires</p>
          <div className="overflow-hidden">
            <div className="l-marquee reverse items-center gap-14">
              {[...SCHOOLS, ...SCHOOLS].map((s, i) => (
                <img key={i} src={s.logo} alt={s.name} title={s.name} className="h-12 w-auto max-w-[140px] object-contain" loading="lazy" />
              ))}
            </div>
          </div>
        </section>

        {/* ═════════ FAQ ═════════ */}
        <section id="faq" className="scroll-mt-24 py-24 lg:py-32">
          <div className="container mx-auto grid grid-cols-1 gap-14 px-4 lg:grid-cols-[1fr_1.6fr]">
            <Reveal>
              <Eyebrow>Questions fréquentes</Eyebrow>
              <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">Vous avez <span className="l-serif text-[hsl(var(--l-yellow))]">des questions ?</span></h2>
              <p className="l-muted mt-5 text-lg">Les réponses aux questions qu'on nous pose le plus. Vous ne trouvez pas la vôtre ?</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <SecondaryCta to="/faq">Toutes les questions</SecondaryCta>
                <SecondaryCta to="/contact"><MessageCircle className="h-4 w-4" />Nous écrire</SecondaryCta>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div role="tablist" aria-label="Catégories de questions" className="mb-6 inline-flex rounded-full bg-[hsl(var(--l-surface))] p-1">
                {(Object.keys(FAQ) as FaqGroup[]).map((g) => (
                  <button key={g} role="tab" aria-selected={faqGroup === g} type="button" onClick={() => { setFaqGroup(g); setOpenQ(0); }}
                    className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${faqGroup === g ? "bg-white text-[#0b1220]" : "text-white/70 hover:text-white"}`}>
                    {g}
                  </button>
                ))}
              </div>
              <div className="divide-y divide-white/10 border-y border-white/10">
                {FAQ[faqGroup].map((item, i) => {
                  const open = openQ === i;
                  return (
                    <div key={item.q}>
                      <button type="button" onClick={() => setOpenQ(open ? null : i)} aria-expanded={open} className="flex w-full items-center justify-between gap-6 py-5 text-left">
                        <span className="text-lg font-semibold">{item.q}</span>
                        <ChevronDown className={`h-5 w-5 flex-none text-white/60 transition-transform ${open ? "rotate-180" : ""}`} />
                      </button>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                            <p className="l-muted pb-6 pr-10 leading-relaxed">{item.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ═════════ Appel à l'action final ═════════ */}
        <section className="pb-24 lg:pb-32">
          <div className="container mx-auto px-4">
            <Reveal>
              <div className="relative overflow-hidden rounded-[2.5rem] bg-[hsl(var(--l-blue))] px-6 py-16 sm:px-14 lg:py-20">
                <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/15 blur-3xl" />
                <div className="relative grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.3fr_1fr]">
                  <div>
                    <h2 className="font-display text-4xl font-bold leading-tight text-white sm:text-5xl">Votre premier emploi commence par <span className="l-serif">une première impression.</span></h2>
                    <p className="mt-5 max-w-xl text-lg text-white/85">Créez votre PorteCV gratuitement aujourd'hui et partagez-le dès ce soir.</p>
                    <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                      <Link to="/student/portecv/select" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-4 font-semibold text-[#0b1220] transition hover:bg-white/90">Créer mon PorteCV <ArrowRight className="h-4 w-4" /></Link>
                      <Link to="/espace-recruteur" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 px-7 py-4 font-semibold text-white transition hover:bg-white/10">Je suis recruteur</Link>
                    </div>
                  </div>
                  <div className="relative mx-auto w-full max-w-sm">
                    <div className="overflow-hidden rounded-[2rem] border-4 border-white/20">
                      <img src={studentLaptop} alt="Un étudiant partage son PorteCV depuis son ordinateur portable" className="aspect-[4/5] w-full object-cover" loading="lazy" />
                    </div>
                    <div className="l-chip l-float absolute -left-6 bottom-8 flex items-center gap-3 rounded-2xl p-3 pr-5">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white"><QrCode className="h-6 w-6" /></span>
                      <div><p className="text-sm font-bold">PorteCV partagé</p><p className="text-xs font-medium text-slate-500">portecv.ga/portecv/…</p></div>
                    </div>
                    <div className="l-chip l-float delay-1 absolute -right-4 top-6 flex items-center gap-2 rounded-full py-2 pl-2 pr-4 text-sm">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-100 text-rose-500"><Bell className="h-4 w-4" /></span>Nouveau message
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Presentation;
