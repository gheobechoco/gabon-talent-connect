import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import GlassIcon from "@/components/ui/GlassIcon";
import type { GlassIconColor } from "@/components/ui/GlassIcon";
import {
  Users, Award, TrendingUp, Upload, BarChart3, GraduationCap,
  Shield, FileCheck, ChevronRight, ArrowUpRight, Clock, Check, X,
  FolderOpen, Settings, Bell,
} from "lucide-react";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
};

interface RecentCert {
  id: string;
  title: string;
  type: string;
  status: string;
  created_at: string;
  studentName: string;
}

const SchoolDashboard = () => {
  const { user, profile, isLoading: authLoading, primaryRole } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [schoolName, setSchoolName] = useState("");
  const [schoolCity, setSchoolCity] = useState("");
  const [stats, setStats] = useState({ students: 0, completedPortecv: 0, pendingCerts: 0, certifiedStudents: 0 });
  const [recentCerts, setRecentCerts] = useState<RecentCert[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || primaryRole !== "school")) {
      navigate("/auth", { replace: true });
    }
  }, [user, authLoading, primaryRole, navigate]);

  useEffect(() => {
    if (user && primaryRole === "school") fetchAll();
  }, [user, primaryRole]);

  const fetchAll = async () => {
    try {
      setIsLoading(true);
      const { data: adminData } = await supabase
        .from("school_admins")
        .select("school_id")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (!adminData?.school_id) {
        toast({ title: "Erreur", description: "Vous n'êtes pas associé à une école", variant: "destructive" });
        setIsLoading(false);
        return;
      }

      const schoolId = adminData.school_id;

      // Fetch school info, students, certifications in parallel
      const [schoolRes, studentsRes, certsRes] = await Promise.all([
        supabase.from("schools").select("name, city").eq("id", schoolId).maybeSingle(),
        supabase.from("students").select("id, user_id").eq("school_id", schoolId).eq("consent_given", true),
        supabase.from("certifications").select("id, title, type, status, created_at, student_id").eq("school_id", schoolId).order("created_at", { ascending: false }),
      ]);

      if (schoolRes.data) {
        setSchoolName(schoolRes.data.name);
        setSchoolCity(schoolRes.data.city || "");
      }

      const studentIds = (studentsRes.data || []).map(s => s.id);
      const allCerts = certsRes.data || [];
      const pendingCerts = allCerts.filter(c => c.status === "pending").length;
      const certifiedStudents = new Set(allCerts.filter(c => c.status === "validated").map(c => c.student_id)).size;

      // Count completed PorteCV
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

      // Enrich recent 5 certs with student names
      const recent5 = allCerts.slice(0, 5);
      const enriched: RecentCert[] = await Promise.all(
        recent5.map(async (cert) => {
          const { data: student } = await supabase.from("students").select("user_id").eq("id", cert.student_id).maybeSingle();
          let name = "Étudiant inconnu";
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
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8 max-w-7xl">
          <Skeleton className="h-8 w-64 mb-6" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-36 rounded-2xl" />)}
          </div>
        </main>
      </div>
    );
  }

  const StatCard = ({ icon, color, title, value, subtitle, link, linkLabel, delay: d = 0 }: {
    icon: React.ReactNode; color: GlassIconColor; title: string; value: string | number;
    subtitle?: string; link?: string; linkLabel?: string; delay?: number;
  }) => (
    <motion.div variants={item}>
      <Card className="group border-0 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden bg-card/80 backdrop-blur-sm">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <GlassIcon icon={icon} color={color} size="md" delay={d} />
            {link && (
              <Link to={link}>
                <motion.div className="h-8 w-8 rounded-lg bg-muted/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" whileHover={{ scale: 1.1 }}>
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
                </motion.div>
              </Link>
            )}
          </div>
          <p className="text-xs font-medium text-muted-foreground mb-1">{title}</p>
          <motion.h3 className="text-2xl font-bold text-foreground" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: d + 0.2, type: "spring" }}>
            {value}
          </motion.h3>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          {link && linkLabel && (
            <Link to={link}><Button variant="link" className="px-0 mt-2 text-xs h-auto text-primary">{linkLabel} <ChevronRight className="w-3 h-3 ml-1" /></Button></Link>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );

  const QuickAction = ({ icon, color, label, link, primary = false, badge, d = 0 }: {
    icon: React.ReactNode; color: GlassIconColor; label: string; link: string; primary?: boolean; badge?: number; d?: number;
  }) => (
    <motion.div variants={item}>
      <Link to={link}>
        <motion.div className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 cursor-pointer ${primary ? "bg-primary/5 hover:bg-primary/10 border border-primary/20" : "hover:bg-muted/50 border border-transparent hover:border-border"}`} whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }}>
          <GlassIcon icon={icon} color={color} size="sm" animate={false} />
          <span className="flex-1 text-sm font-medium text-foreground">{label}</span>
          {badge !== undefined && badge > 0 && <Badge className="bg-accent text-accent-foreground text-xs px-2 py-0.5">{badge}</Badge>}
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </motion.div>
      </Link>
    </motion.div>
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending": return <Badge variant="outline" className="gap-1 text-xs"><Clock className="w-3 h-3" />En attente</Badge>;
      case "validated": return <Badge className="bg-emerald-500/90 text-white gap-1 text-xs"><Check className="w-3 h-3" />Validée</Badge>;
      case "rejected": return <Badge variant="destructive" className="gap-1 text-xs"><X className="w-3 h-3" />Refusée</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-7xl">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">
                  {schoolName || "Mon école"}
                </h1>
                <Badge variant="secondary" className="gap-1 bg-primary/10 text-primary border-0">
                  <GraduationCap className="w-4 h-4" />
                  École
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {schoolCity ? `${schoolCity} • ` : ""}Bienvenue, {profile?.first_name || "Administrateur"}
              </p>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <GlassIcon icon={<Bell />} color="gold" size="sm" delay={0.3} />
              <GlassIcon icon={<Settings />} color="indigo" size="sm" delay={0.5} onClick={() => navigate("/settings")} />
            </div>
          </div>
        </motion.div>

        <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={<Users />} color="blue" title="Étudiants" value={stats.students} link="/school/students" linkLabel="Gérer" delay={0} />
            <StatCard icon={<FileCheck />} color="purple" title="PorteCV complets" value={stats.completedPortecv} subtitle={`sur ${stats.students}`} link="/school/students" linkLabel="Voir" delay={0.1} />
            <StatCard icon={<Award />} color="green" title="Certifications en attente" value={stats.pendingCerts} link="/school/certifications" linkLabel="Valider" delay={0.2} />
            <StatCard icon={<TrendingUp />} color="orange" title="Étudiants certifiés" value={stats.certifiedStudents} link="/school/statistics" linkLabel="Statistiques" delay={0.3} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick actions */}
            <motion.div variants={item} className="lg:col-span-1">
              <Card className="border-0 shadow-sm bg-card/80 backdrop-blur-sm h-full">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <GlassIcon icon={<FolderOpen />} color="indigo" size="sm" animate={false} />
                    Actions rapides
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1">
                  <QuickAction icon={<Upload />} color="blue" label="Importer des étudiants (CSV)" link="/school/students/import" primary />
                  <QuickAction icon={<Users />} color="purple" label="Gérer les étudiants" link="/school/students" />
                  <QuickAction icon={<Shield />} color="green" label="Valider les certifications" link="/school/certifications" badge={stats.pendingCerts} />
                  <QuickAction icon={<BarChart3 />} color="teal" label="Voir les statistiques" link="/school/statistics" />
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent certifications */}
            <motion.div variants={item} className="lg:col-span-2">
              <Card className="border-0 shadow-sm bg-card/80 backdrop-blur-sm h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base flex items-center gap-2">
                      <GlassIcon icon={<Award />} color="green" size="sm" animate={false} />
                      Demandes de certification récentes
                    </CardTitle>
                    <Link to="/school/certifications">
                      <Button variant="ghost" size="sm" className="text-xs">Voir tout</Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  {recentCerts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <GlassIcon icon={<Award />} color="green" size="lg" animate={false} />
                      <p className="text-sm text-muted-foreground mt-4">Aucune demande de certification</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recentCerts.map((cert) => (
                        <motion.div
                          key={cert.id}
                          className="flex items-center justify-between p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                        >
                          <div className="flex items-center gap-3">
                            <GlassIcon icon={<Award />} color={cert.status === "validated" ? "green" : cert.status === "rejected" ? "red" : "gold"} size="sm" animate={false} />
                            <div>
                              <p className="text-sm font-medium text-foreground">{cert.studentName}</p>
                              <p className="text-xs text-muted-foreground">{cert.title} • {new Date(cert.created_at).toLocaleDateString("fr-FR")}</p>
                            </div>
                          </div>
                          {getStatusBadge(cert.status)}
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default SchoolDashboard;
