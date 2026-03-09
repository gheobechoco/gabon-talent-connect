import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  ShoppingCart, Truck, MessageSquare, Monitor, Briefcase,
  GraduationCap, Calendar, BarChart3, Clock, Zap, FileText, ChevronLeft, ChevronRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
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

const domainConfig: Record<string, { icon: typeof Monitor; bgColor: string }> = {
  "Commerce & Vente": { icon: ShoppingCart, bgColor: "from-orange-400 to-orange-500" },
  "Logistique & Distribution": { icon: Truck, bgColor: "from-blue-500 to-blue-600" },
  "Marketing & Communication": { icon: MessageSquare, bgColor: "from-fuchsia-400 to-fuchsia-500" },
  "Informatique & Numérique": { icon: Monitor, bgColor: "from-teal-400 to-cyan-500" },
  "Droit & Gestion": { icon: Briefcase, bgColor: "from-purple-400 to-purple-500" },
};

const defaultDomains: Domain[] = [
  { id: "B1", name: "Commerce & Vente", percentage: 54, count: 5, color: "from-orange-400 to-orange-500", icon: <ShoppingCart className="w-8 h-8 text-white" /> },
  { id: "B2", name: "Logistique & Distribution", percentage: 47, count: 3, color: "from-blue-500 to-blue-600", icon: <Truck className="w-8 h-8 text-white" /> },
  { id: "B3", name: "Marketing & Communication", percentage: 65, count: 3, color: "from-fuchsia-400 to-fuchsia-500", icon: <MessageSquare className="w-8 h-8 text-white" /> },
  { id: "B4", name: "Informatique & Numérique", percentage: 79, count: 3, color: "from-teal-400 to-cyan-500", icon: <Monitor className="w-8 h-8 text-white" /> },
  { id: "B5", name: "Droit & Gestion", percentage: 55, count: 2, color: "from-purple-400 to-purple-500", icon: <Briefcase className="w-8 h-8 text-white" /> },
];

const SkillsSection = ({ data }: SkillsSectionProps) => {
  const [selectedDomain, setSelectedDomain] = useState<string>("all");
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

  return (
    <section className="py-16 bg-muted/30 relative overflow-hidden">
      {/* Decorative dots */}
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
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            Mes Domaines de Compétences
          </h2>
          <p className="text-lg text-muted-foreground">
            Un profil polyvalent alliant maîtrise digitale et expériences terrain
          </p>
        </motion.div>

        {/* Profile summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-6 mb-8 bg-card shadow-sm">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-xs uppercase text-muted-foreground tracking-wider mb-2">Profil</p>
                <div className="flex items-center justify-center gap-2">
                  <GraduationCap className="w-5 h-5 text-accent" />
                  <span className="font-semibold text-foreground text-sm">
                    {data?.profile?.type || "Étudiant"} – {data?.profile?.field || "Commerce"}
                  </span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-xs uppercase text-muted-foreground tracking-wider mb-2">Disponibilité</p>
                <div className="flex items-center justify-center gap-2">
                  <Calendar className="w-5 h-5 text-accent" />
                  <span className="font-semibold text-foreground text-sm">
                    {data?.profile?.availability || "Stage / Contrat junior"}
                  </span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-xs uppercase text-muted-foreground tracking-wider mb-2">Niveau global</p>
                <div className="flex items-center justify-center gap-2">
                  <BarChart3 className="w-5 h-5 text-accent" />
                  <span className="font-semibold text-foreground text-sm">
                    Opérationnel ({data?.profile?.level || 60}%)
                  </span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-xs uppercase text-muted-foreground tracking-wider mb-2">Expérience</p>
                <div className="flex items-center justify-center gap-2">
                  <Clock className="w-5 h-5 text-accent" />
                  <span className="font-semibold text-foreground text-sm">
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
            <p className="text-sm text-accent mb-3 font-medium">
              Filtrer par domaine professionnel
            </p>
            <Select value={selectedDomain} onValueChange={setSelectedDomain}>
              <SelectTrigger className="w-72 bg-card">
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

        {/* Domain cards grid */}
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
              >
                <Card className="p-6 text-center hover:shadow-xl transition-all duration-300 relative bg-card group cursor-pointer">
                  {/* Certification badge */}
                  {domain.percentage >= 60 && (
                    <div className="absolute -top-2 -right-2 w-7 h-7 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-md border-2 border-background z-10">
                      <span className="text-white text-[10px] font-bold">✓</span>
                    </div>
                  )}

                  {/* Document icon top right */}
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <FileText className="w-4 h-4 text-muted-foreground" />
                  </div>

                  {/* Icon with gradient */}
                  <div className={`w-16 h-16 bg-gradient-to-br ${color} rounded-xl mx-auto mb-4 flex items-center justify-center shadow-lg`}>
                    {domain.icon || <Briefcase className="w-8 h-8 text-white" />}
                  </div>

                  <h3 className="font-semibold text-sm text-foreground mb-3 leading-tight">{domain.name}</h3>

                  <p className="text-sm">
                    <span className={`font-bold text-lg ${
                      domain.percentage >= 70 ? "text-green-600"
                        : domain.percentage >= 50 ? "text-accent"
                        : "text-orange-500"
                    }`}>
                      {domain.percentage}%
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {domain.count} compétences
                  </p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;
