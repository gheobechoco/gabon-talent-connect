import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Eye, Award, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const certificationByFiliere = [
  { filiere: "Marketing Digital", certifies: 85, total: 120, percentage: 71 },
  { filiere: "Communication", certifies: 72, total: 95, percentage: 76 },
  { filiere: "Gestion", certifies: 45, total: 80, percentage: 56 },
  { filiere: "Informatique", certifies: 38, total: 55, percentage: 69 },
];

const porteCVByLevel = [
  { niveau: "L1", count: 312 },
  { niveau: "L2", count: 287 },
  { niveau: "L3", count: 274 },
  { niveau: "M1", count: 212 },
  { niveau: "M2", count: 162 },
];

const monthlyStats = [
  { mois: "Jan", consultations: 234, certifications: 12 },
  { mois: "Fév", consultations: 289, certifications: 18 },
  { mois: "Mar", consultations: 312, certifications: 22 },
  { mois: "Avr", consultations: 378, certifications: 28 },
  { mois: "Mai", consultations: 421, certifications: 35 },
];

const SchoolStats = () => {
  const maxCount = Math.max(...porteCVByLevel.map((l) => l.count));
  const maxConsultations = Math.max(...monthlyStats.map((m) => m.consultations));

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
                <Eye className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">1,634</p>
                <p className="text-sm text-muted-foreground">Consultations recruteurs</p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <TrendingUp className="w-4 h-4 text-success" />
              <span className="text-success font-medium">+12%</span>
              <span className="text-muted-foreground">vs mois dernier</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-accent/10 to-accent/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center">
                <Award className="w-6 h-6 text-accent-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">654</p>
                <p className="text-sm text-muted-foreground">PorteCV certifiés</p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <TrendingUp className="w-4 h-4 text-success" />
              <span className="text-success font-medium">+8%</span>
              <span className="text-muted-foreground">vs mois dernier</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-secondary/10 to-secondary/5">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-secondary-foreground" />
              </div>
              <div>
                <p className="text-3xl font-bold">45%</p>
                <p className="text-sm text-muted-foreground">Taux d'insertion estimé</p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 text-sm">
              <TrendingUp className="w-4 h-4 text-success" />
              <span className="text-success font-medium">+5%</span>
              <span className="text-muted-foreground">vs année dernière</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* PorteCV by Level */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              PorteCV par niveau
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {porteCVByLevel.map((item, index) => (
                <motion.div
                  key={item.niveau}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-4"
                >
                  <span className="w-10 font-bold text-secondary">{item.niveau}</span>
                  <div className="flex-1 bg-muted rounded-lg h-8 overflow-hidden relative">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(item.count / maxCount) * 100}%` }}
                      transition={{ delay: 0.3 + index * 0.1, duration: 0.8 }}
                      className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-lg flex items-center justify-end pr-3"
                    >
                      <span className="text-primary-foreground text-sm font-semibold">
                        {item.count}
                      </span>
                    </motion.div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Certification by Filière */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" />
              Taux de certification par filière
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {certificationByFiliere.map((item, index) => (
                <motion.div
                  key={item.filiere}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{item.filiere}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {item.certifies}/{item.total}
                      </Badge>
                      <span className="font-bold text-primary">{item.percentage}%</span>
                    </div>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.percentage}%` }}
                      transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                      className="h-full bg-accent rounded-full"
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Evolution */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            Évolution mensuelle 2024
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-4 h-48">
            {monthlyStats.map((item, index) => (
              <motion.div
                key={item.mois}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex-1 flex flex-col items-center gap-2"
              >
                <div className="w-full flex flex-col gap-1">
                  {/* Consultations bar */}
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(item.consultations / maxConsultations) * 120}px` }}
                    transition={{ delay: 0.3 + index * 0.1, duration: 0.6 }}
                    className="w-full bg-primary rounded-t-lg relative group cursor-pointer"
                  >
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-foreground text-background text-xs px-2 py-1 rounded whitespace-nowrap">
                      {item.consultations} consultations
                    </div>
                  </motion.div>
                  {/* Certifications indicator */}
                  <div className="text-center">
                    <Badge variant="outline" className="text-xs">
                      +{item.certifications}
                    </Badge>
                  </div>
                </div>
                <span className="text-sm font-medium text-muted-foreground">{item.mois}</span>
              </motion.div>
            ))}
          </div>
          <div className="flex justify-center gap-6 mt-4 pt-4 border-t">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-primary" />
              <span className="text-sm text-muted-foreground">Consultations recruteurs</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">+N</Badge>
              <span className="text-sm text-muted-foreground">Nouvelles certifications</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SchoolStats;
