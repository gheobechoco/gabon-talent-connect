import { useState } from "react";
import { motion } from "framer-motion";
import {
  ShoppingCart,
  Truck,
  MessageSquare,
  Monitor,
  Briefcase,
  GraduationCap,
  Calendar,
  BarChart3,
  Clock,
  Zap,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Domain {
  id: string;
  name: string;
  percentage: number;
  count: number;
  color: string;
  icon: React.ReactNode;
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

const defaultDomains: Domain[] = [
  {
    id: "B1",
    name: "Commerce & Vente",
    percentage: 54,
    count: 5,
    color: "from-orange-400 to-orange-500",
    icon: <ShoppingCart className="w-8 h-8 text-white" />,
  },
  {
    id: "B2",
    name: "Logistique & Distribution",
    percentage: 47,
    count: 3,
    color: "from-green-400 to-green-500",
    icon: <Truck className="w-8 h-8 text-white" />,
  },
  {
    id: "B3",
    name: "Marketing & Communication",
    percentage: 65,
    count: 3,
    color: "from-fuchsia-400 to-purple-500",
    icon: <MessageSquare className="w-8 h-8 text-white" />,
  },
  {
    id: "B4",
    name: "Informatique & Numérique",
    percentage: 79,
    count: 3,
    color: "from-teal-400 to-cyan-500",
    icon: <Monitor className="w-8 h-8 text-white" />,
  },
  {
    id: "B5",
    name: "Droit & Gestion",
    percentage: 55,
    count: 2,
    color: "from-violet-400 to-purple-500",
    icon: <Briefcase className="w-8 h-8 text-white" />,
  },
];

const SkillsSection = ({ data }: SkillsSectionProps) => {
  const [selectedDomain, setSelectedDomain] = useState<string>("all");
  const domains = data?.domains?.length ? data.domains : defaultDomains;

  // Map domain colors for domains that come without gradient
  const getDomainColor = (domain: Domain) => {
    if (domain.color?.includes("from-")) return domain.color;
    const colorMap: Record<string, string> = {
      "bg-blue-500": "from-blue-400 to-blue-500",
      "bg-green-500": "from-green-400 to-green-500",
      "bg-purple-500": "from-fuchsia-400 to-purple-500",
      "bg-orange-500": "from-orange-400 to-orange-500",
      "bg-pink-500": "from-pink-400 to-pink-500",
      "bg-slate-700": "from-violet-400 to-purple-500",
    };
    return colorMap[domain.color] || "from-blue-400 to-blue-500";
  };

  return (
    <section className="py-16 bg-muted/30 relative overflow-hidden">
      {/* Decorative dots */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 bg-primary/20 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{ opacity: [0.1, 0.3, 0.1] }}
            transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Compétences professionnelles
          </h2>
          <p className="text-lg text-muted-foreground">
            Compétences opérationnelles validées par des preuves concrètes
          </p>
        </motion.div>

        {/* Profile summary card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6 mb-8 bg-white shadow-sm">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-xs uppercase text-muted-foreground tracking-wider mb-2">Profil</p>
                <div className="flex items-center justify-center gap-2">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  <span className="font-semibold text-foreground">
                    {data?.profile?.type || "Étudiant"} – {data?.profile?.field || "Commerce"}
                  </span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-xs uppercase text-muted-foreground tracking-wider mb-2">Disponibilité</p>
                <div className="flex items-center justify-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  <span className="font-semibold text-foreground">
                    {data?.profile?.availability || "Stage / Contrat junior"}
                  </span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-xs uppercase text-muted-foreground tracking-wider mb-2">Niveau global</p>
                <div className="flex items-center justify-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  <span className="font-semibold text-foreground">
                    Opérationnel ({data?.profile?.level || 60}%)
                  </span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-xs uppercase text-muted-foreground tracking-wider mb-2">Expérience</p>
                <div className="flex items-center justify-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  <span className="font-semibold text-foreground">
                    {data?.profile?.experience || "+12 mois cumulés"}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Domain filter - matching reference design */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="flex justify-center mb-8"
        >
          <div className="text-center">
            <p className="text-sm text-primary mb-3 font-medium">
              Filtrer par domaine professionnel
            </p>
            <Select value={selectedDomain} onValueChange={setSelectedDomain}>
              <SelectTrigger className="w-72 bg-white">
                <SelectValue placeholder="Tous les domaines" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">
                  <span className="flex items-center gap-2"><Zap className="w-4 h-4" /> Tous les domaines</span>
                </SelectItem>
                {domains.map((domain) => (
                  <SelectItem key={domain.id} value={domain.id}>
                    {domain.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Domain cards - matching reference with gradient icons */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {domains
            .filter((d) => selectedDomain === "all" || d.id === selectedDomain)
            .map((domain, index) => (
              <motion.div
                key={domain.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.05 * index }}
                whileHover={{ y: -4 }}
              >
                <Card className="p-6 text-center hover:shadow-lg transition-all duration-300 relative bg-white">
                  {/* Certification badge */}
                  {domain.percentage >= 60 && (
                    <div className="absolute -top-2 -right-2 w-7 h-7 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center shadow-md border-2 border-white">
                      <span className="text-white text-[10px]">✓</span>
                    </div>
                  )}

                  {/* Icon with gradient background */}
                  <div className={`w-16 h-16 bg-gradient-to-br ${getDomainColor(domain)} rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg`}>
                    {domain.icon || <Briefcase className="w-8 h-8 text-white" />}
                  </div>

                  {/* Domain name */}
                  <h3 className="font-semibold text-sm text-foreground mb-2">{domain.name}</h3>

                  {/* Stats */}
                  <p className="text-sm">
                    <span className={`font-bold ${
                      domain.percentage >= 70 ? "text-green-600"
                        : domain.percentage >= 50 ? "text-primary"
                        : "text-orange-600"
                    }`}>
                      {domain.percentage}%
                    </span>
                    <span className="text-primary ml-2 text-xs">
                      {domain.count} compétences
                    </span>
                  </p>
                </Card>
              </motion.div>
            ))}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
