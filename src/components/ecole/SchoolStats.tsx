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
      {/* Key Metrics - Glassmorphic Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Consultations Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0 }}
          className="relative p-6 rounded-2xl overflow-hidden backdrop-blur-xl border border-white/20 group cursor-default"
          style={{
            background: "linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)",
            boxShadow: "0 8px 32px 0 rgba(59, 130, 246, 0.1), inset 0 1px 1px rgba(255,255,255,0.2)"
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-transparent rounded-2xl" />
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl backdrop-blur-md bg-gradient-to-br from-blue-400/30 to-blue-600/30 flex items-center justify-center border border-white/20 shadow-lg">
                <Eye className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <p className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-blue-600 bg-clip-text text-transparent">1,634</p>
                <p className="text-sm text-muted-foreground font-medium">Consultations recruteurs</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-green-500 font-semibold">+12%</span>
              <span className="text-muted-foreground">vs mois dernier</span>
            </div>
          </div>
        </motion.div>

        {/* PorteCV Certifiés Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative p-6 rounded-2xl overflow-hidden backdrop-blur-xl border border-white/20 group cursor-default"
          style={{
            background: "linear-gradient(135deg, rgba(168, 85, 247, 0.1) 0%, rgba(168, 85, 247, 0.05) 100%)",
            boxShadow: "0 8px 32px 0 rgba(168, 85, 247, 0.1), inset 0 1px 1px rgba(255,255,255,0.2)"
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-transparent rounded-2xl" />
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl backdrop-blur-md bg-gradient-to-br from-purple-400/30 to-purple-600/30 flex items-center justify-center border border-white/20 shadow-lg">
                <Award className="w-6 h-6 text-purple-500" />
              </div>
              <div>
                <p className="text-3xl font-bold bg-gradient-to-r from-purple-500 to-purple-600 bg-clip-text text-transparent">654</p>
                <p className="text-sm text-muted-foreground font-medium">PorteCV certifiés</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-green-500 font-semibold">+8%</span>
              <span className="text-muted-foreground">vs mois dernier</span>
            </div>
          </div>
        </motion.div>

        {/* Taux d'insertion Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative p-6 rounded-2xl overflow-hidden backdrop-blur-xl border border-white/20 group cursor-default"
          style={{
            background: "linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(34, 197, 94, 0.05) 100%)",
            boxShadow: "0 8px 32px 0 rgba(34, 197, 94, 0.1), inset 0 1px 1px rgba(255,255,255,0.2)"
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-transparent to-transparent rounded-2xl" />
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl backdrop-blur-md bg-gradient-to-br from-green-400/30 to-green-600/30 flex items-center justify-center border border-white/20 shadow-lg">
                <TrendingUp className="w-6 h-6 text-green-500" />
              </div>
              <div>
                <p className="text-3xl font-bold bg-gradient-to-r from-green-500 to-green-600 bg-clip-text text-transparent">45%</p>
                <p className="text-sm text-muted-foreground font-medium">Taux d'insertion estimé</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-green-500 font-semibold">+5%</span>
              <span className="text-muted-foreground">vs année dernière</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* PorteCV by Level */}
        <Card className="backdrop-blur-xl border-white/20" style={{
          background: "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.04) 100%)"
        }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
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
                  <span className="w-10 font-bold text-primary text-center">{item.niveau}</span>
                  <div className="flex-1 bg-muted/40 rounded-lg h-8 overflow-hidden relative backdrop-blur-sm">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(item.count / maxCount) * 100}%` }}
                      transition={{ delay: 0.3 + index * 0.1, duration: 0.8 }}
                      className="h-full bg-gradient-to-r from-primary via-primary to-accent rounded-lg flex items-center justify-end pr-3 shadow-lg"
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
        <Card className="backdrop-blur-xl border-white/20" style={{
          background: "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.04) 100%)"
        }}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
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
                      <Badge variant="secondary" className="text-xs font-semibold">
                        {item.certifies}/{item.total}
                      </Badge>
                      <span className="font-bold bg-gradient-to-r from-accent to-accent/70 bg-clip-text text-transparent">{item.percentage}%</span>
                    </div>
                  </div>
                  <div className="h-2.5 bg-muted/40 rounded-full overflow-hidden backdrop-blur-sm">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.percentage}%` }}
                      transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                      className="h-full bg-gradient-to-r from-accent via-accent to-accent/70 rounded-full shadow-lg"
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Evolution */}
      <Card className="backdrop-blur-xl border-white/20" style={{
        background: "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.04) 100%)"
      }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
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
                    className="w-full bg-gradient-to-t from-primary via-primary to-primary/70 rounded-t-lg relative group cursor-pointer shadow-lg backdrop-blur-sm"
                  >
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-foreground/90 text-background text-xs px-2 py-1 rounded whitespace-nowrap font-semibold">
                      {item.consultations}
                    </div>
                  </motion.div>
                  {/* Certifications indicator */}
                  <div className="text-center">
                    <Badge variant="outline" className="text-xs font-semibold border-white/30">
                      +{item.certifications}
                    </Badge>
                  </div>
                </div>
                <span className="text-sm font-semibold text-muted-foreground">{item.mois}</span>
              </motion.div>
            ))}
          </div>
          <div className="flex justify-center gap-8 mt-6 pt-4 border-t border-white/20">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-primary to-primary/70" />
              <span className="text-sm text-muted-foreground">Consultations recruteurs</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs border-white/30">+N</Badge>
              <span className="text-sm text-muted-foreground">Nouvelles certifications</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SchoolStats;
