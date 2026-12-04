import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, MapPin, Calendar, CheckCircle2, Users, Lightbulb, Briefcase } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  category: string;
  categoryColor: string;
  testimonialCount: number;
  highlight: string;
  achievements: { icon: string; text: string }[];
  imageUrl?: string;
}

interface ExperiencesSectionProps {
  data: {
    experiences: Experience[];
  };
}

const defaultExperiences: Experience[] = [
  {
    id: "1", company: "Restaurant Chez Maman Gabonaise", role: "Serveur & Gestion de Salle",
    period: "Étés 2022-2023", location: "Libreville, Gabon", category: "Commerce et vente",
    categoryColor: "bg-blue-500", testimonialCount: 2, highlight: "+15% de pourboires",
    achievements: [{ icon: "✓", text: "Gestion de flux clients" }, { icon: "✓", text: "Service client premium" }, { icon: "✓", text: "Travail en équipe coordonné" }],
    imageUrl: "https://images.unsplash.com/photo-1530785602389-07594beb8b73?w=200&h=400&fit=crop&crop=faces&q=80&auto=format",
  },
  {
    id: "2", company: "CECA Gabon Distribution", role: "Assistant Commercial",
    period: "Stage Juin-Août 2023", location: "Libreville, Gabon", category: "Logistique et distribution",
    categoryColor: "bg-green-500", testimonialCount: 1, highlight: "24% de taux de conversion",
    achievements: [{ icon: "✓", text: "Prospection téléphonique" }, { icon: "✓", text: "Gestion de portefeuille" }, { icon: "✓", text: "Préparation de devis" }],
    imageUrl: "https://images.unsplash.com/photo-1561406636-b80293969660?w=200&h=400&fit=crop&crop=faces&q=80&auto=format",
  },
  {
    id: "3", company: "Événementiel Sup de Com", role: "Responsable Logistique",
    period: "Année 2023-2024", location: "Libreville, Gabon", category: "Marketing et communication",
    categoryColor: "bg-purple-500", testimonialCount: 0, highlight: "15% d'économie sur budget",
    achievements: [{ icon: "✓", text: "Organisation d'événements" }, { icon: "✓", text: "Gestion de budget" }, { icon: "✓", text: "Négociation fournisseurs" }],
    imageUrl: "https://images.unsplash.com/photo-1573497491765-dccce02b29df?w=200&h=400&fit=crop&crop=faces&q=80&auto=format",
  },
];

const ExperiencesSection = ({ data }: ExperiencesSectionProps) => {
  const experiences = data?.experiences?.length ? data.experiences : defaultExperiences;
  const [currentPage, setCurrentPage] = useState(0);
  const perPage = 3;
  const totalPages = Math.ceil(experiences.length / perPage);
  const showArrows = experiences.length > perPage;

  const visibleExperiences = experiences.slice(currentPage * perPage, (currentPage + 1) * perPage);

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-accent to-accent/70 rounded-xl flex items-center justify-center shadow-lg">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">Expériences Professionnelles</h2>
          </div>
          <p className="text-lg text-muted-foreground">Compétences démontrées dans des contextes réels</p>
        </motion.div>

        {/* Carousel wrapper */}
        <div className="relative">
          {showArrows && (
            <>
              <Button
                variant="outline"
                size="icon"
                className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-card hover:bg-muted"
                onClick={() => setCurrentPage((p) => (p - 1 + totalPages) % totalPages)}
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-card hover:bg-muted"
                onClick={() => setCurrentPage((p) => (p + 1) % totalPages)}
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </>
          )}

          {/* Experience cards */}
          <div className="grid md:grid-cols-3 gap-6">
            {visibleExperiences.map((exp, index) => (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                whileHover={{ y: -4 }}
              >
                <Card className="relative h-[420px] overflow-hidden group rounded-2xl shadow-lg">
                  <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                    style={{
                      backgroundImage: exp.imageUrl
                        ? `url(${exp.imageUrl})`
                        : "linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--muted)) 100%)",
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

                  <div className="relative h-full p-6 flex flex-col justify-between text-white">
                    {/* Top badges */}
                    <div className="flex justify-between items-start">
                      <Badge className="bg-primary/60 text-white border-0 shadow-lg backdrop-blur-sm group-hover:bg-accent group-hover:shadow-accent/30 transition-all duration-300">
                        {exp.category}
                      </Badge>
                      {exp.testimonialCount > 0 && (
                        <Badge className="bg-accent text-white border-0 shadow-lg">
                          <Users className="w-3 h-3 mr-1" />
                          {exp.testimonialCount} témoignages
                        </Badge>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <h3 className="text-xl font-bold">{exp.company}</h3>
                        <p className="text-white/80">{exp.role}</p>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-white/70">
                        <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{exp.period}</span>
                        <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{exp.location}</span>
                      </div>
                      <div className="bg-green-500/90 rounded-lg px-4 py-2 inline-flex items-center gap-2 shadow-lg">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="font-semibold text-sm">→ Résultat : {exp.highlight}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {exp.achievements.map((achievement, i) => (
                          <Badge key={i} variant="secondary" className="bg-white/15 text-white border-0 backdrop-blur-sm text-xs">
                            <CheckCircle2 className="w-3 h-3 mr-1 text-green-400" />
                            {achievement.text}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Page dots */}
          {showArrows && (
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${i === currentPage ? "bg-accent w-6" : "bg-muted-foreground/30"}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Legend */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex flex-wrap justify-center gap-6 mt-10 text-sm">
          {[
            { color: "bg-green-500", label: "Avancé (90%+)" },
            { color: "bg-blue-500", label: "Autonome (75-89%)" },
            { color: "bg-orange-500", label: "Opérationnel (60-74%)" },
          ].map((l, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${l.color}`} />
              <span className="text-muted-foreground">{l.label}</span>
            </div>
          ))}
          <div className="flex items-center gap-2">
            <span className="text-amber-500">🏆</span>
            <span className="text-muted-foreground">Certifié</span>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mt-6 text-center">
          <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            Scores calculés : Formation (20%) + Pratique/Projets (35%) + Certification (25%) + Expérience (20%)
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default ExperiencesSection;
