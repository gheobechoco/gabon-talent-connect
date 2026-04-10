import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, GraduationCap, Award, TrendingUp, FileCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useSchool } from "@/contexts/SchoolContext";

const SchoolOverview = () => {
  const { schoolId } = useSchool();
  const [stats, setStats] = useState([
    { icon: Users, value: 247, label: "Étudiants rattachés", color: "bg-secondary", suffix: "" },
    { icon: FileCheck, value: 189, label: "PorteCV complets", color: "bg-primary", suffix: "" },
    { icon: Award, value: 156, label: "PorteCV certifiés", color: "bg-accent", suffix: "" },
    { icon: TrendingUp, value: 72, label: "Taux de complétion moyen", color: "bg-emerald-500", suffix: "%" },
    { icon: GraduationCap, value: 45, label: "Taux d'insertion estimé", color: "bg-amber-500", suffix: "%" },
  ]);

  const [levelDistribution, setLevelDistribution] = useState([
    { level: "L1", count: 62, percentage: 25 },
    { level: "L2", count: 57, percentage: 23 },
    { level: "L3", count: 54, percentage: 22 },
    { level: "M1", count: 42, percentage: 17 },
    { level: "M2", count: 32, percentage: 13 },
  ]);

  useEffect(() => {
    if (!schoolId) return;

    const fetchData = async () => {
      try {
        const [studentsRes, certsRes] = await Promise.all([
          supabase.from("students").select("id, level").eq("school_id", schoolId).eq("consent_given", true),
          supabase.from("certifications").select("id, student_id, status").eq("school_id", schoolId),
        ]);

        const students = studentsRes.data || [];
        const certs = certsRes.data || [];
        if (students.length === 0) return;

        const studentIds = students.map(s => s.id);
        const certifiedCount = new Set(certs.filter(c => c.status === "validated").map(c => c.student_id)).size;

        const { count: completedCount } = await supabase
          .from("portecv")
          .select("id", { count: "exact", head: true })
          .in("student_id", studentIds)
          .gte("completion_percentage", 80);

        const completionRate = students.length > 0 ? Math.round(((completedCount || 0) / students.length) * 100) : 0;

        setStats([
          { icon: Users, value: students.length, label: "Étudiants rattachés", color: "bg-secondary", suffix: "" },
          { icon: FileCheck, value: completedCount || 0, label: "PorteCV complets", color: "bg-primary", suffix: "" },
          { icon: Award, value: certifiedCount, label: "PorteCV certifiés", color: "bg-accent", suffix: "" },
          { icon: TrendingUp, value: completionRate, label: "Taux de complétion moyen", color: "bg-emerald-500", suffix: "%" },
          { icon: GraduationCap, value: 45, label: "Taux d'insertion estimé", color: "bg-amber-500", suffix: "%" },
        ]);

        // Build level distribution
        const levelCounts: Record<string, number> = {};
        students.forEach(s => {
          const level = s.level || "Autre";
          levelCounts[level] = (levelCounts[level] || 0) + 1;
        });

        const total = students.length;
        const levels = Object.entries(levelCounts)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([level, count]) => ({
            level,
            count,
            percentage: Math.round((count / total) * 100),
          }));

        if (levels.length > 0) {
          setLevelDistribution(levels);
        }
      } catch (error) {
        console.error("Error fetching overview:", error);
      }
    };

    fetchData();
  }, [schoolId]);

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                  <stat.icon className="w-5 h-5 text-primary-foreground" />
                </div>
                <div className="text-2xl font-bold text-foreground">
                  {stat.value.toLocaleString()}{stat.suffix}
                </div>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Level Distribution */}
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold text-lg mb-4">Répartition par niveau académique</h3>
          <div className="space-y-4">
            {levelDistribution.map((item, index) => (
              <motion.div
                key={item.level}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-4"
              >
                <span className="w-12 font-semibold text-secondary">{item.level}</span>
                <div className="flex-1 bg-muted rounded-full h-3 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.percentage}%` }}
                    transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                    className="h-full bg-primary rounded-full"
                  />
                </div>
                <span className="text-sm text-muted-foreground w-20 text-right">
                  {item.count} ({item.percentage}%)
                </span>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SchoolOverview;
