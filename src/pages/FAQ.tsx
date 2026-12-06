import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

type QA = { q: string; a: string };
type Section = { title: string; items: QA[] };

const content: Record<"fr" | "en", { title: string; subtitle: string; cta: string; ctaBtn: string; sections: Section[] }> = {
  fr: {
    title: "Questions fréquentes",
    subtitle: "Tout ce qu'il faut savoir sur PorteCV, pour les étudiants, les recruteurs et les écoles.",
    cta: "Vous ne trouvez pas votre réponse ?",
    ctaBtn: "Nous contacter",
    sections: [
      { title: "Étudiants", items: [
        { q: "PorteCV est-il gratuit pour les étudiants ?", a: "Oui. La création, la publication et le partage de votre PorteCV sont entièrement gratuits." },
        { q: "Quelle différence entre Premium et Medium ?", a: "Premium propose un rendu dynamique avec animations, vidéo et sections riches. Medium offre un style classique, sobre et rapide à remplir. Vous choisissez sur la page de sélection." },
        { q: "Comment faire certifier mes compétences ?", a: "Ajoutez des preuves (PDF, images) à vos compétences. Votre école les vérifie puis appose son badge de certification." },
        { q: "Puis-je modifier mon PorteCV après publication ?", a: "Oui, à tout moment depuis votre tableau de bord, via le bouton Modifier." },
      ]},
      { title: "Recruteurs", items: [
        { q: "Comment publier une offre ?", a: "Depuis votre espace recruteur, cliquez sur Publier une offre et suivez l'assistant en 3 étapes." },
        { q: "Comment payer ?", a: "Par Airtel Money (Moov Money bientôt). Vous envoyez le montant au numéro indiqué, saisissez l'identifiant de transaction reçu par SMS, et la commande est validée sous 24 h ouvrées." },
        { q: "Les profils sont-ils vérifiés ?", a: "Les profils certifiés ont été validés par l'établissement de l'étudiant à partir de preuves concrètes." },
      ]},
      { title: "Écoles", items: [
        { q: "Comment rejoindre PorteCV en tant qu'école ?", a: "Contactez-nous via la page Devenir partenaire. Un forfait annuel donne accès au tableau de bord école." },
        { q: "Puis-je importer mes étudiants ?", a: "Oui, par import d'un fichier CSV depuis la rubrique Étudiants de votre espace école." },
      ]},
      { title: "Compte & sécurité", items: [
        { q: "Mes données sont-elles protégées ?", a: "Chaque utilisateur ne voit que les données auxquelles il a droit. Votre PorteCV n'est visible publiquement que si vous le publiez." },
        { q: "J'ai oublié mon mot de passe", a: "Cliquez sur Mot de passe oublié sur la page de connexion pour recevoir un lien de réinitialisation." },
      ]},
    ],
  },
  en: {
    title: "Frequently asked questions",
    subtitle: "Everything you need to know about PorteCV for students, recruiters and schools.",
    cta: "Can't find your answer?",
    ctaBtn: "Contact us",
    sections: [
      { title: "Students", items: [
        { q: "Is PorteCV free for students?", a: "Yes. Creating, publishing and sharing your PorteCV is completely free." },
        { q: "What is the difference between Premium and Medium?", a: "Premium offers a dynamic layout with animations, video and rich sections. Medium is a classic, clean style that is quick to fill. You choose on the selection page." },
        { q: "How do I get my skills certified?", a: "Add proofs (PDF, images) to your skills. Your school reviews them and adds its certification badge." },
        { q: "Can I edit my PorteCV after publishing?", a: "Yes, anytime from your dashboard using the Edit button." },
      ]},
      { title: "Recruiters", items: [
        { q: "How do I post a job?", a: "From your recruiter space, click Post a job and follow the 3-step wizard." },
        { q: "How do I pay?", a: "By Airtel Money (Moov Money coming soon). You send the amount to the number shown, enter the transaction ID you receive by SMS, and the order is validated within 1 business day." },
        { q: "Are profiles verified?", a: "Certified profiles have been validated by the student's school based on tangible proofs." },
      ]},
      { title: "Schools", items: [
        { q: "How can my school join PorteCV?", a: "Contact us through the Become a partner page. An annual package gives access to the school dashboard." },
        { q: "Can I import my students?", a: "Yes, by uploading a CSV file from the Students section of your school space." },
      ]},
      { title: "Account & security", items: [
        { q: "Is my data protected?", a: "Each user only sees the data they are allowed to. Your PorteCV is public only if you publish it." },
        { q: "I forgot my password", a: "Click Forgot password on the sign-in page to receive a reset link." },
      ]},
    ],
  },
};

const FAQ = () => {
  const { language } = useLanguage();
  const c = content[language] ?? content.fr;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-16 max-w-3xl">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">{c.title}</h1>
        <p className="text-muted-foreground mb-10">{c.subtitle}</p>
        {c.sections.map((s) => (
          <section key={s.title} className="mb-8">
            <h2 className="text-lg font-semibold text-primary mb-2">{s.title}</h2>
            <Accordion type="single" collapsible className="rounded-xl border border-border bg-card px-4">
              {s.items.map((it, i) => (
                <AccordionItem key={i} value={`${s.title}-${i}`}>
                  <AccordionTrigger className="text-left">{it.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{it.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        ))}
        <div className="mt-12 rounded-xl border border-border bg-card p-6 text-center">
          <p className="font-medium text-foreground mb-4">{c.cta}</p>
          <Button asChild><Link to="/contact">{c.ctaBtn}</Link></Button>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default FAQ;
