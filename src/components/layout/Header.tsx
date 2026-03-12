import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, User, Building2, GraduationCap, LogOut, ShoppingCart } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/hooks/useCart";
import { Badge } from "@/components/ui/badge";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LanguageToggle } from "@/components/ui/LanguageToggle";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, profile, primaryRole, signOut } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const getNavLinks = () => {
    const base = [{ label: "Accueil", href: "/" }];

    if (!user) {
      // Non connecté : tout visible
      return [
        ...base,
        { label: "Offres d'emploi", href: "/jobs" },
        { label: "CVthèque", href: "/cvtheque" },
        { label: "Écoles partenaires", href: "/ecoles-partenaires" },
      ];
    }

    if (primaryRole === "student") {
      return [
        ...base,
        { label: "Offres d'emploi", href: "/jobs" },
        // Redirige vers la page de chargement
        { label: "Mon PorteCV", href: "/student/portecv" },
        { label: "Mes candidatures", href: "/dashboard/applications" },
      ];
    }

    if (primaryRole === "recruiter") {
      return [
        ...base,
        { label: "CVthèque", href: "/cvtheque" },
        { label: "Top 25", href: "/recruiter/top25" },
        { label: "Publier une offre", href: "/recruiter/post-job" },
      ];
    }

    if (primaryRole === "school") {
      return [
        ...base,
        { label: "Mes étudiants", href: "/espace-ecole/etudiants" },
        { label: "Certifications", href: "/espace-ecole/certifications" },
        { label: "Statistiques", href: "/espace-ecole/statistiques" },
      ];
    }

    return base;
  };

  const navLinks = getNavLinks();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 bg-white/10 dark:bg-gray-900/10 backdrop-blur-md border-b border-white/20 dark:border-gray-700/20 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-display font-bold text-xl">P</span>
            </div>
            <div className="hidden sm:block">
              <span className="font-display font-bold text-xl text-foreground">Porte</span>
              <span className="font-display font-bold text-xl text-primary">CV</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors rounded-md hover:bg-muted"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center gap-2">
            <ThemeToggle />
            <LanguageToggle />
            {user ? (
              <>
                {primaryRole === "recruiter" && (
                  <Link to="/checkout" className="relative">
                    <Button variant="ghost" size="icon" className="backdrop-blur-sm bg-white/5 hover:bg-white/10 border border-white/10">
                      <ShoppingCart className="w-5 h-5" />
                      {itemCount > 0 && (
                        <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                          {itemCount}
                        </Badge>
                      )}
                    </Button>
                  </Link>
                )}
                <NotificationBell />
                <Link to={primaryRole === "recruiter" ? "/recruiter/dashboard" : primaryRole === "school" ? "/school/dashboard" : "/student/dashboard"}>
                  <Button variant="outline" size="sm" className="gap-2 backdrop-blur-sm bg-white/5 hover:bg-white/10 border border-white/10">
                    {primaryRole === "student" && <User className="w-4 h-4" />}
                    {primaryRole === "recruiter" && <Building2 className="w-4 h-4" />}
                    {primaryRole === "school" && <GraduationCap className="w-4 h-4" />}
                    {profile?.first_name || "Mon espace"}
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={handleSignOut} className="gap-2">
                  <LogOut className="w-4 h-4" />
                  Déconnexion
                </Button>
              </>
            ) : (
              <>
                <Link to="/espace-ecole">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <GraduationCap className="w-4 h-4" />
                    Espace École
                  </Button>
                </Link>
                <Link to="/espace-recruteur">
                  <Button variant="outline" size="sm" className="gap-2">
                    <Building2 className="w-4 h-4" />
                    Espace Recruteur
                  </Button>
                </Link>
                <Link to="/auth">
                  <Button variant="ghost" size="sm">
                    Se connecter
                  </Button>
                </Link>
                {/* Redirige vers la page de chargement */}
                <Link to="/student/portecv">
                  <Button variant="default" size="sm">
                    Créer mon PorteCV
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="lg:hidden p-2 rounded-md hover:bg-muted transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden py-4 border-t border-border animate-fade-in">
            <nav className="flex flex-col gap-1 mb-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="px-4 py-3 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-muted rounded-md transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="flex flex-col gap-2 px-4">
              {user ? (
                <>
                  <Link to={primaryRole === "recruiter" ? "/recruiter/dashboard" : primaryRole === "school" ? "/school/dashboard" : "/student/dashboard"} onClick={() => setIsMenuOpen(false)}>
                    <Button variant="outline" className="w-full justify-center gap-2">
                      Mon tableau de bord
                    </Button>
                  </Link>
                  <Button variant="ghost" className="w-full justify-center gap-2" onClick={handleSignOut}>
                    <LogOut className="w-4 h-4" />
                    Déconnexion
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/auth" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="ghost" className="w-full justify-center">
                      Se connecter
                    </Button>
                  </Link>
                  {/* Redirige vers la page de chargement */}
                  <Link to="/student/portecv" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="default" className="w-full justify-center">
                      Créer mon PorteCV
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;