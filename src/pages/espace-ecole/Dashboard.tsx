import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useSchool } from "@/contexts/SchoolContext";
import { useTx } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  Users, Upload, BarChart3, GraduationCap, ShieldCheck, ChevronRight, Clock, Check, X, Award, FileSignature, FileBarChart,
} from "lucide-react";

interface RecentCert {
  id: string;
  title: string;
  type: string;
  status: string;
  created_at: string;
  studentName: string;
}

const EcoleDashboard = () => {
  const { profile } = useAuth();
  const { schoolId, schoolName, schoolCity, isLoading: schoolLoading } = useSchool();
  const { toast } = useToast();
  const tx = useTx();

  const [stats, setStats] = useState({ students: 0, completedPortecv: 0, pendingCerts: 0, certifiedStudents: 0 });
  const [recentCerts, setRecentCerts] = useState<RecentCert[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (schoolId) {
      fetchAll();
    } else if (!schoolLoading) {
      // Pas d'école reliée : état vide honnête, pas de chiffres de démonstration
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId, schoolLoading]);

  const fetchAll = async () => {
    try {
      setIsLoading(true);
      const [studentsRes, certsRes] = await Promise.all([
        supabase.from("students").select("id, user_id").eq("school_id", schoolId!).eq("consent_given", true),
        supabase.from("certifications").select("id, title, type, status, created_at, student_id").eq("school_id", schoolId!).order("created_at", { ascending: false }),
      ]);
      if (studentsRes.error) throw studentsRes.error;
      if (certsRes.error) throw certsRes.error;

      const studentIds = (studentsRes.data || []).map(s => s.id);
      const allCerts = certsRes.data || [];
      const pendingCerts = allCerts.filter(c => c.status === "pending").length;
      const certifiedStudents = new Set(allCerts.filter(c => c.status === "validated").map(c => c.student_id)).size;

      let completedPortecv = 0;
      if (studentIds.length > 0) {
        const { count } = await supabase
          .from("portecv")
          .select("id", { count: "exact", head: true })
          .in("student_id", studentIds)
          .gte("completion_percentage", 80);
        completedPortecv = count || 0;
      }

      setStats({
        students: studentsRes.data?.length || 0,
        completedPortecv,
        pendingCerts,
        certifiedStudents,
      });

      const recent5 = allCerts.slice(0, 5);
      const enriched: RecentCert[] = await Promise.all(
        recent5.map(async (cert) => {
          const { data: student } = await supabase.from("students").select("user_id").eq("id", cert.student_id).maybeSingle();
          let name = tx("Étudiant inconnu", "Unknown student");
          if (student?.user_id) {
            const { data: p } = await supabase.from("profiles").select("first_name, last_name").eq("id", student.user_id).maybeSingle();
            if (p) name = `${p.first_name || ""} ${p.last_name || ""}`.trim();
          }
          return { ...cert, studentName: name };
        })
      );
      setRecentCerts(enriched);
    } catch (error) {
      console.error("Error:", error);
      toast({ title: tx("Erreur", "Error"), description: tx("Impossible de charger le tableau de bord", "Could not load the dashboard"), variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading || (schoolLoading && !schoolId)) {
    return (
      <div className="max-w-5xl mx-auto space-y-6" role="status" aria-label={tx("Chargement", "Loading")}>
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-28 w-full rounded-lg" />
        <Skeleton className="h-56 w-full rounded-lg" />
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending": return <Badge variant="outline" className="gap-1 text-xs"><Clock className="w-3 h-3" aria-hidden />{tx("En attente", "Pending")}</Badge>;
      case "validated": return <Badge variant="outline" className="gap-1 text-xs border-emerald-600/30 text-emerald-700 dark:text-emerald-400"><Check className="w-3 h-3" aria-hidden />{tx("Validée", "Approved")}</Badge>;
      case "rejected": return <Badge variant="outline" className="gap-1 text-xs border-destructive/30 text-destructive"><X className="w-3 h-3" aria-hidden />{tx("Refusée", "Rejected")}</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const header = (
    <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl md:text-3xl font-sans font-semibold text-foreground truncate">
          {schoolName || tx("Mon école", "My school")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {schoolCity ? `${schoolCity} · ` : ""}{tx("Bienvenue", "Welcome")}, {profile?.first_name || tx("Administrateur", "Administrator")}
        </p>
      </div>
      {schoolId && (
        <Button asChild size="lg" className="w-full sm:w-auto min-h-11 sm:min-h-0">
          <Link to="/espace-ecole/etudiants/import"><Upload aria-hidden />{tx("Importer des étudiants", "Import students")}</Link>
        </Button>
      )}
    </div>
  );

  if (!schoolId) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        {header}
        <div className="rounded-lg border bg-card p-5 text-center">
          <GraduationCap className="w-5 h-5 text-muted-foreground mx-auto" aria-hidden />
          <p className="text-sm text-muted-foreground mt-3">
            {tx("Aucune école n'est reliée à votre compte. Écrivez-nous pour la relier.", "No school is linked to your account. Contact us to link it.")}
          </p>
          <Button asChild size="sm" variant="outline" className="mt-4">
            <Link to="/contact">{tx("Nous contacter", "Contact us")}</Link>
          </Button>
        </div>
      </div>
    );
  }

  const statItems = [
    { label: tx("Étudiants", "Students"), value: stats.students, link: "/espace-ecole/etudiants" },
    { label: tx("PorteCV complets", "Complete PorteCVs"), value: stats.completedPortecv, sub: tx(`sur ${stats.students}`, `of ${stats.students}`) },
    { label: tx("Validations en attente", "Pending approvals"), value: stats.pendingCerts, link: "/espace-ecole/certifications" },
    { label: tx("Étudiants certifiés", "Certified students"), value: stats.certifiedStudents, link: "/espace-ecole/statistiques" },
  ];

  const actions = [
    { icon: Users, label: tx("Gérer les étudiants", "Manage students"), link: "/espace-ecole/etudiants" },
    { icon: ShieldCheck, label: tx("Valider les certifications", "Review certifications"), link: "/espace-ecole/certifications", badge: stats.pendingCerts },
    { icon: BarChart3, label: tx("Voir les chiffres", "View statistics"), link: "/espace-ecole/statistiques" },
    { icon: FileSignature, label: tx("Conventions", "Agreements"), link: "/conventions" },
    { icon: FileBarChart, label: tx("Rapport d'insertion", "Placement report"), link: "/espace-ecole/insertion" },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {header}

      {/* Chiffres clés : un seul panneau, pas de grille de cartes identiques */}
      <div className="rounded-lg border overflow-hidden grid grid-cols-2 lg:grid-cols-4 gap-px bg-border">
        {statItems.map((s) => {
          const content = (
            <>
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="text-2xl font-semibold text-foreground tabular-nums mt-1">{s.value}</p>
              {s.sub && <p className="text-xs text-muted-foreground tabular-nums">{s.sub}</p>}
            </>
          );
          return s.link ? (
            <Link key={s.label} to={s.link} className="block p-4 bg-card hover:bg-muted/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {content}
            </Link>
          ) : (
            <div key={s.label} className="p-4 bg-card">{content}</div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Raccourcis */}
        <section className="rounded-lg border bg-card p-4 lg:col-span-1" aria-labelledby="school-shortcuts">
          <h2 id="school-shortcuts" className="text-base font-semibold text-foreground mb-2">{tx("Raccourcis", "Shortcuts")}</h2>
          <ul className="-mx-2">
            {actions.map((a) => (
              <li key={a.link}>
                <Link to={a.link} className="flex items-center gap-3 min-h-11 px-2 rounded-md hover:bg-muted/50 transition-colors">
                  <a.icon className="w-4 h-4 text-muted-foreground" aria-hidden />
                  <span className="flex-1 text-sm font-medium text-foreground">{a.label}</span>
                  {a.badge !== undefined && a.badge > 0 && <Badge variant="secondary" className="text-xs tabular-nums">{a.badge}</Badge>}
                  <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Demandes récentes */}
        <section className="rounded-lg border bg-card p-4 lg:col-span-2" aria-labelledby="school-recent">
          <div className="flex items-center justify-between mb-2">
            <h2 id="school-recent" className="text-base font-semibold text-foreground">{tx("Demandes récentes", "Recent requests")}</h2>
            {recentCerts.length > 0 && (
              <Button asChild variant="ghost" size="sm">
                <Link to="/espace-ecole/certifications">{tx("Tout voir", "See all")}</Link>
              </Button>
            )}
          </div>
          {recentCerts.length === 0 ? (
            <div className="py-10 text-center">
              <Award className="w-5 h-5 text-muted-foreground mx-auto" aria-hidden />
              <p className="text-sm text-muted-foreground mt-3">
                {tx("Aucune demande de certification pour l'instant. Invitez vos étudiants en important leur liste.", "No certification requests yet. Invite your students by importing their list.")}
              </p>
              <Button asChild size="sm" variant="outline" className="mt-4">
                <Link to="/espace-ecole/etudiants/import">{tx("Importer la liste", "Import the list")}</Link>
              </Button>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {recentCerts.map((cert) => (
                <li key={cert.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{cert.studentName}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {cert.title} · <span className="tabular-nums">{new Date(cert.created_at).toLocaleDateString(tx("fr-FR", "en-GB"))}</span>
                    </p>
                  </div>
                  {getStatusBadge(cert.status)}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
};

export default EcoleDashboard;
