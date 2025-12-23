import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Menu, X, User, Building2, GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navLinks = [
    { label: "Accueil", href: "/" },
    { label: "Trouver un talent", href: "/talents" },
    { label: "Offres d'emploi", href: "/emplois" },
    { label: "Écoles partenaires", href: "/ecoles" },
    { label: "À propos", href: "/about" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border">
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
          <div className="hidden lg:flex items-center gap-3">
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
            <Button variant="ghost" size="sm">
              Se connecter
            </Button>
            <Link to="/creer-portecv">
              <Button variant="default" size="sm">
                Créer mon PorteCV
              </Button>
            </Link>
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
              <Link to="/espace-ecole" onClick={() => setIsMenuOpen(false)}>
                <Button variant="ghost" className="w-full justify-center gap-2">
                  <GraduationCap className="w-4 h-4" />
                  Espace École
                </Button>
              </Link>
              <Link to="/espace-recruteur" onClick={() => setIsMenuOpen(false)}>
                <Button variant="outline" className="w-full justify-center gap-2">
                  <Building2 className="w-4 h-4" />
                  Espace Recruteur
                </Button>
              </Link>
              <Button variant="ghost" className="w-full justify-center">
                Se connecter
              </Button>
              <Link to="/creer-portecv" onClick={() => setIsMenuOpen(false)}>
                <Button variant="default" className="w-full justify-center">
                  Créer mon PorteCV
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
