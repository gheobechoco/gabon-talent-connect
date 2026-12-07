import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useProfileFavorites } from "@/hooks/useProfileFavorites";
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
  ShoppingCart,
  FolderOpen,
  Star,
  Calendar,
  Bell,
  Shield,
  Upload,
  ArrowUpRight,
  FileSignature,
  ClipboardList,
} from "lucide-react";
import { useTx } from "@/contexts/LanguageContext";
import ProfilePhotoCard from "@/components/dashboard/ProfilePhotoCard";
import { RecentNotifications } from "@/components/notifications/RecentNotifications";

// ─── Animation variants ───────────────────────────────────────────────
const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: 0.2 },
  },
};

const item = {
  hidden: { opacity: 1 },
  show: { opacity: 1 },
};

const Dashboard = () => {
  const { user, profile, roles, isLoading, primaryRole } = useAuth();
  const { count: profileFavoriteCount } = useProfileFavorites();
  const navigate = useNavigate();
  const tx = useTx();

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
      <Card className="group overflow-hidden border bg-card transition-colors hover:border-primary/40">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <GlassIcon icon={icon} color={color} size="md" delay={d} />
          </div>
          <p className="text-xs font-medium text-muted-foreground mb-1">{title}</p>
          <p className="text-2xl font-semibold tabular-nums text-foreground">{value}</p>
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
        >
          <GlassIcon icon={icon} color={color} size="sm" animate={false} />
          <span className="flex-1 text-sm font-medium text-foreground">{label}</span>
          {badge !== undefined && badge > 0 && (
            <Badge className="bg-accent text-accent-foreground text-xs px-2 py-0.5">
              {badge}
            </Badge>
          )}
          <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden />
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
          value={studentStats.portecvStatus === "published" ? "Publié" : studentStats.portecvStatus === "draft" ? "Brouillon" : "Non créé"}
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
          <Card className="border bg-card h-full">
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
              <QuickAction icon={<FileSignature />} color="indigo" label={tx("Mes conventions", "My agreements")} link="/conventions" />
              <QuickAction icon={<Settings />} color="teal" label="Paramètres du compte" link="/settings" />
            </CardContent>
          </Card>
        </motion.div>

        {/* Dernières notifications */}
        <motion.div variants={item} className="lg:col-span-2">
          <RecentNotifications
            className="h-full"
            emptyText="Vous serez prévenu ici quand un recruteur consulte votre PorteCV, quand votre école le certifie et quand une candidature avance."
            emptyAction={{ label: "Voir les offres", to: "/jobs" }}
          />
        </motion.div>
      </div>
    </motion.div>
  );

  // ─── Recruiter Dashboard ────────────────────────────────────────────
  const renderRecruiterDashboard = () => {
    const favoriteCount = profileFavoriteCount;

    return (
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={<FileText />} color="blue" title={tx("Annonces actives", "Active listings")} value={recruiterStats.activeJobs} link="/recruiter/post-job" linkLabel={tx("Publier", "Post")} delay={0} />
          <StatCard icon={<Users />} color="purple" title={tx("Candidatures reçues", "Applications received")} value={recruiterStats.totalApplications} link="/recruiter/applications" linkLabel={tx("Voir", "View")} delay={0.08} />
          <StatCard icon={<Heart />} color="red" title={tx("Profils en favoris", "Saved profiles")} value={favoriteCount} link="/recruiter/favoris" linkLabel={tx("Voir", "View")} delay={0.16} />
          <StatCard icon={<ShoppingCart />} color="orange" title={tx("Panier", "Cart")} value={recruiterStats.cartItems} link="/checkout" linkLabel={tx("Voir", "View")} delay={0.24} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Actions rapides */}
          <motion.div variants={item} className="lg:col-span-1">
            <Card className="border bg-card h-full">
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
                <QuickAction icon={<FileSignature />} color="indigo" label={tx("Conventions", "Agreements")} link="/conventions" />
                <QuickAction icon={<ClipboardList />} color="green" label={tx("Registre stagiaires", "Intern register")} link="/recruiter/registre" />
                <QuickAction icon={<Heart />} color="red" label="Voir mes favoris" link="/recruiter/favoris" badge={favoriteCount} />
                <QuickAction icon={<Building2 />} color="orange" label="Packs et tarifs" link="/espace-recruteur" />
              </CardContent>
            </Card>
          </motion.div>

          {/* Dernières candidatures */}
          <motion.div variants={item} className="lg:col-span-2">
            <Card className="border bg-card h-full">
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

        {/* Dernières notifications */}
        <motion.div variants={item}>
          <RecentNotifications
            emptyText="Vous serez prévenu ici à chaque nouvelle candidature reçue sur vos offres."
            emptyAction={{ label: "Publier une offre", to: "/recruiter/post-job" }}
          />
        </motion.div>
      </motion.div>
    );
  };

  // ─── School Dashboard ───────────────────────────────────────────────
  const renderSchoolDashboard = () => (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard icon={<Users />} color="blue" title={tx("Étudiants", "Students")} value={schoolStats.students} link="/espace-ecole/etudiants" linkLabel={tx("Gérer", "Manage")} delay={0} />
        <StatCard icon={<Award />} color="green" title="Certifications" value={schoolStats.certifications} link="/espace-ecole/certifications" linkLabel={tx("Valider", "Review")} delay={0.1} subtitle={schoolStats.pendingCerts > 0 ? tx(`${schoolStats.pendingCerts} en attente`, `${schoolStats.pendingCerts} pending`) : undefined} />
        <StatCard icon={<TrendingUp />} color="purple" title={tx("Profils complétés", "Profiles completed")} value={`${schoolStats.completionRate}%`} link="/espace-ecole/statistiques" linkLabel={tx("Statistiques", "Statistics")} delay={0.2} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Actions rapides */}
        <motion.div variants={item} className="lg:col-span-1">
          <Card className="border bg-card h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <GlassIcon icon={<FolderOpen />} color="indigo" size="sm" animate={false} />
                Actions rapides
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <QuickAction icon={<Upload />} color="blue" label="Importer des étudiants (CSV)" link="/espace-ecole/etudiants/import" primary />
              <QuickAction icon={<Users />} color="purple" label="Gérer les étudiants" link="/espace-ecole/etudiants" />
              <QuickAction icon={<Shield />} color="green" label="Valider les certifications" link="/espace-ecole/certifications" />
              <QuickAction icon={<BarChart3 />} color="teal" label="Voir les statistiques" link="/espace-ecole/statistiques" />
            </CardContent>
          </Card>
        </motion.div>

        {/* Certifications en attente */}
        <motion.div variants={item} className="lg:col-span-2">
          <Card className="border bg-card h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <GlassIcon icon={<Award />} color="green" size="sm" animate={false} />
                  Demandes de certification en attente
                </CardTitle>
                <Link to="/espace-ecole/certifications">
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
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-sans font-semibold text-foreground">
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

            <div className="hidden md:flex items-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link to="/notifications"><Bell className="mr-1.5 h-4 w-4" />Notifications</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/settings"><Settings className="mr-1.5 h-4 w-4" />Paramètres</Link>
              </Button>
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
