import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { useSchool } from "@/contexts/SchoolContext";
import { useTx } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";

/**
 * Chiffres de l'école, calculés uniquement à partir des données réelles
 * (étudiants reliés avec consentement, PorteCV, certifications).
 */
const SchoolStats = () => {
  const { schoolId, isLoading: schoolLoading } = useSchool();
  const { toast } = useToast();
  const tx = useTx();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    completedPortecv: 0,
    certifiedStudents: 0,
    pendingCerts: 0,
  });
  const [certificationByFiliere, setCertificationByFiliere] = useState<{ filiere: string; certifies: number; total: number; percentage: number }[]>([]);
  const [studentsByLevel, setStudentsByLevel] = useState<{ niveau: string; count: number }[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      if (!schoolId) {
        if (!schoolLoading) setIsLoading(false);
        return;
      }

      try {
        const [studentsRes, certsRes] = await Promise.all([
          supabase.from("students").select("id, field_of_study, level").eq("school_id", schoolId).eq("consent_given", true),
          supabase.from("certifications").select("id, student_id, status").eq("school_id", schoolId),
        ]);
        if (studentsRes.error) throw studentsRes.error;
        if (certsRes.error) throw certsRes.error;

        const students = studentsRes.data || [];
        const certs = certsRes.data || [];
        const certifiedIds = new Set(certs.filter(c => c.status === "validated").map(c => c.student_id));

        let completed = 0;
        if (students.length > 0) {
          const studentIds = students.map(s => s.id);
          const { count } = await supabase
            .from("portecv")
            .select("id", { count: "exact", head: true })
            .in("student_id", studentIds)
            .gte("completion_percentage", 80);
          completed = count || 0;
        }

        setStats({
          totalStudents: students.length,
          completedPortecv: completed,
          certifiedStudents: certifiedIds.size,
          pendingCerts: certs.filter(c => c.status === "pending").length,
        });

        const levelCounts: Record<string, number> = {};
        students.forEach(s => {
          const level = s.level || tx("Non renseigné", "Not set");
          levelCounts[level] = (levelCounts[level] || 0) + 1;
        });
        setStudentsByLevel(
          Object.entries(levelCounts)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([niveau, count]) => ({ niveau, count }))
        );

        const filiereCounts: Record<string, { total: number; certifies: number }> = {};
        students.forEach(s => {
          const field = s.field_of_study || tx("Non renseignée", "Not set");
          if (!filiereCounts[field]) filiereCounts[field] = { total: 0, certifies: 0 };
          filiereCounts[field].total++;
          if (certifiedIds.has(s.id)) filiereCounts[field].certifies++;
        });
        setCertificationByFiliere(
          Object.entries(filiereCounts)
            .map(([filiere, data]) => ({
              filiere,
              certifies: data.certifies,
              total: data.total,
              percentage: Math.round((data.certifies / data.total) * 100),
            }))
            .sort((a, b) => b.total - a.total)
        );
      } catch (error) {
        console.error("Error fetching school stats:", error);
        toast({ title: tx("Erreur", "Error"), description: tx("Impossible de charger les chiffres", "Could not load the statistics"), variant: "destructive" });
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId, schoolLoading]);

  if (isLoading) {
    return (
      <div className="space-y-6" role="status" aria-label={tx("Chargement", "Loading")}>
        <Skeleton className="h-24 w-full rounded-lg" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-56 rounded-lg" />
          <Skeleton className="h-56 rounded-lg" />
        </div>
      </div>
    );
  }

  if (stats.totalStudents === 0) {
    return (
      <div className="rounded-lg border bg-card p-5 text-center">
        <BarChart3 className="w-5 h-5 text-muted-foreground mx-auto" aria-hidden />
        <p className="text-sm text-muted-foreground mt-3">
          {schoolId
            ? tx("Pas encore de chiffres : aucun étudiant n'est relié à votre école.", "No statistics yet: no student is linked to your school.")
            : tx("Aucune école n'est reliée à votre compte. Écrivez-nous pour la relier.", "No school is linked to your account. Contact us to link it.")}
        </p>
        <Button asChild size="sm" variant="outline" className="mt-4">
          {schoolId
            ? <Link to="/espace-ecole/etudiants/import">{tx("Importer des étudiants", "Import students")}</Link>
            : <Link to="/contact">{tx("Nous contacter", "Contact us")}</Link>}
        </Button>
      </div>
    );
  }

  const certRate = Math.round((stats.certifiedStudents / stats.totalStudents) * 100);
  const maxCount = Math.max(...studentsByLevel.map((l) => l.count), 1);

  const summary = [
    { label: tx("Étudiants reliés", "Linked students"), value: stats.totalStudents },
    { label: tx("PorteCV complets", "Complete PorteCVs"), value: stats.completedPortecv, sub: tx("rempli à 80 % ou plus", "80% or more filled in") },
    { label: tx("Étudiants certifiés", "Certified students"), value: stats.certifiedStudents, sub: tx(`${certRate} % des étudiants`, `${certRate}% of students`) },
    { label: tx("Demandes en attente", "Pending requests"), value: stats.pendingCerts },
  ];

  return (
    <div className="space-y-6">
      {/* Résumé : un seul panneau */}
      <div className="rounded-lg border overflow-hidden grid grid-cols-2 lg:grid-cols-4 gap-px bg-border">
        {summary.map((item) => (
          <div key={item.label} className="bg-card p-4">
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className="text-2xl font-semibold text-foreground tabular-nums mt-1">{item.value}</p>
            {item.sub && <p className="text-xs text-muted-foreground tabular-nums">{item.sub}</p>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Étudiants par niveau */}
        <section className="rounded-lg border bg-card p-4 md:p-5" aria-labelledby="stats-level">
          <h2 id="stats-level" className="text-base font-semibold text-foreground mb-4">{tx("Étudiants par niveau", "Students by level")}</h2>
          <ul className="space-y-3">
            {studentsByLevel.map((item) => (
              <li key={item.niveau} className="flex items-center gap-3">
                <span className="w-24 shrink-0 text-sm text-foreground truncate">{item.niveau}</span>
                <div className="flex-1 bg-muted rounded h-2 overflow-hidden" aria-hidden>
                  <div className="h-full bg-primary rounded" style={{ width: `${(item.count / maxCount) * 100}%` }} />
                </div>
                <span className="w-10 text-right text-sm font-medium tabular-nums">{item.count}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Certification par filière */}
        <section className="rounded-lg border bg-card p-4 md:p-5" aria-labelledby="stats-field">
          <h2 id="stats-field" className="text-base font-semibold text-foreground mb-4">{tx("Certifiés par filière", "Certified by field")}</h2>
          <ul className="space-y-4">
            {certificationByFiliere.map((item) => (
              <li key={item.filiere} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-foreground truncate">{item.filiere}</span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">
                    {item.certifies}/{item.total} · <span className="font-medium text-foreground">{item.percentage} %</span>
                  </span>
                </div>
                <div className="h-2 bg-muted rounded overflow-hidden" aria-hidden>
                  <div className="h-full bg-primary rounded" style={{ width: `${item.percentage}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};

export default SchoolStats;
