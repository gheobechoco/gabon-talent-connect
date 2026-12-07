/**
 * /fonctionnalites : tour complet des outils de PorteCV.
 * /solutions/:segment : comment PorteCV s'adapte à chaque public (étudiants, recruteurs, écoles).
 */
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowRight, BadgeCheck, BarChart3, Bell, Briefcase, CalendarCheck, Check, FileText, Filter, GraduationCap, Languages, ListChecks, ListOrdered, MonitorSmartphone, PlayCircle, QrCode, Search, ShieldCheck, Star, Upload, Users, type LucideIcon } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Language, pickLang, useLanguage, useTx } from "@/contexts/LanguageContext";
import studentDesk from "@/assets/landing/etudiante-bureau.jpg";
import recruitersMeeting from "@/assets/landing/recruteurs-reunion.jpg";
import graduate from "@/assets/landing/diplomee.jpg";

interface Feature { icon: LucideIcon; title: string; text: string; for: Array<"etudiants" | "recruteurs" | "ecoles"> }

const FEATURE_GROUPS: Array<{ id: string; title: string; intro: string; items: Feature[] }> = [
  {
    id: "portecv",
    title: "Le PorteCV",
    intro: "Une page web qui remplace le CV papier et montre le talent réel du candidat.",
    items: [
      { icon: ListOrdered, title: "Assistant en 6 étapes", text: "Identité, vidéo et langues, compétences, expériences, documents, contact. Aperçu identique au rendu publié.", for: ["etudiants"] },
      { icon: PlayCircle, title: "Vidéo de présentation", text: "YouTube ou fichier vidéo, lu directement sur la page.", for: ["etudiants", "recruteurs"] },
      { icon: Languages, title: "Langues à l'oral", text: "Un extrait audio et sa transcription pour chaque langue parlée.", for: ["etudiants", "recruteurs"] },
      { icon: ListChecks, title: "Compétences scorées", text: "Regroupées par domaine, avec un niveau (Débutant à Certifié) et leurs preuves.", for: ["etudiants", "recruteurs"] },
      { icon: FileText, title: "Documents", text: "CV, diplômes, relevés et recommandations à télécharger.", for: ["etudiants", "recruteurs"] },
      { icon: MonitorSmartphone, title: "Deux modèles, mobile et sombre", text: "Medium ou Premium, parfaits sur téléphone, en mode clair ou sombre.", for: ["etudiants"] },
      { icon: QrCode, title: "Lien unique et QR code", text: "À partager partout : CV papier, LinkedIn, WhatsApp, signature e-mail.", for: ["etudiants"] },
    ],
  },
  {
    id: "certification",
    title: "Certification",
    intro: "La confiance entre écoles, étudiants et recruteurs.",
    items: [
      { icon: Upload, title: "Dépôt de preuves", text: "Attestations, projets, PDF ou images rattachés à chaque compétence.", for: ["etudiants"] },
      { icon: ShieldCheck, title: "Validation par l'école", text: "L'établissement valide ou demande un complément, en un clic.", for: ["ecoles"] },
      { icon: BadgeCheck, title: "Badge école", text: "Le logo de l'école apparaît sur le PorteCV certifié.", for: ["etudiants", "recruteurs", "ecoles"] },
    ],
  },
  {
    id: "recrutement",
    title: "Recrutement",
    intro: "Trouver, évaluer et rencontrer les bons profils.",
    items: [
      { icon: Search, title: "CVthèque", text: "Recherche par domaine, niveau d'études et disponibilité.", for: ["recruteurs"] },
      { icon: Star, title: "Top 25 et favoris", text: "Les PorteCV publiés les plus complets, et vos candidats suivis.", for: ["recruteurs"] },
      { icon: Briefcase, title: "Offres d'emploi", text: "Publication en 3 étapes : stage, alternance, CDD ou CDI.", for: ["recruteurs"] },
      { icon: Filter, title: "Suivi des candidatures", text: "Toutes les candidatures reçues, triées et filtrables.", for: ["recruteurs"] },
      { icon: CalendarCheck, title: "Rendez-vous", text: "Réservation d'appel et calendrier intégré.", for: ["recruteurs", "etudiants"] },
    ],
  },
  {
    id: "pilotage",
    title: "Pilotage",
    intro: "Des outils pour suivre l'activité au quotidien.",
    items: [
      { icon: Users, title: "Import CSV des étudiants", text: "Ajoutez une promotion entière en une fois.", for: ["ecoles"] },
      { icon: BarChart3, title: "Statistiques", text: "Taux de PorteCV créés, certifiés et consultés.", for: ["ecoles", "recruteurs"] },
      { icon: Bell, title: "Notifications", text: "Candidatures, demandes de certification et rendez-vous en temps réel.", for: ["etudiants", "recruteurs", "ecoles"] },
      { icon: Users, title: "Équipe", text: "Invitez vos collègues et donnez-leur le bon niveau d'accès.", for: ["recruteurs", "ecoles"] },
    ],
  },
];

const FEATURE_GROUPS_EN: Array<{ title: string; intro: string; items: Array<[string, string]> }> = [
  {
    title: "The PorteCV",
    intro: "A web page that replaces the paper CV and shows a candidate's real talent.",
    items: [
      ["6-step wizard", "Identity, video and languages, skills, experience, documents, contact. The preview matches the published result."],
      ["Intro video", "YouTube or a video file, played right on the page."],
      ["Spoken languages", "An audio clip and its transcript for each language spoken."],
      ["Scored skills", "Grouped by field, with a level (Beginner to Certified) and their proof."],
      ["Documents", "CVs, diplomas, transcripts and recommendations available to download."],
      ["Two templates, mobile and dark", "Medium or Premium, perfect on a phone, in light or dark mode."],
      ["Unique link and QR code", "To share everywhere: paper CV, LinkedIn, WhatsApp, email signature."],
    ],
  },
  {
    title: "Certification",
    intro: "Trust between schools, students and recruiters.",
    items: [
      ["Proof upload", "Certificates, projects, PDFs or images attached to each skill."],
      ["School validation", "The institution validates or asks for more, in one click."],
      ["School badge", "The school's logo appears on the certified PorteCV."],
    ],
  },
  {
    title: "Recruitment",
    intro: "Find, assess and meet the right profiles.",
    items: [
      ["CV library", "Search by field, level of study and availability."],
      ["Top 25 and favorites", "A selection of the best profiles and the candidates you follow."],
      ["Job listings", "Post in 3 steps: internship, work-study, fixed-term or permanent contract."],
      ["Application tracking", "All applications received, sorted and filterable."],
      ["Appointments", "Call booking and built-in calendar."],
    ],
  },
  {
    title: "Management",
    intro: "Tools to follow activity day to day.",
    items: [
      ["Student CSV import", "Add an entire class at once."],
      ["Statistics", "Rate of PorteCVs created, certified and viewed."],
      ["Notifications", "Applications, certification requests and appointments in real time."],
      ["Team", "Invite your colleagues and give them the right level of access."],
    ],
  },
];

const getFeatureGroups = (lang: Language) =>
  lang !== "en"
    ? FEATURE_GROUPS
    : FEATURE_GROUPS.map((g, gi) => ({
        ...g,
        title: FEATURE_GROUPS_EN[gi].title,
        intro: FEATURE_GROUPS_EN[gi].intro,
        items: g.items.map((f, i) => ({ ...f, title: FEATURE_GROUPS_EN[gi].items[i][0], text: FEATURE_GROUPS_EN[gi].items[i][1] })),
      }));

const SEGMENT_LABEL: Record<"etudiants" | "recruteurs" | "ecoles", string> = { etudiants: "Étudiants", recruteurs: "Recruteurs", ecoles: "Écoles" };
const SEGMENT_LABEL_EN: Record<"etudiants" | "recruteurs" | "ecoles", string> = { etudiants: "Students", recruteurs: "Recruiters", ecoles: "Schools" };

export const Fonctionnalites = () => {
  const tx = useTx();
  const { language } = useLanguage();
  const groups = getFeatureGroups(language);
  const segLabel = pickLang(language, SEGMENT_LABEL, SEGMENT_LABEL_EN);
  return (
  <PageShell
    docTitle={tx("Fonctionnalités", "Features")}
    eyebrow={tx("Fonctionnalités", "Features")}
    title={tx(<>Tout ce que fait <span className="text-primary">PorteCV</span></>, <>Everything <span className="text-primary">PorteCV</span> does</>)}
    subtitle={tx("Du CV vivant à la certification par l'école, jusqu'au recrutement : voici chaque outil de la plateforme.", "From the living CV to school certification and recruitment: here is every tool on the platform.")}
    actions={
      <>
        <Button asChild><Link to="/student/portecv/select">{tx("Créer mon PorteCV", "Create my PorteCV")}<ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
        <Button asChild variant="outline"><Link to="/tarifs">{tx("Voir les tarifs", "See pricing")}</Link></Button>
      </>
    }
  >
    <nav aria-label={tx("Sections", "Sections")} className="mb-12 flex flex-wrap gap-2">
      {groups.map((g) => (
        <a key={g.id} href={`#${g.id}`} className="rounded-full border px-4 py-2 text-sm font-medium hover:bg-muted">{g.title}</a>
      ))}
    </nav>
    <div className="space-y-16">
      {groups.map((g) => (
        <section key={g.id} id={g.id} className="scroll-mt-24">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">{g.title}</h2>
          <p className="mt-2 text-muted-foreground">{g.intro}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((f) => (
              <article key={f.title} className="rounded-2xl border bg-card p-6">
                <f.icon className="h-6 w-6 text-primary" />
                <h3 className="mt-4 font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {f.for.map((s) => (
                    <Link key={s} to={`/solutions/${s}`} className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground">{segLabel[s]}</Link>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
    <SolutionsStrip />
  </PageShell>
  );
};

/* ─────────────── Solutions par public ─────────────── */

const SOLUTIONS = {
  etudiants: {
    eyebrow: "Pour les étudiants et jeunes diplômés",
    title: "Décrochez votre stage ou votre premier emploi",
    subtitle: "Montrez ce que vous savez faire, prouvé et certifié par votre école, sur une seule page facile à partager.",
    image: studentDesk,
    imageAlt: "Une étudiante complète son PorteCV sur son ordinateur",
    icon: GraduationCap,
    problems: ["Votre CV ressemble à tous les autres", "Les recruteurs ne voient ni votre aisance à l'oral ni vos réalisations", "Vous ne savez pas comment prouver vos compétences"],
    steps: ["Créez votre PorteCV avec l'assistant", "Ajoutez vos preuves et demandez la certification", "Partagez votre lien et votre QR code", "Recevez des demandes de rendez-vous"],
    cta: { label: "Créer mon PorteCV gratuitement", to: "/student/portecv/select" },
    pricing: "Gratuit",
  },
  recruteurs: {
    eyebrow: "Pour les recruteurs et entreprises",
    title: "Recrutez des jeunes talents vérifiés, plus vite",
    subtitle: "Écoutez un candidat, consultez ses preuves et réservez un appel, sans trier des piles de CV identiques.",
    image: recruitersMeeting,
    imageAlt: "Une équipe de recrutement parcourt des PorteCV en réunion",
    icon: Briefcase,
    problems: ["Des CV impossibles à départager", "Des compétences déclarées mais jamais prouvées", "Un temps fou passé à organiser les premiers échanges"],
    steps: ["Cherchez dans la CVthèque ou publiez une offre", "Filtrez par domaine, niveau et disponibilité", "Vérifiez les badges de certification école", "Contactez ou réservez un appel en un clic"],
    cta: { label: "Découvrir l'espace recruteur", to: "/espace-recruteur" },
    pricing: "Annonce de stage gratuite, Premium à 25 000 FCFA HT, packs de profils certifiés dès 20 000 FCFA HT",
  },
  ecoles: {
    eyebrow: "Pour les écoles et universités",
    title: "Certifiez vos étudiants, renforcez votre réputation",
    subtitle: "Accompagnez l'insertion professionnelle de vos étudiants et rendez votre établissement visible auprès des entreprises.",
    image: graduate,
    imageAlt: "Une jeune diplômée tient fièrement son diplôme",
    icon: Users,
    problems: ["Difficile de suivre l'insertion de vos diplômés", "Les entreprises connaissent mal vos formations", "La valeur de vos diplômes n'est pas visible en ligne"],
    steps: ["Importez vos étudiants par fichier CSV", "Validez leurs compétences, preuves à l'appui", "Votre logo apparaît sur chaque PorteCV certifié", "Suivez les statistiques de votre établissement"],
    cta: { label: "Devenir école partenaire", to: "/devenir-partenaire" },
    pricing: "Pilote gratuit pour une promotion, puis dès 150 000 FCFA HT par an",
  },
} as const;

const SOLUTIONS_EN: Record<keyof typeof SOLUTIONS, { eyebrow: string; title: string; subtitle: string; imageAlt: string; problems: string[]; steps: string[]; cta: string; pricing: string }> = {
  etudiants: {
    eyebrow: "For students and recent graduates",
    title: "Land your internship or your first job",
    subtitle: "Show what you can do, proven and certified by your school, on a single page that's easy to share.",
    imageAlt: "A student completes her PorteCV on her computer",
    problems: ["Your CV looks like everyone else's", "Recruiters can't see how well you speak or what you've achieved", "You don't know how to prove your skills"],
    steps: ["Create your PorteCV with the wizard", "Add your proof and request certification", "Share your link and QR code", "Receive appointment requests"],
    cta: "Create my PorteCV for free",
    pricing: "Free",
  },
  recruteurs: {
    eyebrow: "For recruiters and companies",
    title: "Hire verified young talent, faster",
    subtitle: "Listen to a candidate, review their proof and book a call, without sorting through piles of identical CVs.",
    imageAlt: "A recruitment team browses PorteCVs in a meeting",
    problems: ["CVs that are impossible to tell apart", "Skills that are claimed but never proven", "A huge amount of time spent organizing first conversations"],
    steps: ["Search the CV library or post a job listing", "Filter by field, level and availability", "Check the school certification badges", "Contact or book a call in one click"],
    cta: "Discover the recruiter space",
    pricing: "Free internship listing, Premium at 25,000 FCFA excl. tax, certified profile packs from 20,000 FCFA excl. tax",
  },
  ecoles: {
    eyebrow: "For schools and universities",
    title: "Certify your students, strengthen your reputation",
    subtitle: "Support your students' professional integration and make your institution visible to companies.",
    imageAlt: "A young graduate proudly holds her diploma",
    problems: ["Hard to track your graduates' career outcomes", "Companies know little about your programs", "The value of your degrees isn't visible online"],
    steps: ["Import your students via CSV file", "Validate their skills, backed by proof", "Your logo appears on every certified PorteCV", "Track your institution's statistics"],
    cta: "Become a partner school",
    pricing: "Free pilot for one graduating class, then from 150,000 FCFA excl. tax per year",
  },
};

type Segment = keyof typeof SOLUTIONS;

const useSolution = (s: Segment) => {
  const { language } = useLanguage();
  const base = SOLUTIONS[s];
  if (language !== "en") return base;
  const en = SOLUTIONS_EN[s];
  return { ...base, ...en, problems: en.problems, steps: en.steps, cta: { ...base.cta, label: en.cta } };
};

const SolutionCard = ({ s }: { s: Segment }) => {
  const tx = useTx();
  const { language } = useLanguage();
  const S = useSolution(s);
  return (
    <Link to={`/solutions/${s}`} className="group overflow-hidden rounded-2xl border bg-card transition hover:shadow-lg">
      <img src={S.image} alt="" className="aspect-[16/9] w-full object-cover" loading="lazy" />
      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">{pickLang(language, SEGMENT_LABEL, SEGMENT_LABEL_EN)[s]}</p>
        <p className="mt-1 font-semibold">{S.title}</p>
        <span className="mt-3 inline-flex items-center text-sm font-medium text-primary">{tx("En savoir plus", "Learn more")}<ArrowRight className="ml-1 h-4 w-4 transition group-hover:translate-x-1" /></span>
      </div>
    </Link>
  );
};

const SolutionsStrip = ({ exclude }: { exclude?: Segment }) => {
  const tx = useTx();
  return (
  <section className="mt-20">
    <h2 className="font-display text-2xl font-bold">{tx("Solutions par profil", "Solutions by profile")}</h2>
    <div className="mt-6 grid gap-4 md:grid-cols-3">
      {(Object.keys(SOLUTIONS) as Segment[]).filter((s) => s !== exclude).map((s) => <SolutionCard key={s} s={s} />)}
    </div>
  </section>
  );
};

export const Solution = () => {
  const { segment } = useParams();
  if (!segment || !(segment in SOLUTIONS)) return <Navigate to="/fonctionnalites" replace />;
  return <SolutionPage seg={segment as Segment} />;
};

const SolutionPage = ({ seg }: { seg: Segment }) => {
  const tx = useTx();
  const { language } = useLanguage();
  const S = useSolution(seg);
  const features = getFeatureGroups(language).flatMap((g) => g.items).filter((f) => f.for.includes(seg));

  return (
    <PageShell docTitle={tx(`Solution ${SEGMENT_LABEL[seg]}`, `${SEGMENT_LABEL_EN[seg]} solution`)} eyebrow={S.eyebrow} title={S.title} subtitle={S.subtitle}
      actions={<><Button asChild><Link to={S.cta.to}>{S.cta.label}<ArrowRight className="ml-2 h-4 w-4" /></Link></Button><Button asChild variant="outline"><Link to={`/tarifs?pour=${seg}`}>{tx("Tarifs", "Pricing")}</Link></Button></>}
    >
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <img src={S.image} alt={S.imageAlt} className="aspect-[4/3] w-full rounded-3xl object-cover" />
        <div>
          <h2 className="font-display text-2xl font-bold">{tx("Le problème", "The problem")}</h2>
          <ul className="mt-4 space-y-3">
            {S.problems.map((p) => <li key={p} className="flex gap-3 text-muted-foreground"><span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-destructive" />{p}</li>)}
          </ul>
          <h2 className="mt-10 font-display text-2xl font-bold">{tx("Comment PorteCV vous aide", "How PorteCV helps")}</h2>
          <ol className="mt-4 space-y-3">
            {S.steps.map((s, i) => (
              <li key={s} className="flex items-start gap-3">
                <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-8 rounded-xl border bg-muted/40 p-4 text-sm"><span className="font-semibold">{tx("Tarif :", "Pricing:")}</span> {S.pricing}</p>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="font-display text-2xl font-bold">{tx("Les outils inclus", "Included tools")}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="flex gap-4 rounded-2xl border bg-card p-5">
              <f.icon className="h-6 w-6 flex-none text-primary" />
              <div><p className="font-semibold">{f.title}</p><p className="mt-1 text-sm text-muted-foreground">{f.text}</p></div>
            </div>
          ))}
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><Check className="h-4 w-4 text-primary" />{tx("Besoin d'aide pour démarrer ?", "Need help getting started?")} <Link to="/aide" className="font-medium text-primary hover:underline">{tx("Consultez le centre d'aide", "Visit the help center")}</Link></p>
      </section>

      <SolutionsStrip exclude={seg} />
    </PageShell>
  );
};
