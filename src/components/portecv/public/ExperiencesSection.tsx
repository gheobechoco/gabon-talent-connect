import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, MapPin, Calendar, CheckCircle2, Users, Lightbulb } from "lucide-react";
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
    id: "1",
    company: "Restaurant Chez Maman Gabonaise",
    role: "Service et accueil client",
    period: "2022 - 2023",
    location: "Libreville, Gabon",
    category: "Commerce et vente",
    categoryColor: "bg-blue-500",
    testimonialCount: 2,
    highlight: "+15% de pourboires",
    achievements: [
      { icon: "✓", text: "Gestion de flux clients" },
      { icon: "✓", text: "Service client premium" },
      { icon: "✓", text: "Travail en équipe coordonné" },
    ],
    imageUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400",
  },
  {
    id: "2",
    company: "Distribution CECA Gabon",
    role: "Assistante Commerciale & Logistique",
    period: "Juin - Août 2023",
    location: "Libreville, Gabon",
    category: "Logistique et distribution",
    categoryColor: "bg-green-500",
    testimonialCount: 1,
    highlight: "Prospection terrain réussie",
    achievements: [
      { icon: "✓", text: "Gestion des stocks" },
      { icon: "✓", text: "Prospection commerciale" },
      { icon: "✓", text: "Coordination logistique" },
    ],
    imageUrl: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400",
  },
  {
    id: "3",
    company: "Événementiel Sup de Com",
    role: "Coordinateur d'événements",
    period: "2024",
    location: "Libreville, Gabon",
    category: "Marketing et communication",
    categoryColor: "bg-purple-500",
    testimonialCount: 0,
    highlight: "3 événements organisés",
    achievements: [
      { icon: "✓", text: "Organisation événementielle" },
      { icon: "✓", text: "Communication visuelle" },
      { icon: "✓", text: "Gestion de projet" },
    ],
    imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400",
  },
];

const ExperiencesSection = ({ data }: ExperiencesSectionProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const experiences = data?.experiences?.length ? data.experiences : defaultExperiences;

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % experiences.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + experiences.length) % experiences.length);
  };

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Expériences Professionnelles Acquises
          </h2>
          <p className="text-lg text-muted-foreground">
            Compétences démontrées dans des contextes réels
          </p>
        </motion.div>

        {/* Carousel */}
        <div className="relative">
          {/* Navigation buttons */}
          <Button
            variant="outline"
            size="icon"
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg"
            onClick={prevSlide}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg"
            onClick={nextSlide}
          >
            <ChevronRight className="w-5 h-5" />
          </Button>

          {/* Cards container */}
          <div className="overflow-hidden px-12">
            <div className="flex gap-6">
              {experiences.map((exp, index) => (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex-shrink-0 w-full md:w-[calc(33.333%-16px)]"
                >
                  <Card className="relative h-[400px] overflow-hidden group">
                    {/* Background image */}
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform group-hover:scale-105"
                      style={{
                        backgroundImage: exp.imageUrl
                          ? `url(${exp.imageUrl})`
                          : "linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--secondary)) 100%)",
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

                    {/* Content */}
                    <div className="relative h-full p-6 flex flex-col justify-between text-white">
                      {/* Top badges */}
                      <div className="flex justify-between items-start">
                        <Badge className={`${exp.categoryColor} text-white border-0`}>
                          {exp.category}
                        </Badge>
                        {exp.testimonialCount > 0 && (
                          <Badge variant="destructive" className="bg-red-500">
                            <Users className="w-3 h-3 mr-1" />
                            {exp.testimonialCount} témoignages
                          </Badge>
                        )}
                      </div>

                      {/* Main content */}
                      <div className="space-y-4">
                        <div>
                          <h3 className="text-xl font-bold">{exp.company}</h3>
                          <p className="text-white/80">{exp.role}</p>
                        </div>

                        <div className="flex flex-wrap gap-4 text-sm text-white/70">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {exp.period}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {exp.location}
                          </span>
                        </div>

                        {/* Highlight */}
                        <div className="bg-green-500/90 rounded-lg px-4 py-2 inline-flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5" />
                          <span className="font-semibold">{exp.highlight}</span>
                        </div>

                        {/* Achievements */}
                        <div className="flex flex-wrap gap-2">
                          {exp.achievements.map((achievement, i) => (
                            <Badge
                              key={i}
                              variant="secondary"
                              className="bg-white/20 text-white border-0"
                            >
                              <CheckCircle2 className="w-3 h-3 mr-1" />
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
          </div>
        </div>

        {/* Legend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-wrap justify-center gap-6 mt-8 text-sm"
        >
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span>Avancé (90%+)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span>Autonome (75-89%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500" />
            <span>Opérationnel (60-74%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-amber-600">🏆</span>
            <span>Certifié</span>
          </div>
        </motion.div>

        {/* Score calculation note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-6 text-center"
        >
          <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            Les scores sont calculés automatiquement à partir des fournitures fournies :
            Formation (20%) + Pratique/Projets/Stage (35%) + Certification (25%) + Expérience (20%)
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default ExperiencesSection;
