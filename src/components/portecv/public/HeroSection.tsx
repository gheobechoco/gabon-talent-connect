import { motion } from "framer-motion";
import { User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState, useRef } from "react";
import FloatingDots from "@/components/portecv/preview/FloatingDots";
import counterUp from "counterup2";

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
    schoolLogoUrl?: string;
    schoolName?: string;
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
  const projetsRef = useRef<HTMLDivElement>(null);
  const competencesRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const roleInterval = setInterval(() => {
      setCurrentRole((prev) => (prev + 1) % roles.length);
    }, 3000);
    const searchInterval = setInterval(() => {
      setCurrentSearch((prev) => (prev + 1) % searchTypes.length);
    }, 3500);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          if (projetsRef.current) {
            counterUp(projetsRef.current, { duration: 2000, delay: 16 });
          }
          if (competencesRef.current) {
            counterUp(competencesRef.current, { duration: 2000, delay: 16 });
          }
        }
      },
      { threshold: 0.3 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);

    return () => {
      clearInterval(roleInterval);
      clearInterval(searchInterval);
      observer.disconnect();
    };
  }, [hasAnimated]);

  const renderTagline = () => {
    const tagline = data.tagline || "De l'idée au projet, du potentiel à l'opportunité";
    if (tagline.includes("l'opportunité")) {
      const parts = tagline.split("l'opportunité");
      return (
        <>
          {parts[0]}<span className="text-accent italic font-semibold animate-pulse">l'opportunité</span>{parts[1] || ""}
        </>
      );
    }
    return tagline;
  };

  return (
    <section ref={sectionRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[hsl(215,25%,13%)] via-[hsl(215,25%,18%)] to-[hsl(215,25%,13%)] z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(239,68,68,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(239,68,68,0.05),transparent_50%)]" />
      </div>

      {/* Floating dots animation */}
      <FloatingDots color="239, 68, 68" opacity={0.5} density={50} />

      {/* Top navigation bar */}
      <div className="absolute top-0 left-0 right-0 border-b border-white/10 z-20">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {data.schoolLogoUrl ? (
                <img src={data.schoolLogoUrl} alt={data.schoolName || "École"} className="w-9 h-9 rounded-full object-cover bg-white" />
              ) : (
                <div className="w-9 h-9 bg-accent rounded-full flex items-center justify-center font-bold text-xs text-white">
                  {data.name ? data.name.split(" ").map(n => n[0]).join("").slice(0, 2) : "SL"}
                </div>
              )}
              <div>
                <p className="font-semibold text-sm text-white">{data.name?.split(" ").slice(0, 2).join(" ") || "Votre Nom"}</p>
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
      <div className="container mx-auto px-4 py-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6 text-white"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <Badge className="bg-accent/20 backdrop-blur-sm text-white border-accent/30 px-4 py-2 text-sm font-medium rounded-full">
                PortCV Étudiant Professionnel
              </Badge>
            </motion.div>

            {/* Name - Large uppercase like premium */}
            <h2 className="text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-extrabold leading-none tracking-tight uppercase">
              {data.name || "VOTRE NOM"}
            </h2>

            {/* Tagline */}
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-semibold leading-tight">
              {renderTagline()}
            </h1>

            {/* Animated status info */}
            <div className="text-lg md:text-xl text-gray-200 space-y-2">
              <p className="flex items-center gap-2 flex-wrap">
                Étudiant en{" "}
                <motion.span
                  key={currentRole}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-block min-w-[200px] text-accent font-semibold"
                >
                  {data.title || roles[currentRole]}
                </motion.span>
              </p>
              <p className="flex items-center gap-2 flex-wrap">
                Recherche{" "}
                <motion.span
                  key={currentSearch}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-block min-w-[180px] font-semibold text-white"
                >
                  {data.status || searchTypes[currentSearch]}
                </motion.span>
              </p>
            </div>

            {/* Description */}
            <p className="text-lg text-gray-300 leading-relaxed max-w-xl pb-8">
              {data.description ||
                "Étudiant passionné et déterminé, je transforme mes compétences académiques en solutions concrètes avec une vision claire : contribuer à des projets innovants et développer mon expertise professionnelle."}
            </p>
          </motion.div>

          {/* Right - Photo with floating badges */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex justify-center lg:justify-end"
          >
            <div className="relative scale-[0.85]">
              <div className="absolute inset-0 bg-gradient-to-tr from-accent/30 to-transparent rounded-3xl blur-3xl" />
              <div className="relative bg-white/10 backdrop-blur-md rounded-3xl p-2 border border-white/20 shadow-2xl">
                <div className="w-72 h-80 md:w-[340px] md:h-[420px] lg:w-[380px] lg:h-[460px] rounded-2xl overflow-hidden">
                  {data.photoUrl ? (
                    <img
                      src={data.photoUrl}
                      alt={data.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-white/5 to-white/10 flex items-center justify-center">
                      <User className="w-24 h-24 text-white/15" />
                    </div>
                  )}
                </div>
              </div>

              {/* Floating badge - Projects (WHITE) - top right */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                className="absolute -top-6 -right-6 bg-white rounded-2xl px-6 py-3 shadow-xl animate-[float_3s_ease-in-out_infinite] z-20"
              >
                <div className="text-center">
                  <div ref={projetsRef} className="text-3xl font-bold text-foreground">{data.stats?.projects || 12}+</div>
                  <div className="text-sm text-muted-foreground">Projets</div>
                </div>
              </motion.div>

              {/* Floating badge - Skills (ACCENT GRADIENT) - bottom left */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.7, type: "spring", stiffness: 200 }}
                className="absolute -bottom-6 -left-6 bg-accent rounded-2xl px-6 py-3 shadow-xl animate-[float_3s_ease-in-out_infinite] z-20"
                style={{ animationDelay: "1s" }}
              >
                <div className="text-center">
                  <div ref={competencesRef} className="text-3xl font-bold text-white">{data.stats?.skills || 15}+</div>
                  <div className="text-sm text-white/90">Compétences</div>
                </div>
              </motion.div>

              {/* School logo badge - bottom right */}
              {data.schoolLogoUrl && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.9, type: "spring", stiffness: 200 }}
                  className="absolute -bottom-4 -right-4 bg-white rounded-xl p-2 shadow-xl z-20"
                >
                  <img
                    src={data.schoolLogoUrl}
                    alt={data.schoolName || "École"}
                    className="w-12 h-12 object-contain rounded-lg"
                  />
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Wave divider */}
      <div className="absolute bottom-0 left-0 right-0 z-10">
        <svg className="w-full h-24 fill-background" viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" />
        </svg>
      </div>
    </section>
  );
};

export default HeroSection;
