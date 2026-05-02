import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Crown, Zap, CheckCircle2, ArrowRight, Sparkles,
  FileText, Globe, Briefcase, Award, Calendar, Users
} from "lucide-react";
import previewPremium from "@/assets/preview-premium.jpg";
import previewMedium from "@/assets/preview-medium.jpg";

const features = {
  premium: [
    { icon: Sparkles, text: "Animations particules en arrière-plan" },
    { icon: Globe, text: "Nom en XXL avec compteurs animés" },
    { icon: Award, text: "Badge école certifié dynamique" },
    { icon: FileText, text: "Carrousel documents horizontal premium" },
    { icon: Calendar, text: "Section Contact CTA glassmorphism" },
    { icon: Users, text: "Témoignages enrichis avec photos" },
  ],
  medium: [
    { icon: Zap, text: "Design épuré bleu professionnel" },
    { icon: Globe, text: "Photo ronde avec badge école" },
    { icon: Briefcase, text: "Timeline d'expériences alternée" },
    { icon: FileText, text: "Documents en carrousel avec icônes" },
    { icon: Award, text: "Domaines de compétences avec scoring" },
    { icon: Calendar, text: "Section Contact avec Calendly" },
  ],
};

const PorteCVSelect = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8 md:py-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10 md:mb-16">
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 px-3 py-1 text-xs md:text-sm">
            <Sparkles className="w-3.5 h-3.5 mr-1.5" />
            Choisissez votre style
          </Badge>
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold text-foreground mb-3 md:mb-4 px-2">
            Quel PorteCV souhaitez-vous créer ?
          </h1>
          <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
            Deux designs professionnels adaptés à votre profil. Chaque PorteCV est entièrement personnalisable.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6 md:gap-8 max-w-5xl mx-auto">
          {/* Premium Card */}
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl opacity-20 group-hover:opacity-40 transition-opacity blur-sm" />
            <div className="relative bg-card border border-border rounded-2xl overflow-hidden">
              <div className="relative h-64 overflow-hidden">
                <img src={previewPremium} alt="Aperçu PorteCV Premium" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <Badge className="absolute top-4 right-4 bg-amber-500/90 text-white border-0">
                  <Crown className="w-3.5 h-3.5 mr-1" /> Premium
                </Badge>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-foreground flex items-center gap-2">
                    <Crown className="w-6 h-6 text-amber-500" /> PorteCV Premium
                  </h3>
                  <p className="text-muted-foreground mt-1">Design haut de gamme avec animations, particules et effets visuels avancés</p>
                </div>
                <ul className="space-y-3">
                  {features.premium.map((f, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0" />
                      <span className="text-foreground">{f.text}</span>
                    </li>
                  ))}
                </ul>
                <Button onClick={() => navigate("/student/portecv/create")} className="w-full gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white" size="lg">
                  Créer mon PorteCV Premium <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Medium Card */}
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl opacity-20 group-hover:opacity-40 transition-opacity blur-sm" />
            <div className="relative bg-card border border-border rounded-2xl overflow-hidden">
              <div className="relative h-64 overflow-hidden">
                <img src={previewMedium} alt="Aperçu PorteCV Medium" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                <Badge className="absolute top-4 right-4 bg-blue-500/90 text-white border-0">
                  <Zap className="w-3.5 h-3.5 mr-1" /> Medium
                </Badge>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-foreground flex items-center gap-2">
                    <Zap className="w-6 h-6 text-blue-500" /> PorteCV Medium
                  </h3>
                  <p className="text-muted-foreground mt-1">Design épuré et professionnel avec focus sur la lisibilité et l'efficacité</p>
                </div>
                <ul className="space-y-3">
                  {features.medium.map((f, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      <span className="text-foreground">{f.text}</span>
                    </li>
                  ))}
                </ul>
                <Button onClick={() => navigate("/student/portecv/create-medium")} className="w-full gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white" size="lg">
                  Créer mon PorteCV Medium <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Comparison table */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-12 md:mt-20 max-w-4xl mx-auto">
          <h2 className="text-xl md:text-2xl font-bold text-center text-foreground mb-6 md:mb-8 px-2">Comparaison des fonctionnalités</h2>
          <div className="bg-card border border-border rounded-2xl overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm md:text-base">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-muted-foreground font-medium">Fonctionnalité</th>
                  <th className="p-4 text-center">
                    <span className="flex items-center justify-center gap-1.5 font-bold text-amber-500"><Crown className="w-4 h-4" /> Premium</span>
                  </th>
                  <th className="p-4 text-center">
                    <span className="flex items-center justify-center gap-1.5 font-bold text-blue-500"><Zap className="w-4 h-4" /> Medium</span>
                  </th>
                </tr>
              </thead>
              <tbody className="text-sm">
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
                      {premium ? <CheckCircle2 className="w-5 h-5 text-amber-500 mx-auto" /> : <span className="text-muted-foreground">—</span>}
                    </td>
                    <td className="p-4 text-center">
                      {medium ? <CheckCircle2 className="w-5 h-5 text-blue-500 mx-auto" /> : <span className="text-muted-foreground">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default PorteCVSelect;
