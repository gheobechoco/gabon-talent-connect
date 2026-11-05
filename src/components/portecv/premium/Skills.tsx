import { Monitor, Briefcase, ShoppingCart, MessageSquare, Truck, FileText, Zap } from "lucide-react";
import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import counterUp from "counterup2";
import FloatingDots from "./FloatingDots";
import { calculateAllLevels } from "./skillsUtils";
import DomaineModal from "./skills/DomaineModal";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const defaultExperiences = [
  {
    title: "Restaurant Chez Maman Gabonaise",
    role: "Serveur & Gestion de Salle",
    period: "Étés 2022-2023",
    skills: [
      { name: "Gestion de Flux Clients", level: 90 },
      { name: "Service Client Premium", level: 92 },
      { name: "Travail en Équipe Coordonné", level: 88 },
    ],
    result: "+15% de pourboires",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=250&fit=crop",
  },
  {
    title: "CECA Gabon Distribution",
    role: "Assistant Commercial",
    period: "Stage Juin-Août 2023",
    skills: [
      { name: "Prospection Téléphonique", level: 80 },
      { name: "Gestion de Portefeuille Clients", level: 75 },
      { name: "Préparation de Devis", level: 82 },
    ],
    result: "24% de taux de conversion",
    image: "https://images.unsplash.com/photo-1556761175-4b46a572b786?w=400&h=250&fit=crop",
  },
  {
    title: "Événementiel Sup de Com",
    role: "Responsable Logistique",
    period: "Année 2023-2024",
    skills: [
      { name: "Organisation d'Événements", level: 85 },
      { name: "Gestion de Budget", level: 78 },
      { name: "Négociation Fournisseurs", level: 80 },
    ],
    result: "15% d'économie sur budget",
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=250&fit=crop",
  },
];

// Configuration des icônes et couleurs pour chaque domaine
const domainConfig: Record<string, { icon: React.ElementType; bgColor: string; iconColor: string }> = {
  "Informatique & Bureautique": { icon: Monitor, bgColor: "bg-blue-500", iconColor: "text-white" },
  "Droit & Gestion": { icon: Briefcase, bgColor: "bg-purple-500", iconColor: "text-white" },
  "Commerce & Vente": { icon: ShoppingCart, bgColor: "bg-orange-500", iconColor: "text-white" },
  "Logistique & Distribution": { icon: Truck, bgColor: "bg-blue-600", iconColor: "text-white" },
  "Marketing & Communication": { icon: MessageSquare, bgColor: "bg-fuchsia-500", iconColor: "text-white" },
};

function AnimatedPercent({ value, trigger }: { value: number; trigger: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (trigger && ref.current) {
      counterUp(ref.current, { duration: 2000, delay: 16 });
    }
  }, [trigger, value]);

  return <span ref={ref}>{value}</span>;
}

export interface PremiumExperience { title: string; role: string; period: string; result?: string; image?: string; skills?: { name: string; level: number }[] }
export interface PremiumDomain { name: string; subdomains: { name: string; skills: { name: string; description?: string; level?: number; certification?: boolean; evidence?: string[] }[] }[] }

const expImages = [
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=250&fit=crop",
  "https://images.unsplash.com/photo-1556761175-4b46a572b786?w=400&h=250&fit=crop",
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&h=250&fit=crop",
];

export default function Skills({ domains, experiences: expInput }: { domains?: PremiumDomain[]; experiences?: PremiumExperience[] }) {
  const experiences = (expInput && expInput.length ? expInput : defaultExperiences).map((e, i) => ({ ...e, image: e.image || expImages[i % expImages.length] }));
  const sectionRef = useRef<HTMLDivElement>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  const calculatedDomains = useMemo(() => (domains && domains.length ? (domains as any) : calculateAllLevels()), [domains]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState<typeof calculatedDomains[0] | null>(null);
  
  // Carousel APIs pour navigation
  const [domainsApi, setDomainsApi] = useState<CarouselApi>();
  const [experiencesApi, setExperiencesApi] = useState<CarouselApi>();
  const [selectedFilter, setSelectedFilter] = useState("all");

  const openDomainModal = (domain: typeof calculatedDomains[0]) => {
    setSelectedDomain(domain);
    setModalOpen(true);
  };

  // Calculer le niveau moyen d'un domaine
  const getDomainLevel = (domain: typeof calculatedDomains[0]) => {
    const allSkills = domain.subdomains.flatMap(sub => sub.skills);
    if (allSkills.length === 0) return 0;
    const sum = allSkills.reduce((acc, skill) => acc + ((skill as any).level ?? 0), 0);
    return Math.round(sum / allSkills.length);
  };

  // Compter les compétences d'un domaine
  const getSkillCount = (domain: typeof calculatedDomains[0]) => {
    return domain.subdomains.reduce((acc, sub) => acc + sub.skills.length, 0);
  };

  // Filtrer les domaines
  const filteredDomains = useMemo(() => {
    if (selectedFilter === "all") return calculatedDomains;
    return calculatedDomains.filter((_, i) => i === parseInt(selectedFilter));
  }, [selectedFilter, calculatedDomains]);

  useEffect(() => {
    const observer = new window.IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated) {
          setHasAnimated(true);
        }
      },
      { threshold: 0.3 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [hasAnimated]);

  return (
    <section ref={sectionRef} className="py-20 bg-muted/30 relative overflow-hidden">
      <FloatingDots />
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16 space-y-4 animate-fade-in">
          <h2 className="text-4xl lg:text-5xl font-bold text-primary">
            Mes Domaines de Compétences
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Un profil polyvalent alliant maîtrise digitale et expériences terrain
          </p>
        </div>

        {/* Filtre par domaine professionnel */}
        <div className="flex flex-col items-center mb-8">
          <p className="text-sm font-medium text-accent mb-2">Filtrer par domaine professionnel</p>
          <Select value={selectedFilter} onValueChange={setSelectedFilter}>
            <SelectTrigger className="w-full max-w-md">
              <Zap className="h-4 w-4 mr-2 text-accent" />
              <SelectValue placeholder="Tous les domaines" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                <span className="flex items-center gap-2">
                  <Zap className="h-4 w-4" />
                  Tous les domaines
                </span>
              </SelectItem>
              {calculatedDomains.map((domain, index) => {
                const config = (domainConfig[domain.name] || Object.values(domainConfig)[index % Object.values(domainConfig).length]);
                const IconComponent = config.icon;
                return (
                  <SelectItem key={index} value={String(index)}>
                    <span className="flex items-center gap-2">
                      <IconComponent className="h-4 w-4" />
                      {domain.name}
                    </span>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>

        {/* Carousel des domaines de compétences */}
        <div className="max-w-5xl mx-auto mb-20 px-12">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            setApi={setDomainsApi}
            className="w-full"
          >
            <CarouselContent>
              {filteredDomains.map((domain, index) => {
                const config = (domainConfig[domain.name] || Object.values(domainConfig)[index % Object.values(domainConfig).length]);
                const IconComponent = config.icon;
                const level = getDomainLevel(domain);
                const skillCount = getSkillCount(domain);

                return (
                  <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                    <div className="h-full p-1">
                      <div
                        onClick={() => openDomainModal(domain)}
                        className="group bg-card border border-border rounded-2xl p-6 hover:shadow-xl hover:border-accent/30 transition-all duration-300 cursor-pointer relative h-full"
                      >
                        {/* Badge document en haut à droite */}
                        <div className="absolute top-4 right-4">
                          <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                            <FileText className="h-4 w-4 text-accent" />
                          </div>
                        </div>

                        {/* Icône du domaine */}
                        <div className={`w-20 h-20 ${config.bgColor} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                          <IconComponent className={`h-10 w-10 ${config.iconColor}`} />
                        </div>

                        {/* Nom du domaine */}
                        <h3 className="text-lg font-bold text-foreground mb-3">
                          {domain.name}
                        </h3>

                        {/* Stats */}
                        <div className="flex items-center gap-3 text-sm">
                          <span className="text-accent font-bold">
                            <AnimatedPercent value={level} trigger={hasAnimated} />%
                          </span>
                          <span className="text-muted-foreground">
                            {skillCount} compétences
                          </span>
                        </div>
                      </div>
                    </div>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
            <CarouselPrevious className="-left-12" />
            <CarouselNext className="-right-12" />
          </Carousel>
        </div>

        {/* Section Expériences Professionnelles */}
        <div className="animate-slide-up">
          <h3 className="text-2xl font-bold text-primary flex items-center gap-2 mb-8">
            <div className="p-2 bg-accent/10 rounded-xl">
              <Briefcase className="h-6 w-6 text-accent" />
            </div>
            Expériences Professionnelles
          </h3>
          
          {/* Carousel des expériences */}
          <div className="max-w-5xl mx-auto px-12">
            <Carousel
              opts={{
                align: "start",
                loop: true,
              }}
              setApi={setExperiencesApi}
              className="w-full"
            >
              <CarouselContent>
                {experiences.map((exp, index) => (
                  <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                    <div className="h-full p-1">
                      <div className="relative rounded-xl overflow-hidden group hover:scale-105 transition-transform duration-300 h-64">
                        <img
                          src={exp.image}
                          alt={exp.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/60 to-transparent"></div>
                        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                          <h4 className="font-bold text-lg">{exp.title}</h4>
                          <p className="text-sm text-white/80">{exp.role}</p>
                          <p className="text-xs text-white/60">{exp.period}</p>
                          <div className="pt-2 border-t border-white/20 mt-2">
                            <p className="text-sm font-semibold text-accent">
                              {exp.result ? <>→ Résultat : {exp.result}</> : null}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="-left-12" />
              <CarouselNext className="-right-12" />
            </Carousel>
          </div>
        </div>

        {/* Modal de domaine */}
        <DomaineModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          domain={selectedDomain}
          isRecruiterView={true}
        />
      </div>
    </section>
  );
}
