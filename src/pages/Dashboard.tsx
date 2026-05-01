import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorites } from "@/hooks/useFavorites";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import GlassIcon from "@/components/ui/GlassIcon";
import type { GlassIconColor } from "@/components/ui/GlassIcon";
import {
  User,
  Building2,
  GraduationCap,
  FileText,
  Briefcase,
  Users,
  Award,
  TrendingUp,
  Plus,
  Eye,
  Settings,
  ChevronRight,
  Heart,
  Search,
  BarChart3,
  FolderOpen,
  Star,
  Calendar,
  Bell,
  Shield,
  Upload,
  ArrowUpRight,
} from "lucide-react";
import ProfilePhotoCard from "@/components/dashboard/ProfilePhotoCard";

// ─── Animation variants ───────────────────────────────────────────────
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
};

const Dashboard = () => {
  const { user, profile, roles, isLoading, primaryRole } = useAuth();
  const { getFavoriteCount } = useFavorites();
  const navigate = useNavigate();

  // School-specific data
  const [schoolStats, setSchoolStats] = useState({ students: 0, certifications: 0, pendingCerts: 0, completionRate: 0 });
  // Recruiter-specific data
  const [recruiterStats, setRecruiterStats] = useState({ activeJobs: 0, totalApplications: 0, cartItems: 0, profileViews: 0 });
  // Student-specific data
  const [studentStats, setStudentStats] = useState({ portecvStatus: "none" as "none" | "draft" | "published", portecvCompletion: 0, portecvId: null as string | null, applications: 0, certifications: 0 });

  useEffect(() => {
    if (!isLoading && user) {
      if (primaryRole === "school") fetchSchoolStats();
      if (primaryRole === "recruiter") fetchRecruiterStats();
      if (primaryRole === "student") fetchStudentStats();
    }
  }, [user, isLoading, primaryRole]);

  const fetchSchoolStats = async () => {
    try {
      const { data: adminData } = await supabase
        .from("school_admins")
        .select("school_id")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (!adminData?.school_id) return;

      const [studentsRes, certsRes] = await Promise.all([
        supabase.from("students").select("id", { count: "exact", head: true }).eq("school_id", adminData.school_id).eq("consent_given", true),
        supabase.from("certifications").select("id, status", { count: "exact" }).eq("school_id", adminData.school_id),
      ]);

      const totalStudents = studentsRes.count || 0;
      const allCerts = certsRes.data || [];
      const validatedCerts = allCerts.filter(c => c.status === "validated").length;
      const pendingCerts = allCerts.filter(c => c.status === "pending").length;
      const completionRate = totalStudents > 0 ? Math.round((validatedCerts / totalStudents) * 100) : 0;

      setSchoolStats({
        students: totalStudents,
        certifications: validatedCerts,
        pendingCerts,
        completionRate,
      });
    } catch (error) {
      console.error("Error fetching school stats:", error);
    }
  };

  const fetchRecruiterStats = async () => {
    try {
      // Get recruiter's company
      const { data: crData } = await supabase
        .from("company_recruiters")
        .select("company_id")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (!crData?.company_id) return;

      const [jobsRes, appsRes, cartRes] = await Promise.all([
        supabase.from("job_postings").select("id", { count: "exact", head: true }).eq("company_id", crData.company_id).eq("status", "active"),
        supabase.from("job_applications").select("id", { count: "exact", head: true }).in("job_id",
          (await supabase.from("job_postings").select("id").eq("company_id", crData.company_id)).data?.map(j => j.id) || []
        ),
        supabase.from("cart_items").select("id", { count: "exact", head: true }).eq("user_id", user!.id),
      ]);

      setRecruiterStats({
        activeJobs: jobsRes.count || 0,
        totalApplications: appsRes.count || 0,
        cartItems: cartRes.count || 0,
        profileViews: 0,
      });
    } catch (error) {
      console.error("Error fetching recruiter stats:", error);
    }
  };

  const fetchStudentStats = async () => {
    try {
      const { data: studentData } = await supabase
        .from("students")
        .select("id")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (!studentData) return;

      const [portecvRes, appsRes, certsRes] = await Promise.all([
        supabase.from("portecv").select("id, completion_percentage, status, is_public").eq("student_id", studentData.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
        supabase.from("job_applications").select("id", { count: "exact", head: true }).eq("student_id", studentData.id),
        supabase.from("certifications").select("id", { count: "exact", head: true }).eq("student_id", studentData.id).eq("status", "validated"),
      ]);

      const pcv = portecvRes.data;
      setStudentStats({
        portecvStatus: pcv ? (pcv.is_public ? "published" : "draft") : "none",
        portecvCompletion: pcv?.completion_percentage || 0,
        portecvId: pcv?.id || null,
        applications: appsRes.count || 0,
        certifications: certsRes.count || 0,
      });
    } catch (error) {
      console.error("Error fetching student stats:", error);
    }
  };

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      navigate("/auth", { replace: true });
      return;
    }
    if (primaryRole && window.location.pathname === "/dashboard") {
      const route =
        primaryRole === "recruiter"
          ? "/recruiter/dashboard"
          : primaryRole === "school"
          ? "/school/dashboard"
          : "/student/dashboard";
      navigate(route, { replace: true });
    }
  }, [user, primaryRole, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="space-y-6">
            <Skeleton className="h-8 w-64" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-40 rounded-2xl" />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  const getRoleLabel = () => {
    switch (primaryRole) {
      case "student": return "Étudiant";
      case "recruiter": return "Recruteur";
      case "school": return "École";
      default: return "Utilisateur";
    }
  };

  const getRoleIcon = () => {
    switch (primaryRole) {
      case "student": return <GraduationCap className="w-4 h-4" />;
      case "recruiter": return <Building2 className="w-4 h-4" />;
      case "school": return <GraduationCap className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  // ─── Stat Card Component ────────────────────────────────────────────
  const StatCard = ({
    icon,
    color,
    title,
    value,
    subtitle,
    link,
    linkLabel,
    delay: d = 0,
  }: {
    icon: React.ReactNode;
    color: GlassIconColor;
    title: string;
    value: string | number;
    subtitle?: string;
    link?: string;
    linkLabel?: string;
    delay?: number;
  }) => (
    <motion.div variants={item}>
      <Card className="group border-0 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden bg-card/80 backdrop-blur-sm">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <GlassIcon icon={icon} color={color} size="md" delay={d} />
            {link && (
              <Link to={link}>
                <motion.div
                  className="h-8 w-8 rounded-lg bg-muted/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  whileHover={{ scale: 1.1 }}
                >
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
                </motion.div>
              </Link>
            )}
          </div>
          <p className="text-xs font-medium text-muted-foreground mb-1">{title}</p>
          <motion.h3
            className="text-2xl font-bold text-foreground"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: d + 0.2, type: "spring" }}
          >
            {value}
          </motion.h3>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          {link && linkLabel && (
            <Link to={link}>
              <Button variant="link" className="px-0 mt-2 text-xs h-auto text-primary">
                {linkLabel} <ChevronRight className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );

  // ─── Quick Action Component ─────────────────────────────────────────
  const QuickAction = ({
    icon,
    color,
    label,
    link,
    primary = false,
    badge,
    d = 0,
  }: {
    icon: React.ReactNode;
    color: GlassIconColor;
    label: string;
    link: string;
    primary?: boolean;
    badge?: number;
    d?: number;
  }) => (
    <motion.div variants={item}>
      <Link to={link}>
        <motion.div
          className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 cursor-pointer ${
            primary
              ? "bg-primary/5 hover:bg-primary/10 border border-primary/20"
              : "hover:bg-muted/50 border border-transparent hover:border-border"
          }`}
          whileHover={{ x: 4 }}
          whileTap={{ scale: 0.98 }}
        >
          <GlassIcon icon={icon} color={color} size="sm" animate={false} />
          <span className="flex-1 text-sm font-medium text-foreground">{label}</span>
          {badge !== undefined && badge > 0 && (
            <Badge className="bg-accent text-accent-foreground text-xs px-2 py-0.5">
              {badge}
            </Badge>
          )}
          <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100" />
        </motion.div>
      </Link>
    </motion.div>
  );

  // ─── Student Dashboard ──────────────────────────────────────────────
  const renderStudentDashboard = () => (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<FileText />}
          color="blue"
          title="Mon PorteCV"
          value={studentStats.portecvStatus === "published" ? "Publié ✓" : studentStats.portecvStatus === "draft" ? "Brouillon" : "Non créé"}
          subtitle={studentStats.portecvStatus !== "none" ? `${studentStats.portecvCompletion}% complété` : "À créer"}
          link={studentStats.portecvId ? `/portecv/edit/${studentStats.portecvId}` : "/student/portecv/create"}
          linkLabel={studentStats.portecvStatus === "none" ? "Créer" : "Continuer"}
          delay={0}
        />
        <StatCard
          icon={<Briefcase />}
          color="orange"
          title="Candidatures"
          value={studentStats.applications}
          subtitle="Envoyées"
          link="/dashboard/applications"
          linkLabel="Voir"
          delay={0.1}
        />
        <StatCard
          icon={<Award />}
          color="green"
          title="Certifications"
          value={studentStats.certifications}
          subtitle="Validées"
          link="/student/certifications"
          linkLabel="Voir"
          delay={0.2}
        />
        <StatCard
          icon={<Star />}
          color="gold"
          title="Score Profil"
          value={studentStats.portecvCompletion > 0 ? `${studentStats.portecvCompletion}%` : "—"}
          subtitle={studentStats.portecvCompletion >= 80 ? "Excellent !" : "Complétez votre profil"}
          delay={0.3}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Actions rapides */}
        <motion.div variants={item} className="lg:col-span-1">
          <Card className="border-0 shadow-sm bg-card/80 backdrop-blur-sm h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <GlassIcon icon={<FolderOpen />} color="indigo" size="sm" animate={false} />
                Actions rapides
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <QuickAction icon={<FileText />} color="blue" label="Modifier mon PorteCV" link={studentStats.portecvId ? `/portecv/edit/${studentStats.portecvId}` : "/student/portecv/create"} primary />
              <QuickAction icon={<Search />} color="purple" label="Parcourir les offres" link="/jobs" />
              <QuickAction icon={<Award />} color="green" label="Mes certifications" link="/student/certifications" />
              <QuickAction icon={<Settings />} color="teal" label="Paramètres du compte" link="/settings" />
            </CardContent>
          </Card>
        </motion.div>

        {/* Offres recommandées */}
        <motion.div variants={item} className="lg:col-span-2">
          <Card className="border-0 shadow-sm bg-card/80 backdrop-blur-sm h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <GlassIcon icon={<Briefcase />} color="orange" size="sm" animate={false} />
                  Offres recommandées
                </CardTitle>
                <Link to="/jobs">
                  <Button variant="ghost" size="sm" className="text-xs">Voir tout</Button>
                </Link>
              </div>
              <CardDescription className="text-xs">Basées sur votre profil</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: "spring" }}
                  className="mb-4"
                >
                  <GlassIcon icon={<Briefcase />} color="orange" size="lg" animate={false} />
                </motion.div>
                <p className="text-sm text-muted-foreground">
                  Complétez votre PorteCV pour recevoir des recommandations
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );

  // ─── Recruiter Dashboard ────────────────────────────────────────────
  const renderRecruiterDashboard = () => {
    const favoriteCount = getFavoriteCount();

    return (
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard icon={<FileText />} color="blue" title="Annonces actives" value={recruiterStats.activeJobs} link="/recruiter/post-job" linkLabel="Publier" delay={0} />
          <StatCard icon={<Users />} color="purple" title="Candidatures reçues" value={recruiterStats.totalApplications} link="/recruiter/applications" linkLabel="Voir" delay={0.08} />
          <StatCard icon={<Eye />} color="teal" title="CVthèque" value="∞" link="/cvtheque" linkLabel="Explorer" delay={0.16} />
          <StatCard icon={<Heart />} color="red" title="Mes favoris" value={favoriteCount} subtitle="Profils sauvegardés" link="/recruiter/favoris" linkLabel="Voir" delay={0.24} />
          <StatCard icon={<BarChart3 />} color="orange" title="Panier" value={recruiterStats.cartItems} link="/checkout" linkLabel="Voir" delay={0.32} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Actions rapides */}
          <motion.div variants={item} className="lg:col-span-1">
            <Card className="border-0 shadow-sm bg-card/80 backdrop-blur-sm h-full">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <GlassIcon icon={<FolderOpen />} color="indigo" size="sm" animate={false} />
                  Actions rapides
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <QuickAction icon={<Plus />} color="blue" label="Publier une annonce" link="/recruiter/post-job" primary />
                <QuickAction icon={<Users />} color="purple" label="Parcourir la CVthèque" link="/cvtheque" />
                <QuickAction icon={<FileText />} color="teal" label="Gérer les candidatures" link="/recruiter/applications" />
                <QuickAction icon={<Heart />} color="red" label="Voir mes favoris" link="/recruiter/favoris" badge={favoriteCount} />
                <QuickAction icon={<Building2 />} color="orange" label="Packs et tarifs" link="/espace-recruteur" />
              </CardContent>
            </Card>
          </motion.div>

          {/* Dernières candidatures */}
          <motion.div variants={item} className="lg:col-span-2">
            <Card className="border-0 shadow-sm bg-card/80 backdrop-blur-sm h-full">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <GlassIcon icon={<Users />} color="purple" size="sm" animate={false} />
                    Dernières candidatures
                  </CardTitle>
                  <Link to="/recruiter/applications">
                    <Button variant="ghost" size="sm" className="text-xs">Voir tout</Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5, type: "spring" }}
                    className="mb-4"
                  >
                    <GlassIcon icon={<Users />} color="purple" size="lg" animate={false} />
                  </motion.div>
                  <p className="text-sm text-muted-foreground">
                    Aucune candidature pour le moment
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Activity overview with mini cards */}
        <motion.div variants={item}>
          <Card className="border-0 shadow-sm bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <GlassIcon icon={<BarChart3 />} color="cyan" size="sm" animate={false} />
                Mon activité
              </CardTitle>
              <CardDescription className="text-xs">Vue d'ensemble de votre activité de recrutement</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Vues profils", value: "0", icon: <Eye />, color: "teal" as GlassIconColor },
                  { label: "Messages envoyés", value: "0", icon: <FileText />, color: "blue" as GlassIconColor },
                  { label: "Entretiens", value: "0", icon: <Calendar />, color: "green" as GlassIconColor },
                  { label: "Taux de réponse", value: "—", icon: <TrendingUp />, color: "gold" as GlassIconColor },
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/30"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                  >
                    <GlassIcon icon={stat.icon} color={stat.color} size="sm" animate={false} />
                    <div>
                      <p className="text-lg font-bold text-foreground">{stat.value}</p>
                      <p className="text-xs text-muted-foreground">{stat.label}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    );
  };

  // ─── School Dashboard ───────────────────────────────────────────────
  const renderSchoolDashboard = () => (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Users />} color="blue" title="Étudiants" value={schoolStats.students} link="/school/students" linkLabel="Gérer" delay={0} />
        <StatCard icon={<Award />} color="green" title="Certifications" value={schoolStats.certifications} link="/school/certifications" linkLabel="Valider" delay={0.1} subtitle={schoolStats.pendingCerts > 0 ? `${schoolStats.pendingCerts} en attente` : undefined} />
        <StatCard icon={<TrendingUp />} color="purple" title="Taux complétion" value={`${schoolStats.completionRate}%`} link="/school/statistics" linkLabel="Statistiques" delay={0.2} />
        <StatCard icon={<Briefcase />} color="orange" title="Insertion" value="—" subtitle="Consultez les stats" link="/school/statistics" linkLabel="Voir" delay={0.3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Actions rapides */}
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
              <QuickAction icon={<Shield />} color="green" label="Valider les certifications" link="/school/certifications" />
              <QuickAction icon={<BarChart3 />} color="teal" label="Voir les statistiques" link="/school/statistics" />
            </CardContent>
          </Card>
        </motion.div>

        {/* Certifications en attente */}
        <motion.div variants={item} className="lg:col-span-2">
          <Card className="border-0 shadow-sm bg-card/80 backdrop-blur-sm h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <GlassIcon icon={<Award />} color="green" size="sm" animate={false} />
                  Demandes de certification en attente
                </CardTitle>
                <Link to="/school/certifications">
                  <Button variant="ghost" size="sm" className="text-xs">Voir tout</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: "spring" }}
                  className="mb-4"
                >
                  <GlassIcon icon={<Award />} color="green" size="lg" animate={false} />
                </motion.div>
                <p className="text-sm text-muted-foreground">Aucune demande en attente</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );

  const renderDashboardContent = () => {
    switch (primaryRole) {
      case "student": return renderStudentDashboard();
      case "recruiter": return renderRecruiterDashboard();
      case "school": return renderSchoolDashboard();
      default:
        return (
          <Card className="border-0 shadow-sm">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                Aucun rôle assigné. Veuillez contacter l'administrateur.
              </p>
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-7xl">
        {/* Welcome header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-wrap">
              <ProfilePhotoCard />
              <div>
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground">
                    Bonjour, {profile?.first_name || "Utilisateur"} !
                  </h1>
                  <Badge variant="secondary" className="gap-1 bg-primary/10 text-primary border-0">
                    {getRoleIcon()}
                    {getRoleLabel()}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Bienvenue sur votre tableau de bord PorteCV
                </p>
              </div>
            </div>

            {/* Decorative glass icons */}
            <div className="hidden md:flex items-center gap-2">
              <GlassIcon icon={<Bell />} color="gold" size="sm" delay={0.3} />
              <GlassIcon icon={<Calendar />} color="teal" size="sm" delay={0.4} />
              <GlassIcon icon={<Settings />} color="indigo" size="sm" delay={0.5} onClick={() => navigate("/settings")} />
            </div>
          </div>
        </motion.div>

        {renderDashboardContent()}
      </main>

      <Footer />
    </div>
  );
};

export default Dashboard;
