import { motion } from "framer-motion";
import { User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState, useRef } from "react";
import FloatingDots from "@/components/portecv/preview/FloatingDots";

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

const roles = [
  "Informatique",
  "Marketing Digital",
  "Design Graphique",
  "Commerce",
  "Communication"
];

const searchTypes = [
  "Stage",
  "Alternance",
  "Job étudiant",
  "Mission freelance"
];

const HeroSection = ({ data }: HeroSectionProps) => {
  const [currentRole, setCurrentRole] = useState(0);
  const [currentSearch, setCurrentSearch] = useState(0);

  useEffect(() => {
    const roleInterval = setInterval(() => {
      setCurrentRole((prev) => (prev + 1) % roles.length);
    }, 3000);
    const searchInterval = setInterval(() => {
      setCurrentSearch((prev) => (prev + 1) % searchTypes.length);
    }, 3500);
    return () => {
      clearInterval(roleInterval);
      clearInterval(searchInterval);
    };
  }, []);

  // Parse tagline to highlight "l'opportunité"
  const renderTagline = () => {
    const tagline = data.tagline || "De l'idée au projet, du potentiel à l'opportunité";
    if (tagline.includes("l'opportunité")) {
      const parts = tagline.split("l'opportunité");
      return (
        <>
          {parts[0]}<span className="text-accent italic font-semibold">l'opportunité</span>{parts[1] || ""}
        </>
      );
    }
    return tagline;
  };

  return (
    <section className="relative bg-gradient-to-br from-[hsl(215,25%,13%)] via-[hsl(215,25%,18%)] to-[hsl(215,25%,13%)] text-white overflow-hidden">
      {/* Floating dots decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(40)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 bg-accent/30 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -15, 0],
              opacity: [0.15, 0.4, 0.15],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Top navigation bar */}
      <div className="border-b border-white/10 relative z-10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-accent rounded-full flex items-center justify-center font-bold text-xs">
                {data.name ? data.name.split(" ").map(n => n[0]).join("").slice(0, 2) : "SL"}
              </div>
              <div>
                <p className="font-semibold text-sm">{data.name?.split(" ").slice(0, 2).join(" ") || "Votre Nom"}</p>
                <p className="text-[11px] text-white/60 truncate max-w-[200px]">{data.description?.slice(0, 50)}...</p>
              </div>
            </div>
            <div className="hidden md:flex gap-6 text-sm">
              {["Présentation", "Compétences", "Documents", "Rendez-vous"].map((item) => (
                <a key={item} href={`#${item.toLowerCase()}`} className="text-white/70 hover:text-white transition-colors">
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main hero content */}
      <div className="container mx-auto px-4 py-16 lg:py-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          {/* Left content */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-5"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <Badge className="bg-accent text-white border-none px-4 py-1.5 text-sm font-medium rounded-lg shadow-lg">
                PorteCV Étudiant Professionnel
              </Badge>
            </motion.div>

            {/* Name - Large uppercase */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-[1.05] tracking-tight uppercase">
              {data.name || "VOTRE NOM"}
            </h1>

            {/* Tagline with highlighted "l'opportunité" */}
            <p className="text-lg md:text-xl text-white/85 leading-relaxed max-w-lg">
              {renderTagline()}
            </p>

            {/* Animated status info */}
            <div className="space-y-1.5">
              <p className="text-base md:text-lg">
                Étudiant en{" "}
                <motion.span
                  key={currentRole}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="text-accent font-semibold"
                >
                  {data.title || roles[currentRole]}
                </motion.span>
              </p>
              <p className="text-base md:text-lg">
                Recherche{" "}
                <motion.span
                  key={currentSearch}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="font-semibold text-white"
                >
                  {data.status || searchTypes[currentSearch]}
                </motion.span>
              </p>
            </div>

            {/* Description */}
            <p className="text-white/60 max-w-xl leading-relaxed text-sm md:text-base">
              {data.description ||
                "Étudiant passionné et déterminé, je transforme mes compétences académiques en solutions concrètes avec une vision claire : contribuer à des projets innovants et développer mon expertise professionnelle."}
            </p>
          </motion.div>

          {/* Right content - Photo with floating stat badges */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex justify-center lg:justify-end"
          >
            <div className="relative">
              {/* Photo container with glass frame */}
              <div className="relative w-56 h-72 md:w-72 md:h-[380px]">
                <div className="absolute inset-0 bg-gradient-to-br from-[hsl(215,25%,25%)] to-[hsl(215,25%,18%)] rounded-2xl p-1.5 shadow-2xl">
                  <div className="w-full h-full rounded-xl bg-white/5 border-2 border-white/20 overflow-hidden shadow-inner">
                    {data.photoUrl ? (
                      <img
                        src={data.photoUrl}
                        alt={data.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-white/5 to-white/10 flex items-center justify-center">
                        <User className="w-20 h-20 text-white/15" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Floating badge - Projects (WHITE) */}
                <motion.div
                  initial={{ opacity: 0, y: -20, scale: 0.7 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                  className="absolute -top-5 -right-5 bg-white text-foreground rounded-xl px-5 py-3 shadow-xl z-20"
                >
                  <p className="text-2xl md:text-3xl font-black text-foreground">
                    {data.stats?.projects || 12}<span className="text-accent">+</span>
                  </p>
                  <p className="text-xs text-muted-foreground text-center font-medium">Projets</p>
                </motion.div>

                {/* Floating badge - Skills (GRADIENT) */}
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.7 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.6, type: "spring", stiffness: 200 }}
                  className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[hsl(215,28%,17%)] to-accent text-white rounded-xl px-7 py-3 shadow-xl z-20"
                >
                  <p className="text-2xl md:text-3xl font-black text-center">
                    {data.stats?.skills || 15}<span className="text-white/80">+</span>
                  </p>
                  <p className="text-xs text-center opacity-80 font-medium">Compétences</p>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Wave divider */}
      <div className="relative z-10">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full"
          preserveAspectRatio="none"
        >
          <path
            d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,90 1440,80 L1440,120 L0,120 Z"
            className="fill-background"
          />
        </svg>
      </div>
    </section>
  );
};

export default HeroSection;
