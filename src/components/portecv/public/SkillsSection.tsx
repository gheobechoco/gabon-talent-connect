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
    name: "Commerce et vente",
    percentage: 54,
    count: 5,
    color: "bg-blue-500",
    icon: <ShoppingCart className="w-8 h-8 text-white" />,
  },
  {
    id: "B2",
    name: "Logistique et distribution",
    percentage: 47,
    count: 3,
    color: "bg-green-500",
    icon: <Truck className="w-8 h-8 text-white" />,
  },
  {
    id: "B3",
    name: "Marketing et communication",
    percentage: 65,
    count: 3,
    color: "bg-purple-500",
    icon: <MessageSquare className="w-8 h-8 text-white" />,
  },
  {
    id: "B4",
    name: "Informatique et numérique",
    percentage: 79,
    count: 3,
    color: "bg-orange-500",
    icon: <Monitor className="w-8 h-8 text-white" />,
  },
  {
    id: "B5",
    name: "Droit et gestion",
    percentage: 55,
    count: 2,
    color: "bg-slate-700",
    icon: <Briefcase className="w-8 h-8 text-white" />,
  },
];

const SkillsSection = ({ data }: SkillsSectionProps) => {
  const [selectedDomain, setSelectedDomain] = useState<string>("all");
  const domains = data?.domains?.length ? data.domains : defaultDomains;

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-foreground mb-4">
            Compétences professionnelles
          </h2>
          <p className="text-lg text-muted-foreground">
            Compétences opérationnelles validées par des preuves concrètes
          </p>
        </motion.div>

        {/* Profile summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6 mb-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-xs uppercase text-muted-foreground tracking-wider mb-2">
                  Profil
                </p>
                <div className="flex items-center justify-center gap-2">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  <span className="font-semibold">
                    {data?.profile?.type || "Étudiant"} –{" "}
                    {data?.profile?.field || "Commerce"}
                  </span>
                </div>
              </div>

              <div className="text-center">
                <p className="text-xs uppercase text-muted-foreground tracking-wider mb-2">
                  Disponibilité
                </p>
                <div className="flex items-center justify-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  <span className="font-semibold">
                    {data?.profile?.availability || "Stage / Contrat junior"}
                  </span>
                </div>
              </div>

              <div className="text-center">
                <p className="text-xs uppercase text-muted-foreground tracking-wider mb-2">
                  Niveau global
                </p>
                <div className="flex items-center justify-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  <span className="font-semibold">
                    Opérationnel ({data?.profile?.level || 60} %)
                  </span>
                </div>
              </div>

              <div className="text-center">
                <p className="text-xs uppercase text-muted-foreground tracking-wider mb-2">
                  Expérience
                </p>
                <div className="flex items-center justify-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  <span className="font-semibold">
                    {data?.profile?.experience || "+12 mois cumulés"}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Domain filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="flex justify-center mb-8"
        >
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-3">
              Filtrer par domaine professionnel
            </p>
            <Select value={selectedDomain} onValueChange={setSelectedDomain}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Tous les domaines" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">⚡ Tous les domaines</SelectItem>
                {domains.map((domain) => (
                  <SelectItem key={domain.id} value={domain.id}>
                    {domain.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Domain cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {domains
            .filter((d) => selectedDomain === "all" || d.id === selectedDomain)
            .map((domain, index) => (
              <motion.div
                key={domain.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 * index }}
              >
                <Card className="p-6 text-center hover:shadow-lg transition-shadow relative">
                  {/* Certification badge */}
                  {domain.percentage >= 70 && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">👤</span>
                    </div>
                  )}

                  {/* Icon */}
                  <div
                    className={`w-16 h-16 ${domain.color} rounded-xl mx-auto mb-4 flex items-center justify-center`}
                  >
                    {domain.icon}
                  </div>

                  {/* Domain name */}
                  <h3 className="font-semibold text-sm mb-2">{domain.name}</h3>

                  {/* Stats */}
                  <p className="text-sm">
                    <span
                      className={`font-bold ${
                        domain.percentage >= 70
                          ? "text-green-600"
                          : domain.percentage >= 50
                          ? "text-blue-600"
                          : "text-orange-600"
                      }`}
                    >
                      {domain.percentage} %
                    </span>
                    <span className="text-muted-foreground ml-2">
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
