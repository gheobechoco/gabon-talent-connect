import heroImage from "@/assets/student-hero.jpg";
import { useEffect, useRef, useState } from "react";
import counterUp from "counterup2";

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

export default function Hero() {
  const [currentRole, setCurrentRole] = useState(0);
  const [currentSearch, setCurrentSearch] = useState(0);

  // Ajout refs pour les badges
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

    const observer = new window.IntersectionObserver(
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
    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }
    return () => {
      clearInterval(roleInterval);
      clearInterval(searchInterval);
      observer.disconnect();
    };
  }, [hasAnimated]);

  return (
    <section ref={sectionRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background with gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary-light to-primary z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(239,68,68,0.1),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(239,68,68,0.05),transparent_50%)]"></div>
      </div>

      <div className="container mx-auto px-4 py-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-6 animate-fade-in text-white">
            <div className="inline-block">
              <span className="bg-accent/20 backdrop-blur-sm text-accent-light px-4 py-2 rounded-full text-sm font-medium border border-accent/30">
                PortCV Étudiant Professionnel
              </span>
            </div>

            {/* Nom en priorité maximale */}
            <h2 className="text-6xl lg:text-8xl font-extrabold leading-none mb-2">
              SERGENT LAZARE PRINCE
            </h2>

            {/* Titre accrocheur */}
            <h1 className="text-3xl lg:text-4xl font-semibold leading-tight mb-4">
              De l'idée au projet, du potentiel à{" "}
              <span className="text-accent animate-glow">l'opportunité</span>
            </h1>

            {/* Statut */}
            <div className="text-xl lg:text-2xl text-gray-200 space-y-2 mb-6">
              <p className="flex items-center gap-2 flex-wrap">
                Étudiant en{" "}
                <span className="inline-block min-w-[200px] text-accent font-semibold transition-all duration-500">
                  {roles[currentRole]}
                </span>
              </p>
              <p className="flex items-center gap-2 flex-wrap">
                Recherche{" "}
                <span className="inline-block min-w-[180px] text-accent-light font-semibold transition-all duration-500">
                  {searchTypes[currentSearch]}
                </span>
              </p>
            </div>

            {/* Description */}
            <p className="text-lg text-gray-300 leading-relaxed max-w-xl pb-16">
              Étudiant passionné et déterminé, je transforme mes compétences académiques 
              en solutions concrètes avec une vision claire : contribuer à des projets 
              innovants et développer mon expertise professionnelle.
            </p>
          </div>

          {/* Right Image - Réduite de 15% */}
          <div className="relative animate-scale-in scale-[0.85]">
            <div className="absolute inset-0 bg-gradient-to-tr from-accent/30 to-transparent rounded-3xl blur-3xl"></div>
            <div className="relative bg-white/10 backdrop-blur-md rounded-3xl p-2 border border-white/20 shadow-2xl">
              <img
                src={heroImage}
                alt="Jean Louis Nguema - Student professional portrait"
                className="w-full h-auto rounded-2xl shadow-xl"
              />
            </div>
            {/* Floating badges */}
            <div className="absolute -top-6 -right-6 bg-white rounded-2xl px-6 py-3 shadow-xl animate-float">
              <div className="text-center">
                <div ref={projetsRef} className="text-3xl font-bold text-primary">12+</div>
                <div className="text-sm text-muted-foreground">Projets</div>
              </div>
            </div>
            <div className="absolute -bottom-6 -left-6 bg-accent rounded-2xl px-6 py-3 shadow-accent animate-float" style={{ animationDelay: "1s" }}>
              <div className="text-center">
                <div ref={competencesRef} className="text-3xl font-bold text-white">15+</div>
                <div className="text-sm text-white/90">Compétences</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Wave divider */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg className="w-full h-24 fill-background" viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"></path>
        </svg>
      </div>
    </section>
  );
}
