import { motion } from "framer-motion";
import { User } from "lucide-react";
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
  // Parse tagline to highlight "l'opportunité"
  const renderTagline = () => {
    const tagline = data.tagline || "De l'idée au projet, du potentiel à l'opportunité";
    if (tagline.includes("l'opportunité")) {
      const parts = tagline.split("l'opportunité");
      return (
        <>
          {parts[0]}<span className="text-primary italic">l'opportunité</span>{parts[1] || ""}
        </>
      );
    }
    return tagline;
  };

  return (
    <section className="relative bg-gradient-to-br from-[hsl(215,25%,13%)] via-[hsl(215,25%,18%)] to-[hsl(215,25%,13%)] text-white overflow-hidden min-h-[500px]">
      {/* Floating dots decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 bg-primary/40 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -15, 0],
              opacity: [0.2, 0.5, 0.2],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-16">
          {/* Left content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex-1 space-y-4"
          >
            <Badge className="bg-primary/20 text-primary border-primary/30 px-4 py-1.5 text-sm font-medium rounded-lg">
              PortCV Étudiant Professionnel
            </Badge>

            {/* Name - Large uppercase */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-[1.1] tracking-tight uppercase">
              {data.name || "SERGENT LAZARE PRINCE"}
            </h1>

            {/* Tagline with highlighted "l'opportunité" */}
            <p className="text-lg md:text-xl text-white/90 leading-relaxed">
              {renderTagline()}
            </p>

            {/* Status info */}
            <div className="space-y-1 pt-2">
              <p className="text-base md:text-lg">
                Étudiant en{" "}
                <span className="text-primary font-semibold">
                  {data.title || "Marketing numérique"}
                </span>
              </p>
              <p className="text-base md:text-lg">
                Recherche{" "}
                <span className="font-semibold text-white">
                  {data.status || "Emploi étudiant"}
                </span>
              </p>
            </div>

            {/* Description */}
            <p className="text-white/70 max-w-xl leading-relaxed text-sm md:text-base">
              {data.description ||
                "Étudiant passionné et déterminé, je transforme mes compétences académiques en solutions concrètes avec une vision claire : contribuer à des projets innovants et développer mon expertise professionnelle."}
            </p>
          </motion.div>

          {/* Right content - Photo with stats badges */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            {/* Stats card - top right - WHITE background */}
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.4, type: "spring" }}
              className="absolute -top-4 -right-4 lg:right-0 bg-white text-foreground rounded-xl px-5 py-3 shadow-xl z-20"
            >
              <p className="text-xl md:text-2xl font-bold text-gray-900">
                {data.stats?.projects || 12} ans et plus
              </p>
              <p className="text-sm text-muted-foreground text-center">Projets</p>
            </motion.div>

            {/* Photo container with glass frame */}
            <div className="relative w-64 h-80 md:w-80 md:h-[420px]">
              {/* Glass frame effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-[hsl(215,25%,25%)] to-[hsl(215,25%,18%)] rounded-2xl p-2">
                <div className="w-full h-full rounded-xl bg-white/5 border-2 border-white/20 overflow-hidden shadow-inner">
                  {data.photoUrl ? (
                    <img
                      src={data.photoUrl}
                      alt={data.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-muted to-muted-foreground/20 flex items-center justify-center">
                      <User className="w-24 h-24 text-white/20" />
                    </div>
                  )}
                </div>
              </div>

              {/* Stats badge - bottom center - PRIMARY gradient */}
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.5, type: "spring" }}
                className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-red-500 text-white rounded-xl px-8 py-3 shadow-xl z-20"
              >
                <p className="text-xl md:text-2xl font-bold text-center whitespace-nowrap">
                  {data.stats?.skills || 15} ans et plus
                </p>
                <p className="text-sm text-center opacity-90">Compétences</p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Wave decoration - matching reference */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full"
          preserveAspectRatio="none"
        >
          <path
            d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,90 1440,80 L1440,120 L0,120 Z"
            fill="white"
          />
        </svg>
      </div>
    </section>
  );
};

export default HeroSection;
