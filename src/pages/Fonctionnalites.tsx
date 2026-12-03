/**
 * /fonctionnalites : tour complet des outils de PorteCV.
 * /solutions/:segment : comment PorteCV s'adapte à chaque public (étudiants, recruteurs, écoles).
 */
import { Link, Navigate, useParams } from "react-router-dom";
import {
  ArrowRight, BadgeCheck, BarChart3, Bell, Briefcase, CalendarCheck, Check, FileText, Filter, GraduationCap,
  Languages, LucideIcon, MonitorSmartphone, PlayCircle, QrCode, Search, ShieldCheck, Sparkles, Star, Upload, Users, Wand2,
} from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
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
      { icon: Wand2, title: "Assistant en 6 étapes", text: "Identité, vidéo et langues, compétences, expériences, documents, contact. Aperçu identique au rendu publié.", for: ["etudiants"] },
      { icon: PlayCircle, title: "Vidéo de présentation", text: "YouTube ou fichier vidéo, lu directement sur la page.", for: ["etudiants", "recruteurs"] },
      { icon: Languages, title: "Langues à l'oral", text: "Un extrait audio et sa transcription pour chaque langue parlée.", for: ["etudiants", "recruteurs"] },
      { icon: Sparkles, title: "Compétences scorées", text: "Regroupées par domaine, avec un niveau (Débutant à Certifié) et leurs preuves.", for: ["etudiants", "recruteurs"] },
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
      { icon: Star, title: "Top 25 et favoris", text: "Une sélection des meilleurs profils et vos candidats suivis.", for: ["recruteurs"] },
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

const SEGMENT_LABEL = { etudiants: "Étudiants", recruteurs: "Recruteurs", ecoles: "Écoles" } as const;

export const Fonctionnalites = () => (
  <PageShell
    docTitle="Fonctionnalités"
    eyebrow="Fonctionnalités"
    title={<>Tout ce que fait <span className="text-primary">PorteCV</span></>}
    subtitle="Du CV vivant à la certification par l'école, jusqu'au recrutement : voici chaque outil de la plateforme."
    actions={
      <>
        <Button asChild><Link to="/student/portecv/select">Créer mon PorteCV<ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
        <Button asChild variant="outline"><Link to="/tarifs">Voir les tarifs</Link></Button>
      </>
    }
  >
    <nav aria-label="Sections" className="mb-12 flex flex-wrap gap-2">
      {FEATURE_GROUPS.map((g) => (
        <a key={g.id} href={`#${g.id}`} className="rounded-full border px-4 py-2 text-sm font-medium hover:bg-muted">{g.title}</a>
      ))}
    </nav>
    <div className="space-y-16">
      {FEATURE_GROUPS.map((g) => (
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
                    <Link key={s} to={`/solutions/${s}`} className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground">{SEGMENT_LABEL[s]}</Link>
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
    pricing: "Annonce Basic gratuite, Premium à partir de 50 000 FCFA",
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
    pricing: "Forfait annuel sur devis",
  },
} as const;

type Segment = keyof typeof SOLUTIONS;

const SolutionsStrip = ({ exclude }: { exclude?: Segment }) => (
  <section className="mt-20">
    <h2 className="font-display text-2xl font-bold">Solutions par profil</h2>
    <div className="mt-6 grid gap-4 md:grid-cols-3">
      {(Object.keys(SOLUTIONS) as Segment[]).filter((s) => s !== exclude).map((s) => {
        const S = SOLUTIONS[s];
        return (
          <Link key={s} to={`/solutions/${s}`} className="group overflow-hidden rounded-2xl border bg-card transition hover:shadow-lg">
            <img src={S.image} alt="" className="aspect-[16/9] w-full object-cover" loading="lazy" />
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">{SEGMENT_LABEL[s]}</p>
              <p className="mt-1 font-semibold">{S.title}</p>
              <span className="mt-3 inline-flex items-center text-sm font-medium text-primary">En savoir plus<ArrowRight className="ml-1 h-4 w-4 transition group-hover:translate-x-1" /></span>
            </div>
          </Link>
        );
      })}
    </div>
  </section>
);

export const Solution = () => {
  const { segment } = useParams();
  if (!segment || !(segment in SOLUTIONS)) return <Navigate to="/fonctionnalites" replace />;
  const seg = segment as Segment;
  const S = SOLUTIONS[seg];
  const features = FEATURE_GROUPS.flatMap((g) => g.items).filter((f) => f.for.includes(seg));

  return (
    <PageShell docTitle={`Solution ${SEGMENT_LABEL[seg]}`} eyebrow={S.eyebrow} title={S.title} subtitle={S.subtitle}
      actions={<><Button asChild><Link to={S.cta.to}>{S.cta.label}<ArrowRight className="ml-2 h-4 w-4" /></Link></Button><Button asChild variant="outline"><Link to={`/tarifs?pour=${seg}`}>Tarifs</Link></Button></>}
    >
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <img src={S.image} alt={S.imageAlt} className="aspect-[4/3] w-full rounded-3xl object-cover" />
        <div>
          <h2 className="font-display text-2xl font-bold">Le problème</h2>
          <ul className="mt-4 space-y-3">
            {S.problems.map((p) => <li key={p} className="flex gap-3 text-muted-foreground"><span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-destructive" />{p}</li>)}
          </ul>
          <h2 className="mt-10 font-display text-2xl font-bold">Comment PorteCV vous aide</h2>
          <ol className="mt-4 space-y-3">
            {S.steps.map((s, i) => (
              <li key={s} className="flex items-start gap-3">
                <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-8 rounded-xl border bg-muted/40 p-4 text-sm"><span className="font-semibold">Tarif :</span> {S.pricing}</p>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="font-display text-2xl font-bold">Les outils inclus</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="flex gap-4 rounded-2xl border bg-card p-5">
              <f.icon className="h-6 w-6 flex-none text-primary" />
              <div><p className="font-semibold">{f.title}</p><p className="mt-1 text-sm text-muted-foreground">{f.text}</p></div>
            </div>
          ))}
        </div>
        <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><Check className="h-4 w-4 text-primary" />Besoin d'aide pour démarrer ? <Link to="/aide" className="font-medium text-primary hover:underline">Consultez le centre d'aide</Link></p>
      </section>

      <SolutionsStrip exclude={seg} />
    </PageShell>
  );
};
