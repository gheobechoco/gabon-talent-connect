import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  XCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from "recharts";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

interface ProfileData {
  first_name: string;
  last_name: string;
  email: string;
  avatar_url: string | null;
}

interface PorteCVData {
  id: string;
  title: string | null;
  completion_percentage: number | null;
  status: string | null;
  is_public: boolean | null;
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
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [portecv, setPortecv] = useState<PorteCVData | null>(null);
  const [applications, setApplications] = useState<ApplicationData[]>([]);
  const [stats, setStats] = useState({
    totalApplications: 0,
    pending: 0,
    interviews: 0,
    offers: 0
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
        // Fetch PorteCV
        const { data: portecvData } = await supabase
          .from("portecv")
          .select("*")
          .eq("student_id", studentData.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .single();

        setPortecv(portecvData);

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
        const pending = applicationsData?.filter(a => a.status === "pending").length || 0;
        const interviews = applicationsData?.filter(a => a.status === "interview").length || 0;
        const offers = applicationsData?.filter(a => a.status === "accepted").length || 0;

        setStats({
          totalApplications: totalApps,
          pending,
          interviews,
          offers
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
      case "accepted": return "text-green-600 bg-green-50";
      case "interview": return "text-blue-600 bg-blue-50";
      case "rejected": return "text-red-600 bg-red-50";
      default: return "text-yellow-600 bg-yellow-50";
    }
  };

  const getStatusIcon = (status: string | null) => {
    switch (status) {
      case "accepted": return <CheckCircle2 className="h-4 w-4" />;
      case "interview": return <Send className="h-4 w-4" />;
      case "rejected": return <XCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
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
                <p className="text-sm text-muted-foreground mt-0.5">
                  {t("dashboard.welcome")}
                </p>
              </div>
            </div>
            {!portecv && (
              <Button onClick={() => navigate("/portecv/create")} size="lg" className="gap-2 shadow-lg">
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
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          <Card className="border-l-4 border-l-primary hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t("dashboard.applications")}</p>
                  <h3 className="text-3xl font-bold text-foreground mt-2">{stats.totalApplications}</h3>
                </div>
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Briefcase className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-accent hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t("dashboard.pending")}</p>
                  <h3 className="text-3xl font-bold text-foreground mt-2">{stats.pending}</h3>
                </div>
                <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-chart-2 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t("dashboard.interviews")}</p>
                  <h3 className="text-3xl font-bold text-foreground mt-2">{stats.interviews}</h3>
                </div>
                <div className="h-12 w-12 rounded-full bg-chart-2/10 flex items-center justify-center">
                  <Send className="h-6 w-6 text-chart-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-chart-3 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{t("dashboard.offers")}</p>
                  <h3 className="text-3xl font-bold text-foreground mt-2">{stats.offers}</h3>
                </div>
                <div className="h-12 w-12 rounded-full bg-chart-3/10 flex items-center justify-center">
                  <Award className="h-6 w-6 text-chart-3" />
                </div>
              </div>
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
            <Card className="overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  {t("dashboard.myportecv")}
                </CardTitle>
                <CardDescription>{t("dashboard.manage")}</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                {portecv ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-lg">{portecv.title || t("dashboard.myportecv")}</h4>
                        <p className="text-sm text-muted-foreground">
                          {portecv.is_public ? `✅ ${t("dashboard.published")}` : `📝 ${t("dashboard.draft")}`}
                        </p>
                      </div>
                      <Badge variant={portecv.completion_percentage === 100 ? "default" : "secondary"}>
                        {portecv.completion_percentage || 0}% {t("dashboard.completed")}
                      </Badge>
                    </div>
                    <Progress value={portecv.completion_percentage || 0} className="h-2" />
                    <div className="flex gap-2">
                      <Button onClick={() => navigate(`/portecv/edit/${portecv.id}`)} variant="outline" className="gap-2">
                        <Edit className="h-4 w-4" />
                        {t("dashboard.edit")}
                      </Button>
                      <Button onClick={() => navigate(`/portecv/${portecv.id}`)} variant="outline" className="gap-2">
                        <Eye className="h-4 w-4" />
                        {t("dashboard.view")}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FileText className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                    <h4 className="font-semibold mb-2">{t("dashboard.noportecv")}</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      {t("dashboard.createportecv.desc")}
                    </p>
                    <Button onClick={() => navigate("/portecv/create")} className="gap-2">
                      <Plus className="h-4 w-4" />
                      {t("cta.createportecv")}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Applications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  {t("dashboard.recentapplications")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {applications.length > 0 ? (
                  <div className="space-y-3">
                    {applications.map((app) => (
                      <div
                        key={app.id}
                        className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={app.job_posting?.company?.logo_url || undefined} />
                            <AvatarFallback>{app.job_posting?.company?.name?.[0] || "E"}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{app.job_posting?.title}</p>
                            <p className="text-sm text-muted-foreground">{app.job_posting?.company?.name}</p>
                          </div>
                        </div>
                        <Badge className={getStatusColor(app.status)}>
                          <span className="flex items-center gap-1">
                            {getStatusIcon(app.status)}
                            {app.status || "pending"}
                          </span>
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Briefcase className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>{t("dashboard.noapplications")}</p>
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
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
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
                  className="h-[250px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 12 }}
                        tickLine={false}
                        axisLine={false}
                      />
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

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>{t("dashboard.quickactions")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button onClick={() => navigate("/jobs")} variant="outline" className="w-full justify-start gap-2">
                  <Briefcase className="h-4 w-4" />
                  {t("dashboard.browsejobs")}
                </Button>
                <Button onClick={() => navigate("/portecv/create")} variant="outline" className="w-full justify-start gap-2">
                  <FileText className="h-4 w-4" />
                  {t("dashboard.manageportecv")}
                </Button>
                <Button onClick={() => navigate("/certifications")} variant="outline" className="w-full justify-start gap-2">
                  <Award className="h-4 w-4" />
                  {t("dashboard.mycertifications")}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
