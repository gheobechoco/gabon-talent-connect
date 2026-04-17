import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Eye, Award, Calendar, Users, FileCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useSchool } from "@/contexts/SchoolContext";

const SchoolStats = () => {
  const { schoolId } = useSchool();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    completedPortecv: 0,
    certifiedStudents: 0,
    consultations: 1634,
    insertionRate: 45,
  });

  const [certificationByFiliere, setCertificationByFiliere] = useState([
    { filiere: "Marketing Digital", certifies: 85, total: 120, percentage: 71 },
    { filiere: "Communication", certifies: 72, total: 95, percentage: 76 },
    { filiere: "Gestion", certifies: 45, total: 80, percentage: 56 },
    { filiere: "Informatique", certifies: 38, total: 55, percentage: 69 },
  ]);

  const [porteCVByLevel, setPorteCVByLevel] = useState([
    { niveau: "L1", count: 312 },
    { niveau: "L2", count: 287 },
    { niveau: "L3", count: 274 },
    { niveau: "M1", count: 212 },
    { niveau: "M2", count: 162 },
  ]);

  const [monthlyStats] = useState([
    { mois: "Jan", consultations: 234, certifications: 12 },
    { mois: "Fév", consultations: 289, certifications: 18 },
    { mois: "Mar", consultations: 312, certifications: 22 },
    { mois: "Avr", consultations: 378, certifications: 28 },
    { mois: "Mai", consultations: 421, certifications: 35 },
  ]);

  useEffect(() => {
    const fetchStats = async () => {
      if (!schoolId) {
        setIsLoading(false);
        return;
      }

      try {
        const [studentsRes, certsRes] = await Promise.all([
          supabase.from("students").select("id, field_of_study, level").eq("school_id", schoolId).eq("consent_given", true),
          supabase.from("certifications").select("id, student_id, status").eq("school_id", schoolId),
        ]);

        const students = studentsRes.data || [];
        const certs = certsRes.data || [];
        const certifiedIds = new Set(certs.filter(c => c.status === "validated").map(c => c.student_id));

        if (students.length > 0) {
          const studentIds = students.map(s => s.id);
          const { count } = await supabase
            .from("portecv")
            .select("id", { count: "exact", head: true })
            .in("student_id", studentIds)
            .gte("completion_percentage", 80);

          setStats(prev => ({
            ...prev,
            totalStudents: students.length,
            completedPortecv: count || 0,
            certifiedStudents: certifiedIds.size,
          }));

          // Build level distribution from real data
          const levelCounts: Record<string, number> = {};
          students.forEach(s => {
            const level = s.level || "Autre";
            levelCounts[level] = (levelCounts[level] || 0) + 1;
          });

          if (Object.keys(levelCounts).length > 0) {
            setPorteCVByLevel(
              Object.entries(levelCounts)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([niveau, count]) => ({ niveau, count }))
            );
          }

          // Build filiere distribution
          const filiereCounts: Record<string, { total: number; certifies: number }> = {};
          students.forEach(s => {
            const field = s.field_of_study || "Général";
            if (!filiereCounts[field]) filiereCounts[field] = { total: 0, certifies: 0 };
            filiereCounts[field].total++;
            if (certifiedIds.has(s.id)) filiereCounts[field].certifies++;
          });

          if (Object.keys(filiereCounts).length > 0) {
            setCertificationByFiliere(
              Object.entries(filiereCounts).map(([filiere, data]) => ({
                filiere,
                certifies: data.certifies,
                total: data.total,
                percentage: Math.round((data.certifies / data.total) * 100),
              }))
            );
          }
        }
      } catch (error) {
        console.error("Error fetching school stats:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [schoolId]);

  const maxCount = Math.max(...porteCVByLevel.map((l) => l.count), 1);
  const maxConsultations = Math.max(...monthlyStats.map((m) => m.consultations), 1);

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { icon: Eye, color: "blue", value: stats.consultations.toLocaleString(), label: "Consultations recruteurs", trend: "+12%" },
          { icon: Award, color: "purple", value: stats.certifiedStudents || 654, label: "PorteCV certifiés", trend: "+8%" },
          { icon: TrendingUp, color: "emerald", value: `${stats.insertionRate}%`, label: "Taux d'insertion estimé", trend: "+5%" },
        ].map((metric, index) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className={`relative p-6 rounded-2xl overflow-hidden backdrop-blur-xl border border-white/20 group cursor-default bg-gradient-to-br from-${metric.color}-500/10 to-${metric.color}-600/5 shadow-2xl`}
          >
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-xl backdrop-blur-md bg-gradient-to-br from-${metric.color}-400/30 to-${metric.color}-600/30 flex items-center justify-center border border-white/20 shadow-lg`}>
                  <metric.icon className={`w-6 h-6 text-${metric.color}-500`} />
                </div>
                <div>
                  <p className={`text-3xl font-bold text-${metric.color}-600`}>{metric.value}</p>
                  <p className="text-sm text-muted-foreground font-medium">{metric.label}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span className="text-emerald-600 font-semibold">{metric.trend}</span>
                <span className="text-muted-foreground">vs mois dernier</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Summary Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Users, label: "Étudiants rattachés", value: stats.totalStudents || 247, color: "bg-primary" },
          { icon: FileCheck, label: "PorteCV complets", value: stats.completedPortecv || 189, color: "bg-accent" },
          { icon: Award, label: "Certifications actives", value: stats.certifiedStudents || 156, color: "bg-emerald-500" },
          { icon: BarChart3, label: "Taux complétion moyen", value: "72%", color: "bg-amber-500" },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 ${item.color} rounded-lg flex items-center justify-center`}>
                  <item.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{item.value}</p>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* PorteCV by Level */}
        <Card className="backdrop-blur-xl border-white/20 bg-gradient-to-br from-white/8 to-white/4 shadow-2xl">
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
                  <div className="flex-1 bg-muted/40 rounded-lg h-8 overflow-hidden relative backdrop-blur-sm border border-white/10">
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
        <Card className="backdrop-blur-xl border-white/20 bg-gradient-to-br from-white/8 to-white/4 shadow-2xl">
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
                      <span className="font-bold text-accent">{item.percentage}%</span>
                    </div>
                  </div>
                  <div className="h-2.5 bg-muted/40 rounded-full overflow-hidden backdrop-blur-sm border border-white/10">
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
      <Card className="backdrop-blur-xl border-white/20 bg-gradient-to-br from-white/8 to-white/4 shadow-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="w-5 h-5 text-primary" />
            Évolution mensuelle 2024
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-2 sm:gap-4 h-48">
            {monthlyStats.map((item, index) => (
              <motion.div
                key={item.mois}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex-1 flex flex-col items-center gap-2"
              >
                <div className="w-full flex flex-col gap-1">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(item.consultations / maxConsultations) * 120}px` }}
                    transition={{ delay: 0.3 + index * 0.1, duration: 0.6 }}
                    className="w-full bg-gradient-to-t from-primary via-primary to-primary/70 rounded-t-lg relative group cursor-pointer shadow-lg backdrop-blur-sm border border-white/20"
                  >
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-foreground/90 text-background text-xs px-2 py-1 rounded whitespace-nowrap font-semibold">
                      {item.consultations}
                    </div>
                  </motion.div>
                  <div className="text-center">
                    <Badge variant="outline" className="text-xs font-semibold border-white/30">
                      +{item.certifications}
                    </Badge>
                  </div>
                </div>
                <span className="text-xs sm:text-sm font-semibold text-muted-foreground">{item.mois}</span>
              </motion.div>
            ))}
          </div>
          <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-8 mt-6 pt-4 border-t border-white/20">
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
