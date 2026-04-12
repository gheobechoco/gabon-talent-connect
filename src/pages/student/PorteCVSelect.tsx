import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Crown, Zap, Star, CheckCircle2, ArrowRight, Sparkles,
  FileText, Globe, Briefcase, Award, Calendar, Users
} from "lucide-react";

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
    { icon: Star, text: "Domaines de compétences avec scoring" },
    { icon: Calendar, text: "Section Contact avec Calendly" },
  ],
};

const PorteCVSelect = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-12 md:py-20">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 px-4 py-1">
            <Sparkles className="w-3.5 h-3.5 mr-1.5" />
            Choisissez votre style
          </Badge>
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
            Quel PorteCV souhaitez-vous créer ?
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Deux designs professionnels adaptés à votre profil. Chaque PorteCV est entièrement personnalisable.
          </p>
        </motion.div>

        {/* Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Premium Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="relative group"
          >
            <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl opacity-20 group-hover:opacity-40 transition-opacity blur-sm" />
            <div className="relative bg-card border border-border rounded-2xl overflow-hidden">
              {/* Preview image area */}
              <div className="relative h-64 bg-gradient-to-br from-[hsl(215,28%,17%)] to-[hsl(215,25%,25%)] overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-4xl font-extrabold tracking-wider mb-2">MARIE NDONG</div>
                    <div className="text-sm text-white/70">Master 2 Management</div>
                    <div className="flex gap-4 mt-4 justify-center">
                      <div className="bg-white/10 backdrop-blur px-3 py-1 rounded-full text-xs">12+ Projets</div>
                      <div className="bg-white/10 backdrop-blur px-3 py-1 rounded-full text-xs">15+ Compétences</div>
                    </div>
                  </div>
                </div>
                {/* Floating particles simulation */}
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="absolute w-1.5 h-1.5 bg-white/20 rounded-full animate-pulse" style={{
                    top: `${20 + i * 12}%`, left: `${10 + i * 15}%`,
                    animationDelay: `${i * 0.3}s`
                  }} />
                ))}
                <Badge className="absolute top-4 right-4 bg-amber-500/90 text-white border-0">
                  <Crown className="w-3.5 h-3.5 mr-1" /> Premium
                </Badge>
              </div>

              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-foreground flex items-center gap-2">
                    <Crown className="w-6 h-6 text-amber-500" /> PorteCV Premium
                  </h3>
                  <p className="text-muted-foreground mt-1">
                    Design haut de gamme avec animations, particules et effets visuels avancés
                  </p>
                </div>

                <ul className="space-y-3">
                  {features.premium.map((f, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-amber-500 flex-shrink-0" />
                      <span className="text-foreground">{f.text}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => navigate("/student/portecv/create?type=premium")}
                  className="w-full gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white"
                  size="lg"
                >
                  Créer mon PorteCV Premium
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Medium Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="relative group"
          >
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl opacity-20 group-hover:opacity-40 transition-opacity blur-sm" />
            <div className="relative bg-card border border-border rounded-2xl overflow-hidden">
              {/* Preview image area */}
              <div className="relative h-64 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 overflow-hidden flex items-center justify-center">
                <div className="text-center">
                  {/* Circular photo placeholder */}
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 mx-auto mb-3 border-4 border-white shadow-lg flex items-center justify-center overflow-hidden">
                    <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200" alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="text-xl font-bold text-foreground">JEAN-PIERRE MBA</div>
                  <div className="text-sm text-primary">Master 1 Ingénierie</div>
                  <div className="flex gap-3 mt-3 justify-center">
                    <div className="bg-primary/10 px-3 py-1 rounded-full text-xs font-medium text-primary">12+ Projets</div>
                    <div className="bg-green-500/10 px-3 py-1 rounded-full text-xs font-medium text-green-600">15+ Compétences</div>
                  </div>
                </div>
                <Badge className="absolute top-4 right-4 bg-blue-500/90 text-white border-0">
                  <Zap className="w-3.5 h-3.5 mr-1" /> Medium
                </Badge>
              </div>

              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-foreground flex items-center gap-2">
                    <Zap className="w-6 h-6 text-blue-500" /> PorteCV Medium
                  </h3>
                  <p className="text-muted-foreground mt-1">
                    Design épuré et professionnel avec un focus sur la lisibilité et l'efficacité
                  </p>
                </div>

                <ul className="space-y-3">
                  {features.medium.map((f, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      <span className="text-foreground">{f.text}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => navigate("/student/portecv/create?type=medium")}
                  className="w-full gap-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white"
                  size="lg"
                >
                  Créer mon PorteCV Medium
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Comparison table */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-20 max-w-4xl mx-auto"
        >
          <h2 className="text-2xl font-bold text-center text-foreground mb-8">Comparaison des fonctionnalités</h2>
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-muted-foreground font-medium">Fonctionnalité</th>
                  <th className="p-4 text-center">
                    <span className="flex items-center justify-center gap-1.5 font-bold text-amber-500">
                      <Crown className="w-4 h-4" /> Premium
                    </span>
                  </th>
                  <th className="p-4 text-center">
                    <span className="flex items-center justify-center gap-1.5 font-bold text-blue-500">
                      <Zap className="w-4 h-4" /> Medium
                    </span>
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
