import { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorites } from "@/hooks/useFavorites";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
  Heart
} from "lucide-react";

const Dashboard = () => {
  const { user, profile, roles, isLoading, primaryRole } = useAuth();
  const { getFavoriteCount } = useFavorites();
  const navigate = useNavigate();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      navigate("/auth", { replace: true });
      return;
    }
    // Auto-redirect to role-specific dashboard if on generic /dashboard
    if (primaryRole && window.location.pathname === "/dashboard") {
      const route =
        primaryRole === "recruiter" ? "/recruiter/dashboard"
        : primaryRole === "school" ? "/school/dashboard"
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
                <Skeleton key={i} className="h-40" />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  const getRoleIcon = () => {
    switch (primaryRole) {
      case "student":
        return <User className="w-5 h-5" />;
      case "recruiter":
        return <Building2 className="w-5 h-5" />;
      case "school":
        return <GraduationCap className="w-5 h-5" />;
      default:
        return <User className="w-5 h-5" />;
    }
  };

  const getRoleLabel = () => {
    switch (primaryRole) {
      case "student":
        return "Étudiant";
      case "recruiter":
        return "Recruteur";
      case "school":
        return "École";
      default:
        return "Utilisateur";
    }
  };

  const renderStudentDashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Carte Mon PorteCV - le lien "Continuer" pointe vers /student/portecv */}
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Mon PorteCV</CardTitle>
            <FileText className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">En cours</div>
            <p className="text-xs text-muted-foreground">45% complété</p>
            <Link to="/student/portecv">
              <Button variant="link" className="px-0 mt-2">
                Continuer <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Candidatures</CardTitle>
            <Briefcase className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">Candidatures envoyées</p>
            <Link to="/jobs">
              <Button variant="link" className="px-0 mt-2">
                Voir les offres <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Certifications</CardTitle>
            <Award className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">Certifications obtenues</p>
            <Link to="/certifications/request">
              <Button variant="link" className="px-0 mt-2">
                Demander <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {/* Le lien "Modifier mon PorteCV" pointe vers /student/portecv */}
            <Link to="/student/portecv" className="block">
              <Button variant="outline" className="w-full justify-start gap-3">
                <FileText className="w-4 h-4" />
                Modifier mon PorteCV
              </Button>
            </Link>
            <Link to="/jobs" className="block">
              <Button variant="outline" className="w-full justify-start gap-3">
                <Briefcase className="w-4 h-4" />
                Parcourir les offres d'emploi
              </Button>
            </Link>
            <Link to="/certifications/request" className="block">
              <Button variant="outline" className="w-full justify-start gap-3">
                <Award className="w-4 h-4" />
                Demander une certification
              </Button>
            </Link>
            <Link to="/settings" className="block">
              <Button variant="outline" className="w-full justify-start gap-3">
                <Settings className="w-4 h-4" />
                Paramètres du compte
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Offres recommandées</CardTitle>
            <CardDescription>Basées sur votre profil</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Complétez votre PorteCV pour recevoir des recommandations</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderRecruiterDashboard = () => {
    const favoriteCount = getFavoriteCount();

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Annonces actives</CardTitle>
              <FileText className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <Link to="/recruiter/post-job">
                <Button variant="link" className="px-0 mt-2">
                  Publier <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Candidatures reçues</CardTitle>
              <Users className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <Link to="/recruiter/applications">
                <Button variant="link" className="px-0 mt-2">
                  Voir <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">CVthèque</CardTitle>
              <Eye className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">∞</div>
              <Link to="/cvtheque">
                <Button variant="link" className="px-0 mt-2">
                  Explorer <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Panier</CardTitle>
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <Link to="/checkout">
                <Button variant="link" className="px-0 mt-2">
                  Voir <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Nouvelle carte Mes favoris */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Mes favoris</CardTitle>
              <Heart className="w-4 h-4 text-accent fill-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{favoriteCount}</div>
              <p className="text-xs text-muted-foreground">Profils sauvegardés</p>
              <Link to="/recruiter/favoris">
                <Button variant="link" className="px-0 mt-2">
                  Voir mes favoris <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link to="/recruiter/post-job" className="block">
                <Button className="w-full justify-start gap-3">
                  <Plus className="w-4 h-4" />
                  Publier une annonce
                </Button>
              </Link>
              <Link to="/cvtheque" className="block">
                <Button variant="outline" className="w-full justify-start gap-3">
                  <Users className="w-4 h-4" />
                  Parcourir la CVthèque
                </Button>
              </Link>
              <Link to="/recruiter/applications" className="block">
                <Button variant="outline" className="w-full justify-start gap-3">
                  <FileText className="w-4 h-4" />
                  Gérer les candidatures
                </Button>
              </Link>
              <Link to="/recruiter/favoris" className="block">
                <Button variant="outline" className="w-full justify-start gap-3">
                  <Heart className="w-4 h-4 text-accent" />
                  Voir mes favoris
                  {favoriteCount > 0 && (
                    <Badge variant="secondary" className="ml-auto bg-accent text-white">
                      {favoriteCount}
                    </Badge>
                  )}
                </Button>
              </Link>
              <Link to="/espace-recruteur" className="block">
                <Button variant="outline" className="w-full justify-start gap-3">
                  <Building2 className="w-4 h-4" />
                  Voir les packs et tarifs
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Dernières candidatures</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Aucune candidature pour le moment</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  };

  const renderSchoolDashboard = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Étudiants</CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <Link to="/school/students">
              <Button variant="link" className="px-0 mt-2">
                Gérer <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Certifications</CardTitle>
            <Award className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <Link to="/school/certifications">
              <Button variant="link" className="px-0 mt-2">
                Valider <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Taux complétion</CardTitle>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0%</div>
            <Link to="/school/statistics">
              <Button variant="link" className="px-0 mt-2">
                Statistiques <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Insertion</CardTitle>
            <Briefcase className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0%</div>
            <p className="text-xs text-muted-foreground">Taux d'insertion</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link to="/school/students/import" className="block">
              <Button className="w-full justify-start gap-3">
                <Plus className="w-4 h-4" />
                Importer des étudiants (CSV)
              </Button>
            </Link>
            <Link to="/school/students" className="block">
              <Button variant="outline" className="w-full justify-start gap-3">
                <Users className="w-4 h-4" />
                Gérer les étudiants
              </Button>
            </Link>
            <Link to="/school/certifications" className="block">
              <Button variant="outline" className="w-full justify-start gap-3">
                <Award className="w-4 h-4" />
                Valider les certifications
              </Button>
            </Link>
            <Link to="/school/statistics" className="block">
              <Button variant="outline" className="w-full justify-start gap-3">
                <TrendingUp className="w-4 h-4" />
                Voir les statistiques
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Demandes de certification en attente</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              <Award className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Aucune demande en attente</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderDashboardContent = () => {
    switch (primaryRole) {
      case "student":
        return renderStudentDashboard();
      case "recruiter":
        return renderRecruiterDashboard();
      case "school":
        return renderSchoolDashboard();
      default:
        return (
          <Card>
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
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Welcome header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-display font-bold">
                Bonjour, {profile?.first_name || "Utilisateur"} !
              </h1>
              <Badge variant="secondary" className="gap-1">
                {getRoleIcon()}
                {getRoleLabel()}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              Bienvenue sur votre tableau de bord PorteCV
            </p>
          </div>

          {renderDashboardContent()}
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default Dashboard;