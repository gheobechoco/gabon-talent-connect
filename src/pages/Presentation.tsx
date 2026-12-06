/**
 * Page de présentation de PorteCV (Gabon Talent Connect).
 * Inspirée de la structure de monverso.com : grand titre à mot animé, personnes réelles
 * avec des éléments d'interface flottants, bandeau défilant, étapes, bento de fonctionnalités,
 * chiffres clés, FAQ et appel à l'action final.
 * Les visuels « produit » sont le VRAI rendu d'un PorteCV, affiché en direct.
 */
import { useEffect, useMemo, useState } from "react";
import { LogoMark, Wordmark } from "@/components/brand/LogoMark";
import { Link } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight, BadgeCheck, Bell, Briefcase, Building2, CalendarCheck, Check, ChevronDown, Eye,
  FileText, GraduationCap, Languages, ListChecks, Menu, MessageCircle, MonitorSmartphone, PenLine, Play,
  PlayCircle, QrCode, Search, Share2, ShieldCheck, Upload, Users, Video, X,
} from "lucide-react";
import Footer from "@/components/layout/Footer";
import { Flag } from "@/components/ui/flag";
import { SITE_URL, useSeo } from "@/lib/seo";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { pickLang, useLanguage, useTx, type Language } from "@/contexts/LanguageContext";
import { MobileMoneyBadge } from "@/components/payments/MobileMoney";
import { LaptopMockup, LivePorteCV, PhoneMockup } from "@/components/presentation/LivePorteCV";

import heroStudent from "@/assets/landing/hero-etudiante-telephone.jpg";
import studentDesk from "@/assets/landing/etudiante-bureau.jpg";
import studentLaptop from "@/assets/landing/etudiant-ordinateur.jpg";
import recruitersMeeting from "@/assets/landing/recruteurs-reunion.jpg";
import recruiterLaptop from "@/assets/landing/recruteuse-ordinateur.jpg";
import graduate from "@/assets/landing/diplomee.jpg";
import { manPhoto, womanPhoto } from "@/data/demoPhotos";
const student1 = womanPhoto(0, 160), student2 = manPhoto(0, 160), student3 = womanPhoto(1, 160), student4 = manPhoto(1, 160);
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

const ROTATING = ["convainc", "rassure", "parle pour vous", "décroche l'entretien"];


const SCHOOLS = [
  { name: "Université Omar Bongo", logo: uobLogo }, { name: "Sup de Com", logo: supComLogo }, { name: "BBS", logo: bbsLogo },
  { name: "AUM", logo: aumLogo }, { name: "EM Gabon", logo: emLogo }, { name: "ESGIS", logo: esgiLogo },
  { name: "ISTA", logo: istaLogo }, { name: "UPS", logo: upsLogo }, { name: "Sup Management", logo: supManagementLogo }, { name: "ES-COM", logo: escomLogo },
];

const STEPS = [
  { n: "1", title: "Créez", icon: PenLine, text: "Un assistant en 6 étapes vous guide : identité, compétences, expériences, documents, contact. La vidéo de présentation est facultative. L'aperçu se met à jour en direct." },
  { n: "2", title: "Faites certifier", icon: BadgeCheck, text: "Ajoutez vos preuves (attestations, projets, diplômes). Votre école confirme votre diplôme et vos compétences, et signe votre PorteCV de son badge." },
  { n: "3", title: "Partagez", icon: Share2, text: "Un lien unique et un QR code de vérification à glisser dans votre CV papier, votre signature mail, LinkedIn ou WhatsApp." },
  { n: "4", title: "Décrochez", icon: CalendarCheck, text: "Le recruteur scanne le QR code, voit ce que votre école a certifié et réserve un appel en un clic." },
];

type FaqGroup = "Étudiants" | "Recruteurs" | "Écoles";
const FAQ: Record<FaqGroup, Array<{ q: string; a: string }>> = {
  "Étudiants": [
    { q: "C'est quoi, un PorteCV ?", a: "C'est le CV signé par votre école : une page web où votre établissement confirme votre diplôme et vos compétences. Un QR code permet à tout recruteur de le vérifier. On y trouve aussi vos preuves, vos expériences, vos langues, vos documents et un bouton pour réserver un entretien. La vidéo de présentation est facultative." },
    { q: "Est-ce vraiment gratuit ?", a: "Oui. Créer, publier et partager votre PorteCV est entièrement gratuit pour les étudiants et les jeunes diplômés." },
    { q: "Medium ou Premium : lequel choisir ?", a: "Les deux contiennent les mêmes informations. Medium a un style épuré et professionnel, avec une frise d'expériences et un mode clair/sombre. Premium ajoute des animations, de grands compteurs et un effet verre plus spectaculaire. Vous choisissez au moment de la création." },
    { q: "Combien de temps faut-il pour le créer ?", a: "L'assistant tient en 6 étapes et vous montre le résultat en direct. Vous pouvez enregistrer un brouillon à tout moment et reprendre plus tard." },
    { q: "Comment faire certifier mes compétences ?", a: "Ajoutez des preuves à vos compétences (PDF, images, attestations). Votre école les vérifie puis appose son badge de certification, visible par les recruteurs." },
    { q: "Comment partager mon PorteCV ?", a: "Chaque PorteCV a un lien unique et un QR code. Collez le lien dans vos candidatures, sur LinkedIn ou WhatsApp, et imprimez le QR code sur votre CV papier." },
    { q: "Puis-je le modifier après publication ?", a: "Oui, à tout moment depuis votre tableau de bord, avec le bouton Modifier. Les changements sont visibles immédiatement." },
  ],
  "Recruteurs": [
    { q: "Comment trouver des candidats ?", a: "La CVthèque vous permet de filtrer les profils par domaine, niveau d'études et disponibilité. Vous pouvez aussi publier une annonce de stage gratuite." },
    { q: "Les profils sont-ils vérifiés ?", a: "Les profils certifiés ont été validés par l'établissement de l'étudiant à partir de preuves concrètes. Le badge de l'école apparaît sur le PorteCV, et son QR code permet de vérifier ce qui a été certifié." },
    { q: "Comment contacter un candidat ?", a: "Depuis son PorteCV : réservation d'un appel, message WhatsApp ou e-mail. Vous pouvez aussi publier une offre et recevoir les candidatures dans votre espace." },
    { q: "Comment payer les annonces et les packs de profils ?", a: "Par Airtel Money (Moov Money bientôt), ou sur facture ou bon de commande pour les entreprises. Aucune carte bancaire n'est nécessaire." },
  ],
  "Écoles": [
    { q: "Comment rejoindre PorteCV en tant qu'école ?", a: "Contactez-nous via la page Devenir partenaire. Le pilote est gratuit pour une promotion, puis un forfait annuel selon l'effectif, à partir de 150 000 FCFA HT par an." },
    { q: "Puis-je importer mes étudiants ?", a: "Oui, par import d'un fichier CSV depuis la rubrique Étudiants de votre espace école." },
    { q: "Que gagne mon école ?", a: "Votre logo apparaît sur chaque PorteCV certifié, vous suivez les statistiques de vos étudiants et vous renforcez le lien avec les entreprises qui recrutent." },
    { q: "Mes données et celles de mes étudiants sont-elles protégées ?", a: "Chaque utilisateur ne voit que les données auxquelles il a droit. Un PorteCV n'est visible publiquement que si l'étudiant le publie." },
  ],
};

const ROTATING_EN = ["convinces", "reassures", "speaks for you", "lands the interview"];


const STEPS_EN = [
  { n: "1", title: "Create", icon: PenLine, text: "A 6-step assistant guides you: identity, skills, experience, documents, contact. The intro video is optional. The preview updates live." },
  { n: "2", title: "Get certified", icon: BadgeCheck, text: "Add your proof (certificates, projects, diplomas). Your school confirms your degree and skills, and signs your PorteCV with its badge." },
  { n: "3", title: "Share", icon: Share2, text: "A unique link and a verification QR code to drop into your paper CV, email signature, LinkedIn or WhatsApp." },
  { n: "4", title: "Land the job", icon: CalendarCheck, text: "The recruiter scans the QR code, sees what your school has certified and books a call in one click." },
];

const FAQ_GROUP_EN: Record<FaqGroup, string> = { "Étudiants": "Students", "Recruteurs": "Recruiters", "Écoles": "Schools" };

const FAQ_EN: Record<FaqGroup, Array<{ q: string; a: string }>> = {
  "Étudiants": [
    { q: "What is a PorteCV?", a: "It's the CV signed by your school: a web page where your institution confirms your degree and skills. A QR code lets any recruiter check it. It also holds your proof, experience, languages, documents and a button to book an interview. The intro video is optional." },
    { q: "Is it really free?", a: "Yes. Creating, publishing and sharing your PorteCV is completely free for students and recent graduates." },
    { q: "Medium or Premium: which one should I choose?", a: "Both contain the same information. Medium has a clean, professional style, with an experience timeline and a light/dark mode. Premium adds animations, large counters and a more spectacular glass effect. You choose when you create it." },
    { q: "How long does it take to create?", a: "The assistant has 6 steps and shows you the result live. You can save a draft at any time and come back later." },
    { q: "How do I get my skills certified?", a: "Add proof to your skills (PDFs, images, certificates). Your school verifies it, then adds its certification badge, visible to recruiters." },
    { q: "How do I share my PorteCV?", a: "Every PorteCV has a unique link and a QR code. Paste the link into your applications, on LinkedIn or WhatsApp, and print the QR code on your paper CV." },
    { q: "Can I edit it after publishing?", a: "Yes, at any time from your dashboard, using the Edit button. Changes are visible immediately." },
  ],
  "Recruteurs": [
    { q: "How do I find candidates?", a: "The CV library lets you filter profiles by field, level of study and availability. You can also post a free internship listing." },
    { q: "Are the profiles verified?", a: "Certified profiles have been validated by the student's institution based on concrete proof. The school's badge appears on the PorteCV, and its QR code lets you check what was certified." },
    { q: "How do I contact a candidate?", a: "From their PorteCV: book a call, send a WhatsApp message or an email. You can also post a job offer and receive applications in your space." },
    { q: "How do I pay for listings and profile packs?", a: "By Airtel Money (Moov Money coming soon), or by invoice or purchase order for companies. No bank card is needed." },
  ],
  "Écoles": [
    { q: "How does a school join PorteCV?", a: "Contact us through the Become a partner page. The pilot is free for one graduating class, then an annual package based on enrolment, from 150,000 FCFA excl. tax per year." },
    { q: "Can I import my students?", a: "Yes, by importing a CSV file from the Students section of your school space." },
    { q: "What does my school gain?", a: "Your logo appears on every certified PorteCV, you track your students' statistics and you strengthen ties with the companies that are hiring." },
    { q: "Are my data and my students' data protected?", a: "Each user only sees the data they are entitled to. A PorteCV is only publicly visible if the student publishes it." },
  ],
};

/* ───────────────────────────── Petits composants ───────────────────────────── */

/** Données structurées : organisation, site et FAQ (résultats enrichis Google) */
const buildLandingJsonLd = (faq: Record<FaqGroup, Array<{ q: string; a: string }>>, lang: Language) => [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "PorteCV",
    url: SITE_URL,
    logo: `${SITE_URL}/icons/icon-512.png`,
    email: "contact@portecv.ga",
    telephone: "+241 077 65 76 35",
    address: { "@type": "PostalAddress", addressLocality: "Port-Gentil", addressCountry: "GA" },
    sameAs: ["https://facebook.com/portecv", "https://linkedin.com/company/portecv", "https://instagram.com/portecv"],
  },
  { "@context": "https://schema.org", "@type": "WebSite", name: "PorteCV", url: SITE_URL, inLanguage: lang === "en" ? "en" : "fr-GA" },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: Object.values(faq).flat().map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  },
];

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
  <p className="mb-3 text-sm font-medium text-[hsl(var(--l-yellow))]">{children}</p>
);

const Chip = ({ icon: Icon, children, className = "", tone = "blue" }: { icon: typeof Check; children: React.ReactNode; className?: string; tone?: "blue" | "green" | "yellow" }) => {
  const tones = { blue: "bg-blue-100 text-blue-600", green: "bg-emerald-100 text-emerald-600", yellow: "bg-amber-100 text-amber-600" };
  return (
    <div className={`l-chip absolute z-20 flex items-center gap-2 py-1.5 pl-1.5 pr-3 text-xs ${className}`}>
      <span className={`flex h-6 w-6 items-center justify-center rounded-full ${tones[tone]}`}><Icon className="h-3.5 w-3.5" /></span>
      <span className="max-w-[150px] leading-tight sm:max-w-none sm:whitespace-nowrap">{children}</span>
    </div>
  );
};

const PrimaryCta = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} className="l-keep group inline-flex items-center justify-center gap-2 h-10 rounded-md bg-[hsl(var(--l-blue))] px-4 text-sm font-semibold text-white transition hover:brightness-110">
    {children}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
  </Link>
);

const SecondaryCta = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-white/20 px-4 text-sm font-semibold text-white transition hover:bg-white/10">
    {children}
  </Link>
);

/* ───────────────────────────── Page ───────────────────────────── */

const Presentation = () => {
  const tx = useTx();
  const { language, setLanguage } = useLanguage();
  // Thème de la page : sombre par défaut (maquette d'origine), clair si l'utilisateur l'a choisi
  const { theme, setTheme } = useTheme();
  const light = theme === "light";
  const toggleTheme = () => setTheme(light ? "dark" : "light");
  const themeLabel = light ? tx("Passer en mode sombre", "Switch to dark mode") : tx("Passer en mode clair", "Switch to light mode");
  const rotating = pickLang(language, ROTATING, ROTATING_EN);
  const steps = pickLang(language, STEPS, STEPS_EN);
  const faqData = pickLang(language, FAQ, FAQ_EN);
  const jsonLd = useMemo(() => buildLandingJsonLd(faqData, language), [faqData, language]);
  const [word, setWord] = useState(0);
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [faqGroup, setFaqGroup] = useState<FaqGroup>("Étudiants");
  const [openQ, setOpenQ] = useState<number | null>(0);

  useEffect(() => {
    if (reduceMotion) return;
    const id = window.setInterval(() => setWord((w) => (w + 1) % ROTATING.length), 2600);
    return () => window.clearInterval(id);
  }, [reduceMotion]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useSeo({
    path: "/",
    description: tx(
      "PorteCV, le CV signé par l'école. Recrutez un stagiaire ou un jeune diplômé du Gabon dont le diplôme et les compétences sont confirmés par son école, avec la convention de stage prête à signer. Gratuit pour les étudiants.",
      "PorteCV, the CV signed by the school. Hire an intern or a recent graduate in Gabon whose degree and skills are confirmed by their school, with the internship agreement ready to sign. Free for students.",
    ),
    jsonLd,
  });
  useEffect(() => {
    document.title = tx("PorteCV — Le CV signé par l'école", "PorteCV — The CV signed by the school");
  }, [tx]);

  const nav = [
    { href: "#fonctionnement", label: tx("Comment ça marche", "How it works") },
    { href: "#etudiants", label: tx("Étudiants", "Students") },
    { href: "#recruteurs", label: tx("Recruteurs", "Recruiters") },
    { href: "#ecoles", label: tx("Écoles", "Schools") },
    { href: "#faq", label: "FAQ" },
    { href: "/tarifs", label: tx("Tarifs", "Pricing") },
  ];

  return (
    <MotionConfig reducedMotion="user">
    <div className={`pcv-landing min-h-screen overflow-x-clip ${light ? "l-light" : ""}`}>
      {/* ═════════ Navigation ═════════ */}
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "l-glass py-3" : "py-5"}`}>
        <div className="container mx-auto flex items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2" aria-label={tx("PorteCV, accueil", "PorteCV, home")}>
            <LogoMark className="h-10" />
            <Wordmark cvClassName="text-[hsl(var(--l-yellow))]" />
          </Link>
          <nav className="hidden items-center gap-7 lg:flex" aria-label={tx("Navigation principale", "Main navigation")}>
            {nav.map((n) => <a key={n.href} href={n.href} className="text-sm font-medium text-white/75 transition hover:text-white">{n.label}</a>)}
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <button type="button" onClick={toggleTheme} aria-label={themeLabel} title={themeLabel} className="flex h-9 w-9 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white">{light ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}</button>
            <button type="button" onClick={() => setLanguage(language === "en" ? "fr" : "en")} aria-label={tx("Switch to English", "Passer en français")} className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white"><Flag code={tx("en", "fr")} />{tx("EN", "FR")}</button>
            <Link to="/auth" className="text-sm font-semibold text-white/80 hover:text-white">{tx("Se connecter", "Log in")}</Link>
            <Link to="/student/portecv/select" className="l-invert inline-flex h-9 items-center rounded-md bg-white px-3.5 text-sm font-semibold text-[#0b1220] transition hover:bg-white/90">{tx("Créer mon PorteCV", "Create my PorteCV")}</Link>
          </div>
          <button type="button" className="-mr-2 flex h-11 w-11 items-center justify-center rounded-lg lg:hidden" onClick={() => setMenuOpen((o) => !o)} aria-label={menuOpen ? tx("Fermer le menu", "Close menu") : tx("Ouvrir le menu", "Open menu")} aria-expanded={menuOpen}>
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.nav initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="l-glass mx-4 mt-3 rounded-2xl p-4 lg:hidden">
              {nav.map((n) => <a key={n.href} href={n.href} onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-3 text-base font-medium text-white/85 hover:bg-white/5">{n.label}</a>)}
              <div className="mt-3 grid gap-2 border-t border-white/10 pt-4">
                <button type="button" onClick={toggleTheme} className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-white/80">{light ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}{themeLabel}</button>
                <button type="button" onClick={() => setLanguage(language === "en" ? "fr" : "en")} aria-label={tx("Switch to English", "Passer en français")} className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold text-white/80 hover:bg-white/5"><Flag code={tx("en", "fr")} />{tx("English", "Français")}</button>
                <Link to="/auth" className="rounded-md border border-white/20 py-2 text-center text-sm font-semibold">{tx("Se connecter", "Log in")}</Link>
                <Link to="/student/portecv/select" className="l-invert rounded-md bg-white py-2 text-center text-sm font-semibold text-[#0b1220]">{tx("Créer mon PorteCV", "Create my PorteCV")}</Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main>
        {/* ═════════ Hero ═════════ */}
        <section className="relative overflow-hidden pb-20 pt-32 lg:pb-28 lg:pt-40">
          <div className="container relative mx-auto grid grid-cols-1 items-center gap-16 px-4 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <Reveal><Eyebrow>{tx("PorteCV gratuit pour les étudiants", "PorteCV is free for students")}</Eyebrow></Reveal>
              <Reveal delay={0.05}>
                <h1 className="font-display text-[2.6rem] font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                  {tx(<>Votre CV devient<br />une page qui<br /></>, <>Your CV becomes<br />a page that<br /></>)}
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
                        {rotating[word]}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </h1>
              </Reveal>
              <Reveal delay={0.12}>
                <p className="l-muted mt-7 max-w-xl text-lg leading-relaxed">
                  {tx(
                    "Votre école confirme votre diplôme et vos compétences sur votre PorteCV. Un QR code permet à tout recruteur de le vérifier en quelques secondes. Ajoutez vos preuves, vos expériences et, si vous le souhaitez, une vidéo de présentation.",
                    "Your school confirms your degree and skills on your PorteCV. A QR code lets any recruiter check it in seconds. Add your proof, your experience and, if you like, an intro video.",
                  )}
                </p>
              </Reveal>
              <Reveal delay={0.18}>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <PrimaryCta to="/student/portecv/select">{tx("Créer mon PorteCV", "Create my PorteCV")}</PrimaryCta>
                  <SecondaryCta to="/espace-recruteur"><Briefcase className="h-4 w-4" />{tx("Je recrute", "I'm hiring")}</SecondaryCta>
                </div>
              </Reveal>
              <Reveal delay={0.24}>
                <div className="mt-10 flex items-center gap-4">
                  <div className="flex -space-x-3">
                    {[student1, student2, student3, student4].map((s, i) => (
                      <img key={i} src={s} alt="" className="h-10 w-10 rounded-full border-2 border-[hsl(var(--l-bg))] object-cover" />
                    ))}
                  </div>
                  <p className="text-sm text-white/70">{tx("Gratuit · Sans carte bancaire · Prêt en 6 étapes", "Free · No bank card · Ready in 6 steps")}</p>
                </div>
              </Reveal>
            </div>

            {/* Visuel : une étudiante + son PorteCV sur téléphone + notifications */}
            <Reveal delay={0.1} className="relative mx-auto w-full max-w-[540px]">
              <div className="relative aspect-[4/5] w-full">
                <div className="absolute inset-[6%_0_0_14%] overflow-hidden rounded-[2.5rem] bg-[#f5a524]">
                  <img src={heroStudent} alt={tx("Une étudiante sourit en découvrant sur son téléphone qu'un recruteur a consulté son PorteCV", "A student smiles as she discovers on her phone that a recruiter viewed her PorteCV")} className="h-full w-full object-cover object-top" />
                </div>
                <PhoneMockup className="absolute bottom-[-4%] left-0 z-10 h-[64%] w-[38%] min-w-[150px]">
                  <LivePorteCV device="mobile" autoScroll />
                </PhoneMockup>
                <Chip icon={Eye} className="right-1 top-[10%] sm:right-[-2%]">{tx("Un recruteur a vu votre profil", "A recruiter viewed your profile")}</Chip>
                <Chip icon={BadgeCheck} tone="green" className="right-[4%] top-[46%]">{tx("Certifié par votre école", "Certified by your school")}</Chip>
                <Chip icon={CalendarCheck} tone="yellow" className="bottom-[6%] right-1 sm:right-[-1%]">{tx("Entretien réservé · jeudi 10 h", "Interview booked · Thursday 10 am")}</Chip>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ═════════ Deux portes : étudiant ou recruteur ═════════ */}
        <section aria-label={tx("Choisir son espace", "Choose your side")} className="border-y border-white/10">
          <div className="grid lg:grid-cols-2">
            {[
              { to: "/student/portecv/select", img: studentLaptop, top: tx("Je suis", "I'm a"), word: tx("étudiant", "student"), text: tx("Créez votre PorteCV gratuit et faites-le certifier par votre école.", "Create your free PorteCV and get it certified by your school."), cta: tx("Créer mon PorteCV", "Create my PorteCV") },
              { to: "/espace-recruteur", img: recruiterLaptop, top: tx("Je suis", "I'm a"), word: tx("recruteur", "recruiter"), text: tx("Recrutez un stagiaire ou un jeune diplômé dont le diplôme et les compétences sont confirmés par son école, avec la convention de stage prête à signer.", "Hire an intern or a recent graduate whose degree and skills are confirmed by their school, with the internship agreement ready to sign."), cta: tx("Voir la CVthèque", "Browse profiles") },
            ].map((d, i) => (
              <Link key={d.to} to={d.to} className={`group relative isolate overflow-hidden px-6 py-14 sm:px-10 lg:px-14 lg:py-24 ${i === 0 ? "border-b border-white/10 lg:border-b-0 lg:border-r" : ""}`}>
                <img src={d.img} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-20 group-focus-visible:opacity-20 motion-reduce:transition-none" />
                <p className="l-muted text-lg font-medium">{d.top}</p>
                <p className="font-display text-6xl font-bold leading-[0.95] tracking-tight sm:text-7xl xl:text-8xl">{d.word}</p>
                <p className="l-muted mt-6 max-w-sm text-base leading-relaxed">{d.text}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[hsl(var(--l-yellow))]">{d.cta}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" /></span>
              </Link>
            ))}
          </div>
        </section>

        {/* ═════════ Comment ça marche ═════════ */}
        <section id="fonctionnement" className="scroll-mt-24 py-24 lg:py-32">
          <div className="container mx-auto px-4">
            <Reveal className="mx-auto max-w-3xl text-center">
              <Eyebrow>{tx("Comment ça marche", "How it works")}</Eyebrow>
              <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
                {tx("De l'inscription à l'entretien, ", "From sign-up to interview, ")}<span className="l-serif text-[hsl(var(--l-yellow))]">{tx("en quatre temps", "in four steps")}</span>
              </h2>
            </Reveal>
            <Reveal>
              <ol className="mx-auto mt-12 grid max-w-5xl gap-x-12 border-t border-white/10 sm:grid-cols-2">
                {steps.map((s) => (
                  <li key={s.n} className="flex gap-4 border-b border-white/10 py-6">
                    <s.icon className="mt-1 h-5 w-5 flex-none text-[hsl(var(--l-blue))]" aria-hidden />
                    <div>
                      <h3 className="text-lg font-semibold"><span className="l-muted mr-2 font-normal tabular-nums">{s.n}.</span>{s.title}</h3>
                      <p className="l-muted mt-1.5 text-[15px] leading-relaxed">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>

        {/* ═════════ Le produit en vrai ═════════ */}
        <section className="relative overflow-hidden bg-[hsl(var(--l-surface))] py-24 lg:py-32">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-[1fr_1.35fr]">
              <Reveal>
                <Eyebrow>{tx("À quoi ça ressemble", "What it looks like")}</Eyebrow>
                <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
                  {tx("Une page qui montre ", "A page that shows ")}<span className="l-serif text-[hsl(var(--l-yellow))]">{tx("tout votre talent", "all your talent")}</span>
                </h2>
                <p className="l-muted mt-6 text-lg leading-relaxed">
                  {tx(
                    "Voici un vrai PorteCV Medium. Faites-le défiler : présentation, vidéo, langues, domaines de compétences avec leurs scores, expériences, documents et prise de rendez-vous. Il s'affiche aussi bien sur ordinateur que sur téléphone.",
                    "Here is a real PorteCV Medium. Scroll through it: introduction, video, languages, skill areas with their scores, experience, documents and appointment booking. It looks just as good on a computer as on a phone.",
                  )}
                </p>
                <ul className="mt-8 space-y-3">
                  {[tx("Mise en page soignée, sans compétence technique", "Polished layout, no technical skills needed"), tx("Lisible sur mobile, partageable par lien ou QR code", "Readable on mobile, shareable by link or QR code"), tx("Deux modèles au choix : Medium ou Premium", "Two templates to choose from: Medium or Premium")].map((t) => (
                    <li key={t} className="flex items-start gap-3"><span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-[hsl(var(--l-green)/.2)] text-[hsl(var(--l-green))]"><Check className="h-4 w-4" /></span><span className="text-white/85">{t}</span></li>
                  ))}
                </ul>
                <div className="mt-9 flex flex-wrap gap-3">
                  <PrimaryCta to="/portecv/jean-pierre-mba">{tx("Voir l'exemple en grand", "See the full example")}</PrimaryCta>
                  <SecondaryCta to="/portecv/marie-ndong">{tx("Exemple Premium", "Premium example")}</SecondaryCta>
                </div>
              </Reveal>
              <Reveal delay={0.1} className="relative">
                <LaptopMockup>
                  <LivePorteCV device="desktop" scroll />
                </LaptopMockup>
                <PhoneMockup className="absolute -bottom-10 -right-2 hidden h-[78%] w-[27%] sm:block">
                  <LivePorteCV device="mobile" dark={false} />
                </PhoneMockup>
                <p className="mt-5 text-center text-xs text-white/50 lg:text-left">{tx("Astuce : faites défiler l'écran de l'ordinateur ↑↓", "Tip: scroll the laptop screen ↑↓")}</p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ═════════ Étudiants ═════════ */}
        <section id="etudiants" className="scroll-mt-24 py-24 lg:py-32">
          <div className="container mx-auto grid grid-cols-1 items-center gap-16 px-4 lg:grid-cols-2">
            <Reveal className="relative order-2 lg:order-1">
              <div className="relative overflow-hidden rounded-[2rem]">
                <img src={studentDesk} alt={tx("Une étudiante complète son PorteCV sur son ordinateur", "A student completes her PorteCV on her computer")} className="aspect-[4/3] w-full object-cover" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
              <div className="l-glass absolute -bottom-8 left-4 w-[280px] rounded-2xl p-4 sm:left-8">
                <div className="flex items-center justify-between text-xs text-white/70"><span>{tx("Création du PorteCV", "PorteCV creation")}</span><span>{tx("Étape 3 / 6", "Step 3 / 6")}</span></div>
                <p className="mt-1 font-semibold">{tx("Compétences", "Skills")}</p>
                <div className="mt-3 flex gap-1.5">{[1, 2, 3, 4, 5, 6].map((s) => <span key={s} className={`h-1.5 flex-1 rounded-full ${s <= 3 ? "bg-[hsl(var(--l-blue))]" : "bg-white/15"}`} />)}</div>
                <div className="mt-4 space-y-2.5">
                  {[["Excel", 85], [tx("Prospection commerciale", "Sales prospecting"), 70]].map(([n, v]) => (
                    <div key={n as string}>
                      <div className="flex justify-between text-xs"><span>{n}</span><span className="text-white/60">{v}%</span></div>
                      <div className="mt-1 h-1.5 rounded-full bg-white/10"><div className="h-full rounded-full bg-[hsl(var(--l-green))]" style={{ width: `${v}%` }} /></div>
                    </div>
                  ))}
                </div>
              </div>
              <Chip icon={Upload} tone="yellow" className="-top-5 right-4">{tx("Attestation ajoutée", "Certificate added")}</Chip>
            </Reveal>
            <Reveal className="order-1 lg:order-2">
              <Eyebrow><GraduationCap className="mr-2 inline h-4 w-4" />{tx("Pour les étudiants et jeunes diplômés", "For students and recent graduates")}</Eyebrow>
              <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{tx("Montrez ce que vous savez faire, ", "Show what you can do, ")}<span className="l-serif text-[hsl(var(--l-yellow))]">{tx("pas seulement ce que vous avez étudié", "not just what you studied")}</span></h2>
              <p className="l-muted mt-6 text-lg leading-relaxed">{tx("Un CV papier ne dit pas comment vous parlez, ce que vous avez réellement accompli ni si votre école vous recommande. Votre PorteCV, si.", "A paper CV doesn't tell how you speak, what you have really achieved, or whether your school recommends you. Your PorteCV does.")}</p>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                {[
                  { i: BadgeCheck, t: tx("Certifié par votre école", "Certified by your school"), d: tx("Votre établissement confirme votre diplôme et vos compétences.", "Your institution confirms your degree and skills.") },
                  { i: QrCode, t: tx("QR code de vérification", "Verification QR code"), d: tx("Le recruteur vérifie en un scan ce que votre école a certifié.", "The recruiter checks in one scan what your school has certified.") },
                  { i: ShieldCheck, t: tx("Compétences prouvées", "Proven skills"), d: tx("Chaque compétence a un score et ses preuves.", "Every skill has a score and its proof.") },
                  { i: Video, t: tx("Vidéo facultative", "Optional video"), d: tx("Une courte présentation, si vous le souhaitez.", "A short introduction, if you wish.") },
                ].map(({ i: I, t, d }) => (
                  <li key={t} className="l-card p-5"><I className="h-5 w-5 text-[hsl(var(--l-blue))]" /><p className="mt-3 font-semibold">{t}</p><p className="l-muted mt-1 text-sm">{d}</p></li>
                ))}
              </ul>
              <div className="mt-9"><PrimaryCta to="/student/portecv/select">{tx("Je crée mon PorteCV", "Create my PorteCV")}</PrimaryCta></div>
            </Reveal>
          </div>
        </section>

        {/* ═════════ Recruteurs ═════════ */}
        <section id="recruteurs" className="scroll-mt-24 bg-[hsl(var(--l-surface))] py-24 lg:py-32">
          <div className="container mx-auto grid grid-cols-1 items-center gap-16 px-4 lg:grid-cols-2">
            <Reveal>
              <Eyebrow><Building2 className="mr-2 inline h-4 w-4" />{tx("Pour les recruteurs", "For recruiters")}</Eyebrow>
              <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{tx("Le CV signé ", "The CV signed ")}<span className="l-serif text-[hsl(var(--l-yellow))]">{tx("par l'école", "by the school")}</span></h2>
              <p className="l-muted mt-6 text-lg leading-relaxed">{tx("Recrutez un stagiaire ou un jeune diplômé dont le diplôme et les compétences sont confirmés par son école, avec la convention de stage prête à signer.", "Hire an intern or a recent graduate whose degree and skills are confirmed by their school, with the internship agreement ready to sign.")}</p>
              <ul className="mt-8 space-y-4">
                {[
                  { i: BadgeCheck, t: tx("Badge de certification école", "School certification badge"), d: tx("Le diplôme et les compétences sont confirmés par l'établissement, à partir de preuves.", "Degree and skills are confirmed by the institution, based on proof.") },
                  { i: QrCode, t: tx("Vérification par QR code", "QR code verification"), d: tx("Un scan montre ce que l'école a certifié, et quand.", "One scan shows what the school certified, and when.") },
                  { i: Briefcase, t: tx("Annonce de stage gratuite", "Free internship listing"), d: tx("Publiez une offre en 3 étapes et suivez les candidatures dans votre espace.", "Post an offer in 3 steps and track applications in your space.") },
                  { i: Search, t: tx("CVthèque filtrable", "Filterable CV library"), d: tx("Par domaine, niveau d'études et disponibilité.", "By field, level of study and availability.") },
                  { i: MessageCircle, t: tx("Contact direct", "Direct contact"), d: tx("Rendez-vous, WhatsApp ou e-mail depuis chaque PorteCV.", "Appointments, WhatsApp or email from every PorteCV.") },
                ].map(({ i: I, t, d }) => (
                  <li key={t} className="flex gap-4"><I className="mt-0.5 h-5 w-5 flex-none text-[hsl(var(--l-blue))]" aria-hidden /><div><p className="font-semibold">{t}</p><p className="l-muted text-sm">{d}</p></div></li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <PrimaryCta to="/espace-recruteur">{tx("Découvrir l'espace recruteur", "Discover the recruiter space")}</PrimaryCta>
                <div className="flex items-center gap-2 text-sm text-white/60">
                  {tx("Paiement par", "Pay with")}
                  <MobileMoneyBadge id="airtel_money" className="h-7 w-7" />
                  {tx("ou sur facture", "or by invoice")}
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="relative">
              <div className="overflow-hidden rounded-[2rem]">
                <img src={recruitersMeeting} alt={tx("Une équipe de recrutement parcourt des PorteCV pendant une réunion", "A hiring team browses PorteCVs during a meeting")} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              </div>
              <div className="absolute -bottom-6 left-4 w-[240px] rounded-xl border border-slate-200 bg-white/95 px-3 py-2.5 text-left sm:left-6">
                <p className="text-[11px] font-medium text-slate-500">{tx("CVthèque · Commerce · Bac+3", "CV library · Sales · Bachelor's")}</p>
                <ul className="mt-2 divide-y divide-slate-100">
                  {[[student1, "Marie N.", tx("Master 2 Management", "Master's 2 Management")], [student3, "Christelle O.", tx("Licence Marketing", "Bachelor's in Marketing")], [student2, "Jean-Pierre M.", tx("Master 1 Ingénierie", "Master's 1 Engineering")]].map(([img, n, d]) => (
                    <li key={n} className="flex items-center gap-2.5 py-1.5">
                      <img src={img} alt="" className="h-7 w-7 rounded-full object-cover" loading="lazy" />
                      <div className="min-w-0 flex-1 leading-tight"><p className="text-[13px] font-medium text-slate-800">{n}</p><p className="truncate text-[11px] text-slate-500">{d}</p></div>
                      <BadgeCheck className="h-3.5 w-3.5 flex-none text-emerald-600" aria-label={tx("Certifié par l'école", "School-certified")} />
                    </li>
                  ))}
                </ul>
              </div>
              <div className="absolute -right-3 -top-8 hidden w-40 overflow-hidden rounded-2xl border-4 border-[hsl(var(--l-surface))] sm:block">
                <img src={recruiterLaptop} alt={tx("Une recruteuse consulte un PorteCV sur son ordinateur", "A recruiter views a PorteCV on her computer")} className="aspect-[3/4] w-full object-cover" loading="lazy" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* ═════════ Écoles ═════════ */}
        <section id="ecoles" className="scroll-mt-24 py-24 lg:py-32">
          <div className="container mx-auto grid grid-cols-1 items-center gap-16 px-4 lg:grid-cols-2">
            <Reveal className="relative order-2 lg:order-1">
              <div className="overflow-hidden rounded-[2rem]">
                <img src={graduate} alt={tx("Une jeune diplômée tient son diplôme, fière de son PorteCV certifié", "A young graduate holds her diploma, proud of her certified PorteCV")} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              </div>
              <div className="l-glass absolute -bottom-8 right-4 w-[290px] rounded-2xl p-4 sm:right-8">
                <p className="text-xs text-white/60">{tx("Espace école · Demande de certification", "School space · Certification request")}</p>
                <p className="mt-1 font-semibold">{tx("Négociation commerciale · 78 %", "Sales negotiation · 78%")}</p>
                <p className="mt-1 text-xs text-white/60">{tx("Preuve : attestation de stage (PDF)", "Proof: internship certificate (PDF)")}</p>
                <div className="mt-3 flex gap-2">
                  <span className="flex-1 rounded-full bg-[hsl(var(--l-green))] py-2 text-center text-xs font-semibold">{tx("Valider", "Approve")}</span>
                  <span className="flex-1 rounded-full border border-white/20 py-2 text-center text-xs font-semibold text-white/80">{tx("Demander une preuve", "Request proof")}</span>
                </div>
              </div>
              <Chip icon={BadgeCheck} tone="green" className="-top-5 left-4">{tx("Badge école ajouté au PorteCV", "School badge added to PorteCV")}</Chip>
            </Reveal>
            <Reveal className="order-1 lg:order-2">
              <Eyebrow><Users className="mr-2 inline h-4 w-4" />{tx("Pour les écoles et universités", "For schools and universities")}</Eyebrow>
              <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{tx("Certifiez vos talents, ", "Certify your talent, ")}<span className="l-serif text-[hsl(var(--l-yellow))]">{tx("valorisez votre école", "showcase your school")}</span></h2>
              <p className="l-muted mt-6 text-lg leading-relaxed">{tx("Vos étudiants gagnent en crédibilité, et votre établissement gagne en visibilité auprès des entreprises qui recrutent.", "Your students gain credibility, and your institution gains visibility with the companies that are hiring.")}</p>
              <ul className="mt-8 space-y-3">
                {[tx("Pilote gratuit pour une promotion", "Free pilot for one graduating class"), tx("Import de vos étudiants par fichier CSV", "Import your students from a CSV file"), tx("Validation des compétences en un clic, preuves à l'appui", "One-click skill validation, backed by proof"), tx("Logo de l'école sur chaque PorteCV certifié", "School logo on every certified PorteCV"), tx("Statistiques de suivi de vos étudiants", "Tracking statistics for your students")].map((t) => (
                  <li key={t} className="flex items-start gap-3"><span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-[hsl(var(--l-green)/.2)] text-[hsl(var(--l-green))]"><Check className="h-4 w-4" /></span><span className="text-white/85">{t}</span></li>
                ))}
              </ul>
              <div className="mt-9 flex flex-wrap gap-3">
                <PrimaryCta to="/devenir-partenaire">{tx("Devenir école partenaire", "Become a partner school")}</PrimaryCta>
                <SecondaryCta to="/ecoles-partenaires">{tx("Voir les écoles", "See the schools")}</SecondaryCta>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ═════════ Bento des fonctionnalités ═════════ */}
        <section className="bg-[hsl(var(--l-surface))] py-24 lg:py-32">
          <div className="container mx-auto px-4">
            <Reveal className="max-w-3xl">
              <Eyebrow>{tx("Tout sur une seule page", "Everything on one page")}</Eyebrow>
              <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{tx("Tout ce qu'un recruteur veut voir. ", "Everything a recruiter wants to see. ")}<span className="l-serif text-[hsl(var(--l-yellow))]">{tx("Rien de superflu", "Nothing superfluous")}</span></h2>
            </Reveal>
            <div className="mt-14 grid auto-rows-[minmax(190px,auto)] gap-5 md:grid-cols-6">
              <Reveal className="md:col-span-4 md:row-span-2">
                <div className="l-card relative flex h-full flex-col overflow-hidden p-8">
                  <PlayCircle className="h-5 w-5 text-[hsl(var(--l-yellow))]" />
                  <h3 className="mt-4 text-2xl font-bold">{tx("Vidéo de présentation facultative", "Optional intro video")}</h3>
                  <p className="l-muted mt-2 max-w-md">{tx("Si vous le souhaitez, une minute pour vous présenter à votre façon. Elle complète votre certification, elle ne la remplace pas.", "If you wish, one minute to introduce yourself your way. It adds to your certification, it does not replace it.")}</p>
                  <div className="l-keep relative mt-6 flex-1 overflow-hidden rounded-2xl">
                    <img src={studentLaptop} alt={tx("Un étudiant enregistre sa vidéo de présentation", "A student records his introduction video")} className="absolute inset-0 h-full w-full object-cover object-[50%_25%]" loading="lazy" />
                    <div className="absolute inset-0 bg-black/30" />
                    <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#0b1220]"><Play className="h-5 w-5" /></span>
                    <span className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white l-keep">0:58</span>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={0.05} className="md:col-span-2">
                <div className="l-card h-full p-7">
                  <Languages className="h-5 w-5 text-[hsl(var(--l-blue))]" />
                  <h3 className="mt-4 text-xl font-bold">{tx("Langues à l'écoute", "Languages you can hear")}</h3>
                  <div className="mt-4 flex gap-2">{[["fr", "FR", "C2"], ["en", "EN", "B2"], ["es", "ES", "B1"]].map(([c, l, lv], i) => <span key={c} className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-semibold ${i === 0 ? "border-rose-400 text-rose-300" : "border-white/15 text-white/70"}`}><Flag code={c} />{l} · {lv}</span>)}</div>
                  <div className="mt-4 flex items-end gap-[3px]">{[6, 12, 9, 16, 11, 18, 8, 14, 10, 17, 7, 12, 15, 9, 13].map((h, i) => <span key={i} className="w-1.5 rounded-full bg-rose-400/80" style={{ height: h * 1.6 }} />)}</div>
                </div>
              </Reveal>
              <Reveal delay={0.1} className="md:col-span-2">
                <div className="l-card h-full p-7">
                  <ListChecks className="h-5 w-5 text-[hsl(var(--l-green))]" />
                  <h3 className="mt-4 text-xl font-bold">{tx("Compétences scorées", "Scored skills")}</h3>
                  <div className="mt-4 space-y-2">{[[tx("Avancé", "Advanced"), 92], [tx("Autonome", "Independent"), 80], [tx("Opérationnel", "Working level"), 65]].map(([l, v]) => (<div key={l as string} className="flex items-center gap-3 text-xs"><span className="w-20 text-white/60">{l}</span><div className="h-1.5 flex-1 rounded-full bg-white/10"><div className="h-full rounded-full bg-[hsl(var(--l-green))]" style={{ width: `${v}%` }} /></div></div>))}</div>
                </div>
              </Reveal>
              <Reveal className="md:col-span-2">
                <div className="l-card h-full p-7">
                  <FileText className="h-5 w-5 text-[hsl(var(--l-yellow))]" />
                  <h3 className="mt-4 text-xl font-bold">{tx("Documents à télécharger", "Downloadable documents")}</h3>
                  <p className="l-muted mt-2 text-sm">{tx("CV, diplômes, relevés de notes, lettres de recommandation.", "CV, diplomas, transcripts, recommendation letters.")}</p>
                </div>
              </Reveal>
              <Reveal delay={0.05} className="md:col-span-2">
                <div className="l-card h-full p-7">
                  <CalendarCheck className="h-5 w-5 text-[hsl(var(--l-blue))]" />
                  <h3 className="mt-4 text-xl font-bold">{tx("Rendez-vous en un clic", "Appointments in one click")}</h3>
                  <p className="l-muted mt-2 text-sm">{tx("Réservation d'appel et message WhatsApp, avec notification par e-mail.", "Call booking and WhatsApp message, with email notification.")}</p>
                </div>
              </Reveal>
              <Reveal delay={0.1} className="md:col-span-2">
                <div className="l-card h-full p-7">
                  <MonitorSmartphone className="h-5 w-5 text-[hsl(var(--l-green))]" />
                  <h3 className="mt-4 text-xl font-bold">{tx("Mobile et mode sombre", "Mobile and dark mode")}</h3>
                  <p className="l-muted mt-2 text-sm">{tx("Parfait sur téléphone, avec un mode clair et un mode sombre.", "Perfect on a phone, with a light mode and a dark mode.")}</p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ═════════ Phrase forte ═════════ */}
        <section className="relative overflow-hidden py-28 lg:py-40">
          <div className="container mx-auto px-4">
            <Reveal>
              <p className="max-w-5xl font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                {tx("Fini le CV papier qu'on oublie au fond d'un tiroir. ", "No more paper CVs forgotten at the bottom of a drawer. ")}<span className="l-serif text-[hsl(var(--l-yellow))]">{tx("Votre talent devient visible, vérifiable et joignable.", "Your talent becomes visible, verifiable and reachable.")}</span>
              </p>
            </Reveal>
          </div>
        </section>

        {/* ═════════ Chiffres clés ═════════ */}
        <section className="pb-24 lg:pb-32">
          <div className="container mx-auto px-4">
            <div className="l-gabon-bar mb-10 h-1 w-24 rounded-full" />
            <dl className="grid border-t border-white/10 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["0 F", tx("pour créer et publier votre PorteCV", "to create and publish your PorteCV")],
                ["6", tx("étapes guidées, avec aperçu en direct", "guided steps, with live preview")],
                ["2", tx("modèles au choix : Medium ou Premium", "templates to choose from: Medium or Premium")],
                [tx("24 h/24", "24/7"), tx("votre PorteCV travaille pour vous", "your PorteCV works for you")],
              ].map(([n, t]) => (
                <div key={t} className="flex flex-col-reverse border-b border-white/10 py-8 sm:pr-8 lg:border-b-0">
                  <dt className="l-muted mt-2 text-sm">{t}</dt>
                  <dd className="font-display text-6xl font-bold lining-nums tabular-nums tracking-tight lg:text-7xl">{n}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ═════════ Écoles partenaires ═════════ */}
        <section aria-label={tx("Écoles partenaires", "Partner schools")} className="border-y border-white/10 bg-white py-10">
          <p className="mb-6 text-center text-sm font-medium text-slate-500">{tx("Nos écoles partenaires", "Our partner schools")}</p>
          <ul className="container mx-auto flex flex-wrap items-center justify-center gap-x-12 gap-y-8 px-4">
            {SCHOOLS.map((s) => (
              <li key={s.name}><img src={s.logo} alt={s.name} title={s.name} className="h-10 w-auto max-w-[120px] object-contain" loading="lazy" /></li>
            ))}
          </ul>
        </section>

        {/* ═════════ FAQ ═════════ */}
        <section id="faq" className="scroll-mt-24 py-24 lg:py-32">
          <div className="container mx-auto grid grid-cols-1 gap-14 px-4 lg:grid-cols-[1fr_1.6fr]">
            <Reveal>
              <Eyebrow>{tx("Questions fréquentes", "Frequently asked questions")}</Eyebrow>
              <h2 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{tx("Vous avez ", "Got ")}<span className="l-serif text-[hsl(var(--l-yellow))]">{tx("des questions ?", "questions?")}</span></h2>
              <p className="l-muted mt-5 text-lg">{tx("Les réponses aux questions qu'on nous pose le plus. Vous ne trouvez pas la vôtre ?", "Answers to the questions we get asked most. Can't find yours?")}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <SecondaryCta to="/faq">{tx("Toutes les questions", "All questions")}</SecondaryCta>
                <SecondaryCta to="/contact"><MessageCircle className="h-4 w-4" />{tx("Nous écrire", "Write to us")}</SecondaryCta>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div role="tablist" aria-label={tx("Catégories de questions", "Question categories")} className="mb-6 inline-flex rounded-md bg-[hsl(var(--l-surface))] p-1">
                {(Object.keys(FAQ) as FaqGroup[]).map((g) => (
                  <button key={g} role="tab" aria-selected={faqGroup === g} type="button" onClick={() => { setFaqGroup(g); setOpenQ(0); }}
                    className={`rounded px-3 py-1.5 text-sm font-medium transition ${faqGroup === g ? "l-invert bg-white text-[#0b1220]" : "text-white/70 hover:text-white"}`}>
                    {pickLang(language, g, FAQ_GROUP_EN[g])}
                  </button>
                ))}
              </div>
              <div className="divide-y divide-white/10 border-y border-white/10">
                {faqData[faqGroup].map((item, i) => {
                  const open = openQ === i;
                  return (
                    <div key={item.q}>
                      <button type="button" onClick={() => setOpenQ(open ? null : i)} aria-expanded={open} className="flex w-full items-center justify-between gap-6 py-4 text-left">
                        <span className="font-semibold">{item.q}</span>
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
              <div className="l-keep relative overflow-hidden rounded-[2.5rem] bg-[hsl(var(--l-blue))] px-6 py-16 sm:px-14 lg:py-20">
                <div className="relative grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.3fr_1fr]">
                  <div>
                    <h2 className="font-display text-4xl font-bold leading-tight text-white sm:text-5xl">{tx("Votre premier emploi commence par ", "Your first job starts with ")}<span className="l-serif">{tx("une première impression", "a first impression")}</span></h2>
                    <p className="mt-5 max-w-xl text-lg text-white/85">{tx("Créez votre PorteCV gratuitement aujourd'hui et partagez-le dès ce soir.", "Create your PorteCV for free today and share it tonight.")}</p>
                    <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                      <Link to="/student/portecv/select" className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-white px-4 text-sm font-semibold text-[#0b1220] transition hover:bg-white/90">{tx("Créer mon PorteCV", "Create my PorteCV")} <ArrowRight className="h-4 w-4" /></Link>
                      <Link to="/espace-recruteur" className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-white/40 px-4 text-sm font-semibold text-white transition hover:bg-white/10">{tx("Je suis recruteur", "I'm a recruiter")}</Link>
                    </div>
                  </div>
                  <div className="relative mx-auto w-full max-w-sm">
                    <div className="overflow-hidden rounded-[2rem] border-4 border-white/20">
                      <img src={studentLaptop} alt={tx("Un étudiant partage son PorteCV depuis son ordinateur portable", "A student shares his PorteCV from his laptop")} className="aspect-[4/5] w-full object-cover" loading="lazy" />
                    </div>
                    <div className="l-chip absolute -left-6 bottom-8 flex items-center gap-3 rounded-2xl p-3 pr-5">
                      <span className="flex h-10 w-10 items-center justify-center l-keep rounded-xl bg-slate-900 text-white"><QrCode className="h-6 w-6" /></span>
                      <div><p className="text-sm font-bold">{tx("PorteCV partagé", "PorteCV shared")}</p><p className="text-xs font-medium text-slate-500">portecv.ga/portecv/…</p></div>
                    </div>
                    <div className="l-chip absolute -right-4 top-6 flex items-center gap-2 rounded-full py-2 pl-2 pr-4 text-sm">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-100 text-rose-500"><Bell className="h-4 w-4" /></span>{tx("Nouveau message", "New message")}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
            <p aria-hidden className="mt-20 select-none font-display text-[13vw] font-bold leading-[0.85] tracking-tighter text-white/10 lg:text-[10rem]">
              {tx("Montrez-le", "Show it")}
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
    </MotionConfig>
  );
};

export default Presentation;
