import { useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { useTx } from "@/contexts/LanguageContext";
import {
  Layers, Palette, Film, CheckCircle2, ArrowRight,
  FileText, Globe, Briefcase, Award, Calendar, Users
} from "lucide-react";
import previewPremium from "@/assets/preview-premium.jpg";
import previewMedium from "@/assets/preview-medium.jpg";

const features = {
  premium: [
    { icon: Film, text: "Animations particules en arrière-plan" },
    { icon: Globe, text: "Nom en XXL avec compteurs animés" },
    { icon: Award, text: "Badge école certifié dynamique" },
    { icon: FileText, text: "Carrousel documents horizontal premium" },
    { icon: Calendar, text: "Section Contact CTA glassmorphism" },
    { icon: Users, text: "Témoignages enrichis avec photos" },
  ],
  medium: [
    { icon: Palette, text: "Design épuré bleu professionnel" },
    { icon: Globe, text: "Photo ronde avec badge école" },
    { icon: Briefcase, text: "Timeline d'expériences alternée" },
    { icon: FileText, text: "Documents en carrousel avec icônes" },
    { icon: Award, text: "Domaines de compétences avec scoring" },
    { icon: Calendar, text: "Section Contact avec Calendly" },
  ],
};

const PorteCVSelect = () => {
  const navigate = useNavigate();
  const tx = useTx();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8 md:py-12">
        <div className="mb-8 max-w-2xl md:mb-10">
          <h1 className="mb-2 font-sans text-2xl font-semibold text-foreground md:text-3xl">
            {tx("Quel PorteCV souhaitez-vous créer ?", "Which PorteCV do you want to create?")}
          </h1>
          <p className="text-muted-foreground">
            {tx(
              "Deux mises en page, le même contenu. Vous pourrez tout modifier ensuite.",
              "Two layouts, the same content. You can edit everything later."
            )}
          </p>
        </div>

        <div className="grid max-w-5xl gap-6 md:grid-cols-2">
          {/* Premium Card */}
          <div className="overflow-hidden rounded-lg border bg-card">
            <div className="h-48 overflow-hidden border-b md:h-56">
              <img src={previewPremium} alt={tx("Aperçu PorteCV Premium", "Premium PorteCV preview")} className="h-full w-full object-cover" />
            </div>
            <div className="space-y-5 p-5">
              <div>
                <h2 className="flex items-center gap-2 font-sans text-xl font-semibold text-foreground">
                  <Layers className="h-5 w-5 text-primary" aria-hidden="true" /> PorteCV Premium
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {tx("Mise en page animée, plein écran, pour vous démarquer", "Animated full-screen layout to stand out")}
                </p>
              </div>
              <ul className="space-y-2.5">
                {features.premium.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-primary" aria-hidden="true" />
                    <span className="text-foreground">{f.text}</span>
                  </li>
                ))}
              </ul>
              <Button onClick={() => navigate("/student/portecv/create")} className="w-full gap-2" size="lg">
                {tx("Créer en Premium", "Create Premium")} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Medium Card */}
          <div className="overflow-hidden rounded-lg border bg-card">
            <div className="h-48 overflow-hidden border-b md:h-56">
              <img src={previewMedium} alt={tx("Aperçu PorteCV Medium", "Medium PorteCV preview")} className="h-full w-full object-cover" />
            </div>
            <div className="space-y-5 p-5">
              <div>
                <h2 className="flex items-center gap-2 font-sans text-xl font-semibold text-foreground">
                  <FileText className="h-5 w-5 text-primary" aria-hidden="true" /> PorteCV Medium
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {tx("Mise en page sobre, centrée sur la lecture", "Clean layout focused on readability")}
                </p>
              </div>
              <ul className="space-y-2.5">
                {features.medium.map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-primary" aria-hidden="true" />
                    <span className="text-foreground">{f.text}</span>
                  </li>
                ))}
              </ul>
              <Button onClick={() => navigate("/student/portecv/create-medium")} variant="outline" className="w-full gap-2" size="lg">
                {tx("Créer en Medium", "Create Medium")} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Comparison table */}
        <div className="mt-12 max-w-4xl md:mt-16">
          <h2 className="mb-4 font-sans text-xl font-semibold text-foreground">
            {tx("Comparer les deux", "Compare both")}
          </h2>
          <div className="overflow-x-auto rounded-lg border bg-card">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b">
                  <th className="p-4 text-left font-medium text-muted-foreground">{tx("Fonctionnalité", "Feature")}</th>
                  <th className="p-4 text-center font-semibold">Premium</th>
                  <th className="p-4 text-center font-semibold">Medium</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Section Héro animée", true, true],
                  ["Vidéo de présentation", true, true],
                  ["Compétences linguistiques", true, true],
                  ["Domaines professionnels", true, true],
                  ["Expériences professionnelles", true, true],
                  ["Documents académiques", true, true],
                  ["Section Contact / RDV", true, true],
                  ["Animation particules", true, false],
                  ["Compteurs animés XXL", true, false],
                  ["Glassmorphism design", true, false],
                  ["Timeline alternée", false, true],
                  ["Mode clair/sombre", false, true],
                ].map(([label, premium, medium], i) => (
                  <tr key={i} className="border-b border-border/50 last:border-0">
                    <td className="p-4 text-foreground">{label as string}</td>
                    <td className="p-4 text-center">
                      {premium ? <CheckCircle2 className="mx-auto h-4 w-4 text-primary" aria-label={tx("Oui", "Yes")} /> : <span className="text-muted-foreground" aria-label={tx("Non", "No")}>—</span>}
                    </td>
                    <td className="p-4 text-center">
                      {medium ? <CheckCircle2 className="mx-auto h-4 w-4 text-primary" aria-label={tx("Oui", "Yes")} /> : <span className="text-muted-foreground" aria-label={tx("Non", "No")}>—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PorteCVSelect;
