import { useRef } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, ArrowRight, MapPin, Calendar, Eye } from "lucide-react";
import PixelCard from "@/components/ui/PixelCard";

const talents = [
  { id: "marie-ndong", nom: "Marie Ndong", diplome: "Master 2 Management...", niveau: "Bac+5", localisation: "Libreville", disponibilite: "Immédiat", domaines: ["Management stratégique", "Audit Interne"], score: 92, photo: "https://images.unsplash.com/photo-1530785602389-07594beb8b73?w=200&h=200&fit=crop&crop=faces&q=80&auto=format" },
  { id: "jean-pierre-mba", nom: "Jean-Pierre Mba", diplome: "Master 1 Ingénierie...", niveau: "Bac+4", localisation: "Port-Gentil", disponibilite: "Juin 2025", domaines: ["Ingénierie Systèmes", "Cyber-sécurité"], score: 85, photo: "https://images.unsplash.com/photo-1605980776566-0486c3ac7617?w=200&h=200&fit=crop&crop=faces&q=80&auto=format" },
  { id: "christelle-onao", nom: "Christelle Onao", diplome: "Licence 3 Droit & RH", niveau: "Bac+3", localisation: "Franceville", disponibilite: "Immédiat", domaines: ["Droit & Fiscalité", "Ressources Humaines"], score: 78, photo: "https://images.unsplash.com/photo-1561406636-b80293969660?w=200&h=200&fit=crop&crop=faces&q=80&auto=format" },
  { id: "alain-akoure", nom: "Alain Akouré", diplome: "Licence 2 Gestion &...", niveau: "Bac+2", localisation: "Libreville", disponibilite: "Stage", domaines: ["Communication", "Gestion de projet"], score: 80, photo: "https://images.unsplash.com/photo-1595211877493-41a4e5f236b3?w=200&h=200&fit=crop&crop=faces&q=80&auto=format" },
  { id: "sarah-ntoul", nom: "Sarah Ntoul", diplome: "Licence 1 Généraliste", niveau: "Bac+1", localisation: "Oyem", disponibilite: "Alternance", domaines: ["Excel", "Anglais", "Négociation"], score: 74, photo: "https://images.unsplash.com/photo-1573497491765-dccce02b29df?w=200&h=200&fit=crop&crop=faces&q=80&auto=format" },
  { id: "sergent-lazare", nom: "Sergent Lazare", diplome: "Licence Génie Civil", niveau: "Bac+3", localisation: "Libreville", disponibilite: "Stage", domaines: ["AutoCAD", "BIM", "Métré"], score: 98, photo: "https://images.unsplash.com/photo-1610903866883-c280999dcc0e?w=200&h=200&fit=crop&crop=faces&q=80&auto=format" },
];

const getScoreColor = (s: number) => {
  if (s >= 85) return "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400";
  if (s >= 70) return "text-blue-600 bg-blue-50 dark:bg-blue-950/50 dark:text-blue-400";
  return "text-muted-foreground bg-muted";
};

const getPixelColors = (score: number) => {
  if (score >= 85) return "#10b981,#34d399,#6ee7b7";
  if (score >= 70) return "#3b82f6,#60a5fa,#93c5fd";
  return "#f59e0b,#fbbf24,#fcd34d";
};

const TalentCarousel = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = 300;
    scrollRef.current.scrollBy({ left: dir === "left" ? -amount : amount, behavior: "smooth" });
  };

  return (
    <section className="py-16 lg:py-24">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <motion.span
            className="inline-block bg-accent/10 text-accent text-xs font-semibold px-4 py-1.5 rounded-full mb-4 uppercase tracking-widest"
            initial={{ scale: 0.8, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: false }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            PorteCVs certifiés par niveau
          </motion.span>
          <motion.h2
            className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            Découvrez les 25 meilleurs PorteCV
          </motion.h2>
          <motion.p
            className="text-muted-foreground max-w-2xl mx-auto"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: false }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            Explorez notre sélection de talents diversifiés, du premier cycle au Master.
            Chaque profil est rigoureusement certifié pour répondre à vos besoins spécifiques.
          </motion.p>
        </motion.div>

        {/* Carousel */}
        <div className="relative px-10 md:px-12">
          {/* Left arrow */}
          <button
            onClick={() => scroll("left")}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-card border border-border shadow-md flex items-center justify-center hover:bg-muted/50 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>

          {/* Cards container */}
          <div
            ref={scrollRef}
            className="flex gap-5 overflow-x-auto scroll-smooth pb-2"
            style={{ scrollbarWidth: "none" }}
          >
            {talents.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="flex-none w-[280px]"
              >
                <PixelCard
                  className="rounded-[20px]"
                  colors={getPixelColors(t.score)}
                  gap={6}
                  speed={40}
                >
                  <div className="bg-card rounded-[20px] shadow-md hover:shadow-xl transition-all border border-border p-5 text-center h-full flex flex-col">
                    {/* Photo with glow effect */}
                    <div className="relative w-20 h-20 mx-auto mb-3">
                      <div className={`absolute inset-0 rounded-full blur-md opacity-50 ${
                        t.score >= 85 ? "bg-emerald-400" : t.score >= 70 ? "bg-blue-400" : "bg-amber-400"
                      }`} />
                      <div className="relative w-20 h-20 rounded-full overflow-hidden border-[3px] border-card shadow-md">
                        <img src={t.photo} alt={t.nom} className="w-full h-full object-cover" />
                      </div>
                    </div>

                    {/* Name & diploma */}
                    <h3 className="font-bold text-lg text-foreground mb-1">{t.nom}</h3>
                    <p className="text-sm text-primary mb-3">{t.diplome}</p>

                    {/* Location + availability */}
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{t.localisation}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{t.disponibilite}</span>
                    </div>

                    {/* Domains */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {t.domaines.map((d) => (
                        <span key={d} className="bg-muted text-muted-foreground text-[11px] px-2 py-0.5 rounded-xl">{d}</span>
                      ))}
                    </div>

                    {/* Score */}
                    <div className="flex items-center justify-between mb-4 mt-auto">
                      <span className="text-xs text-muted-foreground">Compatibilité</span>
                      <span className={`text-sm font-semibold px-3 py-1 rounded-full ${getScoreColor(t.score)}`}>{t.score}%</span>
                    </div>

                    {/* CTA */}
                    <Link to={`/portecv/${t.id}`} className="block">
                      <button className="w-full py-2.5 rounded-full bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors flex items-center justify-center gap-2">
                        <Eye className="w-4 h-4" /> Voir le PorteCV
                      </button>
                    </Link>
                  </div>
                </PixelCard>
              </motion.div>
            ))}
          </div>

          {/* Right arrow */}
          <button
            onClick={() => scroll("right")}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-card border border-border shadow-md flex items-center justify-center hover:bg-muted/50 transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-foreground" />
          </button>
        </div>

        {/* See all button */}
        <motion.div
          className="text-center mt-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false }}
          transition={{ delay: 0.3 }}
        >
          <Link to="/cvtheque/25-meilleurs">
            <button className="inline-flex h-10 items-center gap-2 rounded-md bg-foreground px-4 text-sm font-medium text-background hover:bg-foreground/90 transition-colors">
              Voir les 25 profils <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default TalentCarousel;