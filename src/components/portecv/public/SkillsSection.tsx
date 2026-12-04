import { useState, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import {
  ShoppingCart, Truck, MessageSquare, Monitor, Briefcase,
  GraduationCap, Calendar, BarChart3, Clock, LayoutGrid, FileText, ChevronLeft, ChevronRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import DomainDetailModal, { type DomainDetail } from "./DomainDetailModal";

interface Domain {
  id: string;
  name: string;
  percentage: number;
  count: number;
  color: string;
  icon: React.ReactNode;
  skills?: Array<{ name: string; description: string; level: string; score: number; tags: string[] }>;
  proofs?: Array<{ title: string; type: string; date: string; description: string }>;
  testimonials?: Array<{ author: string; role: string; avatar: string; content: string }>;
}

interface SkillsSectionProps {
  data: {
    profile: {
      type: string;
      field: string;
      availability: string;
      level: number;
      experience: string;
    };
    domains: Domain[];
  };
}

const domainConfig: Record<string, { icon: typeof Monitor; bgColor: string }> = {
  "Commerce & Vente": { icon: ShoppingCart, bgColor: "from-orange-400 to-orange-500" },
  "Logistique & Distribution": { icon: Truck, bgColor: "from-blue-500 to-blue-600" },
  "Marketing & Communication": { icon: MessageSquare, bgColor: "from-fuchsia-400 to-fuchsia-500" },
  "Informatique": { icon: Monitor, bgColor: "from-teal-400 to-cyan-500" },
  "Droit & Gestion": { icon: Briefcase, bgColor: "from-purple-400 to-purple-500" },
};

const defaultDomains: Domain[] = [
  {
    id: "B1", name: "Commerce & Vente", percentage: 54, count: 5, color: "from-orange-400 to-orange-500",
    icon: <ShoppingCart className="w-8 h-8 text-white" />,
    skills: [
      { name: "Prospection", description: "Démarchage terrain et téléphonique", level: "Opérationnel", score: 60, tags: ["📚 Formation", "🏢 Stage"] },
      { name: "Négociation", description: "Conduite d'entretien de vente", level: "Opérationnel", score: 50, tags: ["📚 Formation"] },
    ],
    proofs: [{ title: "Attestation stage CECA", type: "Attestation", date: "2023", description: "" }],
    testimonials: [
      { author: "Paul Mouele", role: "Directeur Commercial, CECA", avatar: "https://images.unsplash.com/photo-1605980776566-0486c3ac7617?w=100&h=100&fit=crop&crop=faces&q=80&auto=format", content: "Excellente capacité de persuasion et sens du client remarquable pour un stagiaire." },
    ],
  },
  {
    id: "B2", name: "Logistique & Distribution", percentage: 47, count: 3, color: "from-blue-500 to-blue-600",
    icon: <Truck className="w-8 h-8 text-white" />,
    skills: [
      { name: "Gestion de stock", description: "Inventaire et suivi", level: "Débutant", score: 40, tags: ["📚 Formation"] },
      { name: "Coordination logistique", description: "Planification et coordination", level: "Opérationnel", score: 55, tags: ["📚 Formation", "📁 1 projets"] },
      { name: "Suivi des commandes", description: "Traçabilité et reporting", level: "Opérationnel", score: 50, tags: ["📚 Formation"] },
    ],
    proofs: [
      { title: "Gestion des stocks", type: "Formation", date: "2023", description: "CECAGabonDistribution" },
      { title: "Coordination logistique", type: "Formation", date: "2023", description: "CECAGabonDistribution" },
      { title: "Suivi des commandes", type: "Formation", date: "2023", description: "CECAGabonDistribution" },
    ],
    testimonials: [],
  },
  {
    id: "B3", name: "Marketing & Communication", percentage: 65, count: 3, color: "from-fuchsia-400 to-fuchsia-500",
    icon: <MessageSquare className="w-8 h-8 text-white" />,
    skills: [
      { name: "Community Management", description: "Animation réseaux sociaux", level: "Avancé", score: 75, tags: ["📚 Formation", "📁 1 projets"] },
      { name: "Stratégie digitale", description: "Élaboration de plan marketing digital", level: "Opérationnel", score: 55, tags: ["📚 Formation"] },
    ],
    proofs: [],
    testimonials: [],
  },
  {
    id: "B4", name: "Informatique & Bureautique", percentage: 79, count: 6, color: "from-teal-400 to-cyan-500",
    icon: <Monitor className="w-8 h-8 text-white" />,
    skills: [
      { name: "Word", description: "Rapports, mémoires, mise en forme professionnelle", level: "Opérationnel", score: 50, tags: ["📚 Formation"] },
      { name: "Excel", description: "Tableaux croisés dynamiques, formules, analyse de données", level: "Opérationnel", score: 100, tags: ["📚 Formation", "🏢 Stage", "📁 1 projets"] },
      { name: "PowerPoint", description: "Présentations professionnelles et visuelles", level: "Avancé", score: 80, tags: ["📚 Formation"] },
    ],
    proofs: [{ title: "Certification Microsoft Office", type: "Certificat", date: "2024", description: "" }],
    testimonials: [
      { author: "Sophie Nzé", role: "Professeur, Sup de Com", avatar: "https://images.unsplash.com/photo-1530785602389-07594beb8b73?w=100&h=100&fit=crop&crop=faces&q=80&auto=format", content: "Maîtrise exceptionnelle des outils bureautiques, toujours prête à aider ses camarades." },
      { author: "Marc Obiang", role: "Consultant IT", avatar: "https://images.unsplash.com/photo-1595211877493-41a4e5f236b3?w=100&h=100&fit=crop&crop=faces&q=80&auto=format", content: "Capacité d'apprentissage rapide et bonne compréhension des enjeux numériques." },
      { author: "Alice Bongo", role: "RH, Assala Energy", avatar: "https://images.unsplash.com/photo-1561406636-b80293969660?w=100&h=100&fit=crop&crop=faces&q=80&auto=format", content: "Proactive et méthodique dans l'utilisation des outils de gestion." },
    ],
  },
  {
    id: "B5", name: "Droit & Gestion", percentage: 55, count: 2, color: "from-purple-400 to-purple-500",
    icon: <Briefcase className="w-8 h-8 text-white" />,
    skills: [
      { name: "Droit commercial", description: "Bases du droit des affaires", level: "Débutant", score: 45, tags: ["📚 Formation"] },
      { name: "Comptabilité", description: "Principes comptables et bilan", level: "Opérationnel", score: 65, tags: ["📚 Formation", "🏢 Stage"] },
    ],
    proofs: [],
    testimonials: [],
  },
];

const SkillsSection = ({ data }: SkillsSectionProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedDomain, setSelectedDomain] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<DomainDetail | null>(null);

  const domains = data?.domains?.length ? data.domains : defaultDomains;

  const getDomainColor = (domain: Domain) => {
    if (domain.color?.includes("from-")) return domain.color;
    const config = Object.entries(domainConfig).find(([key]) => domain.name.includes(key));
    return config ? config[1].bgColor : "from-blue-400 to-blue-500";
  };

  const filteredDomains = useMemo(() => {
    if (selectedDomain === "all") return domains;
    return domains.filter(d => d.id === selectedDomain);
  }, [selectedDomain, domains]);

  const openDomainModal = (domain: Domain) => {
    const detail: DomainDetail = {
      id: domain.id,
      name: domain.name,
      percentage: domain.percentage,
      count: domain.count,
      color: getDomainColor(domain),
      skills: domain.skills || [
        { name: domain.name, description: "Compétence principale", level: "Opérationnel", score: domain.percentage, tags: ["📚 Formation"] },
      ],
      proofs: domain.proofs || [],
      testimonials: domain.testimonials || [],
    };
    setSelectedDetail(detail);
    setModalOpen(true);
  };

  return (
    <section className="py-16 bg-muted/30 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 bg-accent/15 rounded-full"
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
            animate={{ opacity: [0.1, 0.3, 0.1] }}
            transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">Mes Domaines de Compétences</h2>
          <p className="text-lg text-muted-foreground">Un profil polyvalent alliant maîtrise digitale et expériences terrain</p>
        </motion.div>

        {/* Profile summary */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}>
          <Card className="p-6 mb-8 bg-card shadow-sm">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { label: "Profil", icon: GraduationCap, value: `${data?.profile?.type || "Étudiant"} – ${data?.profile?.field || "Commerce"}` },
                { label: "Disponibilité", icon: Calendar, value: data?.profile?.availability || "Stage / Contrat junior" },
                { label: "Niveau global", icon: BarChart3, value: `Opérationnel (${data?.profile?.level || 60}%)` },
                { label: "Expérience", icon: Clock, value: data?.profile?.experience || "+12 mois cumulés" },
              ].map((item, i) => (
                <div key={i} className="text-center">
                  <p className="text-xs uppercase text-muted-foreground tracking-wider mb-2">{item.label}</p>
                  <div className="flex items-center justify-center gap-2">
                    <item.icon className="w-5 h-5 text-accent" />
                    <span className="font-semibold text-foreground text-sm">{item.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Filter */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="mb-8">
          <p className="text-sm text-accent mb-3 font-medium text-center">Filtrer par domaine professionnel</p>
          <div className="flex items-center gap-2 max-w-4xl mx-auto">
            <button
              type="button"
              aria-label="Défiler les domaines vers la gauche"
              onClick={() => scrollRef.current?.scrollBy({ left: -300, behavior: "smooth" })}
              className="shrink-0 w-9 h-9 rounded-full bg-card border border-border flex items-center justify-center text-foreground hover:bg-accent hover:text-accent-foreground transition-colors shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div
              ref={scrollRef}
              className="flex gap-2 overflow-x-auto scroll-smooth px-1 py-1 flex-1 min-w-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              <button
                type="button"
                onClick={() => setSelectedDomain("all")}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                  selectedDomain === "all"
                    ? "bg-accent text-accent-foreground shadow-md scale-105"
                    : "bg-card border border-border text-foreground hover:border-accent hover:text-accent"
                }`}
              >
                <LayoutGrid className="w-4 h-4" /> Tous les domaines
              </button>
              {domains.map((domain) => {
                const color = getDomainColor(domain);
                const active = selectedDomain === domain.id;
                return (
                  <button
                    key={domain.id}
                    type="button"
                    onClick={() => setSelectedDomain(active ? "all" : domain.id)}
                    className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                      active
                        ? `bg-gradient-to-r ${color} text-white shadow-md scale-105`
                        : "bg-card border border-border text-foreground hover:border-accent hover:text-accent"
                    }`}
                  >
                    {domain.name}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              aria-label="Défiler les domaines vers la droite"
              onClick={() => scrollRef.current?.scrollBy({ left: 300, behavior: "smooth" })}
              className="shrink-0 w-9 h-9 rounded-full bg-card border border-border flex items-center justify-center text-foreground hover:bg-accent hover:text-accent-foreground transition-colors shadow-sm"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* Domain cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {filteredDomains.map((domain, index) => {
            const color = getDomainColor(domain);
            return (
              <motion.div
                key={domain.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.05 * index }}
                whileHover={{ y: -6, scale: 1.02 }}
                onClick={() => openDomainModal(domain)}
              >
                <Card className="p-6 text-center hover:shadow-xl transition-all duration-300 relative bg-card group cursor-pointer">
                  {domain.percentage >= 60 && (
                    <div className="absolute -top-2 -right-2 w-7 h-7 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-md border-2 border-background z-10">
                      <span className="text-white text-[10px] font-bold">✓</span>
                    </div>
                  )}
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className={`w-16 h-16 bg-gradient-to-br ${color} rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg`}>
                    {domain.icon || <Briefcase className="w-8 h-8 text-white" />}
                  </div>
                  <h3 className="font-semibold text-sm text-foreground mb-3 leading-tight">{domain.name}</h3>
                  <p className="text-sm">
                    <span className={`font-bold text-lg ${domain.percentage >= 70 ? "text-green-600" : domain.percentage >= 50 ? "text-accent" : "text-orange-500"}`}>
                      {domain.percentage}%
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{domain.count} compétences</p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      <DomainDetailModal domain={selectedDetail} open={modalOpen} onOpenChange={setModalOpen} />
    </section>
  );
};

export default SkillsSection;
