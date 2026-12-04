// src/pages/StudentDashboard.tsx
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Briefcase,
  Award,
  TrendingUp,
  Plus,
  Eye,
  Edit,
  Send,
  CheckCircle2,
  Clock,
  XCircle,
  Globe,
  ArrowRight,
  Search,
  Settings,
  ExternalLink,
} from "lucide-react";
import { motion } from "framer-motion";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";
import { toast } from "sonner";
import { useLanguage, useTx } from "@/contexts/LanguageContext";
import { Gamepad2 } from "lucide-react";
import { getProfileScore } from "@/lib/profileScore";
import QRCodeCard from "@/components/dashboard/QRCodeCard";

interface ProfileData {
  first_name: string;
  last_name: string;
  email: string;
  avatar_url: string | null;
}

interface PorteCVData {
  id: string;
  student_id: string;
  title: string | null;
  completion_percentage: number | null;
  status: string | null;
  is_public: boolean | null;
  type: "medium" | "premium";
}

interface ApplicationData {
  id: string;
  status: string | null;
  created_at: string;
  job_posting: {
    title: string;
    company: {
      name: string;
      logo_url: string | null;
    };
  };
}

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const tx = useTx();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [portecv, setPortecv] = useState<PorteCVData | null>(null);
  const [studentId, setStudentId] = useState<string | null>(null);
  const [applications, setApplications] = useState<ApplicationData[]>([]);
  const [stats, setStats] = useState({
    totalApplications: 0,
    pending: 0,
    interviews: 0,
    offers: 0,
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/auth");
        return;
      }

      // Fetch profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      setProfile(profileData);

      // Fetch student record
      const { data: studentData } = await supabase
        .from("students")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (studentData) {
        setStudentId(studentData.id);
        // Fetch PorteCV
        const { data: portecvData } = await supabase
          .from("portecv")
          .select("*")
          .eq("student_id", studentData.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (portecvData) {
          // Type is not stored in DB; read from localStorage fallback
          let storedType: "medium" | "premium" = "medium";
          try {
            const raw = localStorage.getItem("portecv_form_data");
            if (raw) {
              const parsed = JSON.parse(raw);
              if (parsed?.portecvType === "premium" || parsed?.portecvType === "medium") {
                storedType = parsed.portecvType;
              }
            }
          } catch {}
          setPortecv({
            ...portecvData,
            student_id: studentData.id,
            type: storedType,
          } as any);
        }

        // Fetch applications with job details
        const { data: applicationsData } = await supabase
          .from("job_applications")
          .select(`
            *,
            job_posting:job_postings(
              title,
              company:companies(name, logo_url)
            )
          `)
          .eq("student_id", studentData.id)
          .order("created_at", { ascending: false })
          .limit(5);

        setApplications(applicationsData || []);

        // Calculate stats
        const totalApps = applicationsData?.length || 0;
        const pending = applicationsData?.filter((a) => a.status === "pending").length || 0;
        const interviews = applicationsData?.filter((a) => a.status === "interview").length || 0;
        const offers = applicationsData?.filter((a) => a.status === "accepted").length || 0;

        setStats({
          totalApplications: totalApps,
          pending,
          interviews,
          offers,
        });
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error(t("dashboard.error"));
    } finally {
      setLoading(false);
    }
  };

  const getInitials = () => {
    if (!profile) return "ST";
    return `${profile.first_name?.[0] || ""}${profile.last_name?.[0] || ""}`.toUpperCase();
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case "accepted":
        return "text-green-600 bg-green-50";
      case "interview":
        return "text-blue-600 bg-blue-50";
      case "rejected":
        return "text-red-600 bg-red-50";
      default:
        return "text-yellow-600 bg-yellow-50";
    }
  };

  const getStatusIcon = (status: string | null) => {
    switch (status) {
      case "accepted":
        return <CheckCircle2 className="h-4 w-4" />;
      case "interview":
        return <Send className="h-4 w-4" />;
      case "rejected":
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const chartData = [
    { name: t("dashboard.applications"), value: stats.totalApplications, color: "hsl(var(--primary))" },
    { name: t("dashboard.pending"), value: stats.pending, color: "hsl(var(--accent))" },
    { name: t("dashboard.interviews"), value: stats.interviews, color: "hsl(var(--chart-2))" },
    { name: t("dashboard.offers"), value: stats.offers, color: "hsl(var(--chart-3))" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 border-4 border-primary/10 shadow-lg">
                <AvatarImage src={profile?.avatar_url || undefined} />
                <AvatarFallback className="text-xl font-bold bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                  {t("dashboard.hello")}, {profile?.first_name || "Étudiant"} 👋
                </h1>
                <p className="text-sm text-muted-foreground mt-0.5">{t("dashboard.welcome")}</p>
              </div>
            </div>
            {!portecv && (
              <Button onClick={() => navigate("/student/portecv/select")} size="lg" className="gap-2 shadow-lg">
                <Plus className="h-5 w-5" />
                {t("cta.createportecv")}
              </Button>
            )}
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6"
        >
          <Card className="border-0 shadow-sm hover:shadow-md transition-all bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Briefcase className="h-5 w-5 text-primary" />
                </div>
              </div>
              <p className="text-xs font-medium text-muted-foreground mb-1">{t("dashboard.applications")}</p>
              <h3 className="text-2xl font-bold text-foreground">{stats.totalApplications}</h3>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-all bg-gradient-to-br from-yellow-500/5 to-yellow-500/10">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="h-10 w-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
              </div>
              <p className="text-xs font-medium text-muted-foreground mb-1">{t("dashboard.pending")}</p>
              <h3 className="text-2xl font-bold text-foreground">{stats.pending}</h3>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-all bg-gradient-to-br from-blue-500/5 to-blue-500/10">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Send className="h-5 w-5 text-blue-600" />
                </div>
              </div>
              <p className="text-xs font-medium text-muted-foreground mb-1">{t("dashboard.interviews")}</p>
              <h3 className="text-2xl font-bold text-foreground">{stats.interviews}</h3>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm hover:shadow-md transition-all bg-gradient-to-br from-green-500/5 to-green-500/10">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <Award className="h-5 w-5 text-green-600" />
                </div>
              </div>
              <p className="text-xs font-medium text-muted-foreground mb-1">{t("dashboard.offers")}</p>
              <h3 className="text-2xl font-bold text-foreground">{stats.offers}</h3>
            </CardContent>
          </Card>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2 space-y-6"
          >
            {/* PorteCV Status */}
            <Card className="overflow-hidden border-0 shadow-md">
              <CardHeader className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="h-5 w-5" />
                  {t("dashboard.myportecv")}
                </CardTitle>
                <CardDescription className="text-xs">{t("dashboard.manage")}</CardDescription>
              </CardHeader>
              <CardContent className="p-5">
                {portecv ? (
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-base mb-1">{portecv.title || t("dashboard.myportecv")}</h4>
                        <div className="flex items-center gap-2">
                          {portecv.is_public ? (
                            <Badge className="bg-green-500 hover:bg-green-600">
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              {t("dashboard.published")}
                            </Badge>
                          ) : (
                            <Badge variant="secondary">
                              <Clock className="h-3 w-3 mr-1" />
                              {t("dashboard.draft")}
                            </Badge>
                          )}
                          <Badge variant="outline" className="font-mono text-xs">
                            {portecv.completion_percentage || 0}%
                          </Badge>
                          <Badge variant="outline" className="font-mono text-xs bg-primary/5 border-primary/30 text-primary">
                            Score {getProfileScore({ completion: portecv.completion_percentage ?? 0 })}%
                          </Badge>
                          <Badge
                            className={`${
                              portecv.type === "premium" ? "bg-amber-500" : "bg-blue-500"
                            } text-white text-xs`}
                          >
                            {portecv.type === "premium" ? "Premium" : "Medium"}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {!portecv.is_public && (
                      <>
                        <Progress value={portecv.completion_percentage || 0} className="h-2" />
                        <p className="text-xs text-muted-foreground">
                          {portecv.completion_percentage === 100
                            ? "✨ Votre PorteCV est prêt à être publié !"
                            : `Complétez encore ${100 - (portecv.completion_percentage || 0)}% pour publier`}
                        </p>
                      </>
                    )}

                    <div className="flex gap-2 pt-2">
                      {portecv.is_public ? (
                        <>
                          <Button
                            onClick={() => navigate(`/portecv/preview/${portecv.id}`)}
                            className="gap-2 flex-1"
                          >
                            <Eye className="h-4 w-4" />
                            {t("dashboard.view")}
                          </Button>
                          <Button
                            onClick={() => navigate(`/portecv/edit/${portecv.id}`)}
                            variant="outline"
                            className="gap-2"
                          >
                            <Edit className="h-4 w-4" />
                            {t("dashboard.edit")}
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            onClick={() => navigate(`/portecv/preview/${portecv.id}`)}
                            variant="outline"
                            className="gap-2 flex-1"
                          >
                            <Eye className="h-4 w-4" />
                            Aperçu
                          </Button>
                          <Button
                            onClick={() => navigate(`/portecv/edit/${portecv.id}`)}
                            className="gap-2 flex-1"
                          >
                            <Edit className="h-4 w-4" />
                            Continuer
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <div className="h-16 w-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                      <FileText className="h-8 w-8 text-primary" />
                    </div>
                    <h4 className="font-semibold mb-1 text-base">{t("dashboard.noportecv")}</h4>
                    <p className="text-xs text-muted-foreground mb-4">{t("dashboard.createportecv.desc")}</p>
                    <Button onClick={() => navigate("/student/portecv/select")} className="gap-2">
                      <Plus className="h-4 w-4" />
                      {t("cta.createportecv")}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Applications */}
            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Briefcase className="h-5 w-5" />
                  {t("dashboard.recentapplications")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {applications.length > 0 ? (
                  <div className="space-y-2">
                    {applications.map((app) => (
                      <div
                        key={app.id}
                        className="flex items-center justify-between p-3 rounded-xl border-0 bg-muted/30 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9 border-2 border-background shadow-sm">
                            <AvatarImage src={app.job_posting?.company?.logo_url || undefined} />
                            <AvatarFallback className="text-xs">
                              {app.job_posting?.company?.name?.[0] || "E"}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm">{app.job_posting?.title}</p>
                            <p className="text-xs text-muted-foreground">{app.job_posting?.company?.name}</p>
                          </div>
                        </div>
                        <Badge className={getStatusColor(app.status)} variant="secondary">
                          <span className="flex items-center gap-1">
                            {getStatusIcon(app.status)}
                            <span className="text-xs">{app.status || "pending"}</span>
                          </span>
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <div className="h-14 w-14 mx-auto mb-3 rounded-full bg-muted flex items-center justify-center">
                      <Briefcase className="h-7 w-7 opacity-50" />
                    </div>
                    <p className="text-sm">{t("dashboard.noapplications")}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Right Column */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {/* Stats Chart */}
            <Card className="border-0 shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="h-5 w-5" />
                  {t("dashboard.statistics")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    value: {
                      label: "Nombre",
                    },
                  }}
                  className="h-[220px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                      <YAxis hide />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            {/* QR Code */}
            {portecv && <QRCodeCard portecvId={portecv.id} isPublic={!!portecv.is_public} />}

            {/* Jeu « Recruteur d'un jour » (réservé aux étudiants) */}
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-primary/10 text-primary"><Gamepad2 className="h-5 w-5" /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{tx("Recruteur d'un jour", "Recruiter for a day")}</p>
                  <p className="text-xs text-muted-foreground">{tx("75 s pour trier des CV comme un recruteur.", "75 s to screen CVs like a recruiter.")}</p>
                </div>
                <Button asChild size="sm"><Link to="/student/jeu">{tx("Jouer", "Play")}</Link></Button>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-foreground px-1">{t("dashboard.quickactions")}</h3>

              {/* Modifier mon PorteCV */}
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Card
                  className="border-0 shadow-sm cursor-pointer overflow-hidden group hover:shadow-md transition-all duration-200"
                  onClick={() => {
                    if (portecv) {
                      navigate(`/portecv/edit/${portecv.id}`);
                    } else {
                      navigate("/student/portecv/select");
                    }
                  }}
                >
                  <CardContent className="p-0">
                    <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-primary/5 to-primary/10 group-hover:from-primary/10 group-hover:to-primary/15 transition-colors">
                      <div className="h-12 w-12 rounded-2xl bg-primary/15 flex items-center justify-center flex-shrink-0 shadow-sm">
                        <Edit className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground">Modifier mon PorteCV</p>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          {portecv ? "Continuer la rédaction" : "Créer votre profil"}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Voir le PorteCV publié */}
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Card
                  className={`border-0 shadow-sm overflow-hidden group transition-all duration-200 ${
                    portecv?.is_public && studentId ? "cursor-pointer hover:shadow-md" : "opacity-60 cursor-not-allowed"
                  }`}
                  onClick={() => portecv?.is_public && studentId && window.open(`/portecv/${studentId}`, "_blank")}
                >
                  <CardContent className="p-0">
                    <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-emerald-500/5 to-emerald-500/10 group-hover:from-emerald-500/10 group-hover:to-emerald-500/15 transition-colors">
                      <div className="h-12 w-12 rounded-2xl bg-emerald-500/15 flex items-center justify-center flex-shrink-0 shadow-sm">
                        <Globe className="h-5 w-5 text-emerald-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground">Voir le PorteCV publié</p>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          {portecv?.is_public ? "Vue publique · Partageable" : "Publiez d'abord votre PorteCV"}
                        </p>
                      </div>
                      <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-emerald-600 transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Offres d'emploi */}
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Card
                  className="border-0 shadow-sm cursor-pointer overflow-hidden group hover:shadow-md transition-all duration-200"
                  onClick={() => navigate("/jobs")}
                >
                  <CardContent className="p-0">
                    <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-500/5 to-blue-500/10 group-hover:from-blue-500/10 group-hover:to-blue-500/15 transition-colors">
                      <div className="h-12 w-12 rounded-2xl bg-blue-500/15 flex items-center justify-center flex-shrink-0 shadow-sm">
                        <Search className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground">{t("dashboard.browsejobs")}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Explorer les opportunités</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Certification */}
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Card
                  className="border-0 shadow-sm cursor-pointer overflow-hidden group hover:shadow-md transition-all duration-200"
                  onClick={() => navigate("/student/certifications")}
                >
                  <CardContent className="p-0">
                    <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-amber-500/5 to-amber-500/10 group-hover:from-amber-500/10 group-hover:to-amber-500/15 transition-colors">
                      <div className="h-12 w-12 rounded-2xl bg-amber-500/15 flex items-center justify-center flex-shrink-0 shadow-sm">
                        <Award className="h-5 w-5 text-amber-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground">Demander une certification</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Valider votre parcours</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-amber-600 group-hover:translate-x-1 transition-all" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Paramètres */}
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Card
                  className="border-0 shadow-sm cursor-pointer overflow-hidden group hover:shadow-md transition-all duration-200"
                  onClick={() => navigate("/settings")}
                >
                  <CardContent className="p-0">
                    <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-muted/30 to-muted/50 group-hover:from-muted/50 group-hover:to-muted/70 transition-colors">
                      <div className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center flex-shrink-0 shadow-sm">
                        <Settings className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground">Paramètres</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Gérer mon compte</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-all" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;