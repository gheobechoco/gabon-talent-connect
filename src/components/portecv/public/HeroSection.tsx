import { motion } from "framer-motion";
import { Share2, Download, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface HeroSectionProps {
  data: {
    name: string;
    tagline: string;
    title: string;
    status: string;
    description: string;
    photoUrl?: string;
    stats: {
      skills: number;
      projects: number;
      experience: string;
    };
  };
}

const HeroSection = ({ data }: HeroSectionProps) => {
  return (
    <section className="relative bg-gradient-to-br from-[hsl(215,25%,13%)] via-[hsl(215,25%,18%)] to-[hsl(215,25%,13%)] text-white overflow-hidden">
      {/* Floating dots decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-primary/30 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 py-12 lg:py-20">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
          {/* Left content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex-1 space-y-6"
          >
            <Badge className="bg-primary/20 text-primary border-primary/30 px-4 py-1.5">
              PortCV Étudiant Professionnel
            </Badge>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              {data.name || "SERGENT LAZARE PRINCE"}
            </h1>

            <p className="text-xl md:text-2xl text-white/90">
              {data.tagline?.split("l'opportunité")[0]}
              <span className="text-primary">l'opportunité</span>
            </p>

            <div className="space-y-2">
              <p className="text-lg">
                Étudiant en{" "}
                <span className="text-primary font-semibold">
                  {data.title || "Graphique de conception"}
                </span>
              </p>
              <p className="text-lg">
                Recherché{" "}
                <span className="font-semibold">{data.status || "Emploi étudiant"}</span>
              </p>
            </div>

            <p className="text-white/70 max-w-xl leading-relaxed">
              {data.description ||
                "Étudiant passionné et déterminé, je transforme mes compétences académiques en solutions concrètes avec une vision claire : contribuer à des projets innovants et développer mon expertise professionnelle."}
            </p>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-4 pt-4">
              <Button
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Partager
              </Button>
              <Button
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10"
              >
                <Download className="w-4 h-4 mr-2" />
                Télécharger PDF
              </Button>
            </div>
          </motion.div>

          {/* Right content - Photo and stats */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            {/* Stats card - top right */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="absolute -top-4 -right-4 lg:right-0 bg-white text-foreground rounded-xl p-4 shadow-lg z-10"
            >
              <p className="text-2xl font-bold text-primary">
                {data.stats?.projects || 12} ans et plus
              </p>
              <p className="text-sm text-muted-foreground">Projets</p>
            </motion.div>

            {/* Photo container */}
            <div className="relative w-64 h-80 md:w-80 md:h-96 rounded-2xl overflow-hidden shadow-2xl">
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent z-10" />
              {data.photoUrl ? (
                <img
                  src={data.photoUrl}
                  alt={data.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-muted to-muted-foreground/20 flex items-center justify-center">
                  <span className="text-6xl">👤</span>
                </div>
              )}

              {/* Stats badge - bottom */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-primary text-white rounded-xl px-6 py-3 shadow-lg z-20"
              >
                <p className="text-lg font-bold whitespace-nowrap">
                  {data.stats?.skills || 15} ans et plus
                </p>
                <p className="text-sm text-center opacity-90">Compétences</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Wave decoration */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full"
        >
          <path
            d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
            fill="white"
          />
        </svg>
      </div>
    </section>
  );
};

export default HeroSection;
