import { useState, useEffect } from "react";
import { LogoMark, Wordmark } from "@/components/brand/LogoMark";
import { Button } from "@/components/ui/button";
import { Building2, ChevronDown, ClipboardList, FileSignature, GraduationCap, LayoutDashboard, LifeBuoy, ListChecks, LogOut, Menu, Receipt, SettingsIcon, ShoppingCart, User, Users, X } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage, useTx } from "@/contexts/LanguageContext";
import { useCart } from "@/hooks/useCart";
import { Badge } from "@/components/ui/badge";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, profile, primaryRole, signOut } = useAuth();
  const { t } = useLanguage();
  const tx = useTx();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const getNavLinks = () => {
    const base = [{ label: t("nav.home"), href: "/" }];

    if (!user) {
      return [
        ...base,
        { label: t("nav.jobs"), href: "/jobs" },
        { label: t("nav.cvtheque"), href: "/cvtheque" },
        { label: t("nav.schools"), href: "/ecoles-partenaires" },
        { label: tx("Tarifs", "Pricing"), href: "/tarifs" },
      ];
    }

    if (primaryRole === "student") {
      return [
        ...base,
        { label: t("nav.jobs"), href: "/jobs" },
        { label: t("nav.myportecv"), href: "/student/portecv" },
        { label: t("nav.applications"), href: "/dashboard/applications" },
        { label: tx("Conventions", "Agreements"), href: "/conventions" },
      ];
    }

    if (primaryRole === "recruiter") {
      return [
        ...base,
        { label: t("nav.cvtheque"), href: "/cvtheque" },
        { label: t("nav.top25"), href: "/recruiter/top25" },
        { label: tx("Candidatures", "Applications"), href: "/recruiter/applications" },
        { label: t("nav.postjob"), href: "/recruiter/post-job" },
      ];
    }

    if (primaryRole === "school") {
      return [
        ...base,
        { label: t("nav.students"), href: "/espace-ecole/etudiants" },
        { label: t("nav.certifications"), href: "/espace-ecole/certifications" },
        { label: t("nav.statistics"), href: "/espace-ecole/statistiques" },
        { label: tx("Conventions", "Agreements"), href: "/conventions" },
      ];
    }

    return base;
  };

  const navLinks = getNavLinks();

  const dashboardHref = primaryRole === "recruiter" ? "/recruiter/dashboard" : primaryRole === "school" ? "/espace-ecole" : "/student/dashboard";
  const accountLinks = [
    { label: t("dashboard.mydashboard"), href: dashboardHref, icon: LayoutDashboard },
    { label: tx("Bien démarrer", "Get started"), href: "/bienvenue", icon: ListChecks },
    { label: tx("Paramètres", "Settings"), href: "/settings", icon: SettingsIcon },
    ...(primaryRole && primaryRole !== "student"
      ? [
          ...(primaryRole === "recruiter" ? [
            { label: tx("Mon entreprise", "My company"), href: "/recruiter/entreprise", icon: Building2 },
            { label: tx("Conventions", "Agreements"), href: "/conventions", icon: FileSignature },
            { label: tx("Registre stagiaires", "Intern register"), href: "/recruiter/registre", icon: ClipboardList },
          ] : []),
          { label: tx("Équipe", "Team"), href: "/equipe", icon: Users },
          { label: tx("Facturation", "Billing"), href: "/facturation", icon: Receipt },
        ]
      : []),
    { label: tx("Centre d'aide", "Help centre"), href: "/aide", icon: LifeBuoy },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <>
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-background/95 backdrop-blur-md border-border"
          : "bg-background/80 backdrop-blur-sm border-border/50"
      } border-b`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-14 lg:h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2" aria-label="PorteCV, accueil">
            <LogoMark className="h-9" />
            <Wordmark className="text-foreground" />
          </Link>

          {/* Navigation desktop */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                aria-current={isCurrent(link.href) ? "page" : undefined}
                className={`px-3 py-2 text-sm font-medium transition-colors rounded-md hover:bg-muted ${isCurrent(link.href) ? "text-foreground bg-muted" : "text-muted-foreground hover:text-foreground"}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions desktop */}
          <div className="hidden lg:flex items-center gap-2">
            <ThemeToggle />
            <LanguageToggle />
            {user ? (
              <>
                {primaryRole === "recruiter" && (
                  <Link to="/checkout" className="relative">
                    <Button variant="ghost" size="icon" className="relative">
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
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2">
                      {primaryRole === "student" && <User className="w-4 h-4" />}
                      {primaryRole === "recruiter" && <Building2 className="w-4 h-4" />}
                      {primaryRole === "school" && <GraduationCap className="w-4 h-4" />}
                      {profile?.first_name || t("auth.myspace")}
                      <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="truncate font-normal text-muted-foreground">{user.email}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {accountLinks.map((l) => (
                      <DropdownMenuItem key={l.href} asChild>
                        <Link to={l.href} className="cursor-pointer"><l.icon className="mr-2 h-4 w-4" />{l.label}</Link>
                      </DropdownMenuItem>
                    ))}
                    <InstallAppButton variant="dropdown" />
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer"><LogOut className="mr-2 h-4 w-4" />{t("header.signout")}</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link to="/espace-ecole">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <GraduationCap className="w-4 h-4" />
                    {t("header.school_space")}
                  </Button>
                </Link>
                <Link to="/auth">
                  <Button variant="ghost" size="sm">
                    {t("header.signin")}
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile : cloche des notifications + bouton menu */}
          <div className="flex items-center gap-1 lg:hidden">
          {user && <NotificationBell className="h-11 w-11" />}
          <button
            type="button"
            className="lg:hidden -mr-2 flex h-11 w-11 items-center justify-center rounded-md hover:bg-muted transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? tx("Fermer le menu", "Close menu") : tx("Ouvrir le menu", "Open menu")}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          </div>
        </div>

        {/* Navigation mobile */}
        {isMenuOpen && (
          <div className="lg:hidden py-4 border-t border-border animate-fade-in max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain">
            <nav className="flex flex-col gap-1 mb-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  aria-current={isCurrent(link.href) ? "page" : undefined}
                  className={`px-4 py-3 text-sm font-medium hover:bg-muted rounded-md transition-colors ${isCurrent(link.href) ? "text-foreground bg-muted" : "text-muted-foreground hover:text-foreground"}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2 px-4 mb-4">
              <ThemeToggle />
              <LanguageToggle />
            </div>
            <div className="flex flex-col gap-2 px-4">
              {user ? (
                <>
                  {accountLinks.map((l) => (
                    <Link key={l.href} to={l.href} onClick={() => setIsMenuOpen(false)}>
                      <Button variant={l.href === dashboardHref ? "outline" : "ghost"} className="w-full justify-start gap-2">
                        <l.icon className="w-4 h-4" />{l.label}
                      </Button>
                    </Link>
                  ))}
                  <InstallAppButton variant="mobile" onDone={() => setIsMenuOpen(false)} />
                  <Button variant="ghost" className="w-full justify-center gap-2" onClick={handleSignOut}>
                    <LogOut className="w-4 h-4" />
                    {t("header.signout")}
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/auth?mode=signup" onClick={() => setIsMenuOpen(false)}>
                    <Button className="w-full justify-center">{tx("Créer mon PorteCV gratuit", "Create my free PorteCV")}</Button>
                  </Link>
                  <Link to="/auth" onClick={() => setIsMenuOpen(false)}>
                    <Button variant="outline" className="w-full justify-center">
                      {t("header.signin")}
                    </Button>
                  </Link>
                  <InstallAppButton variant="mobile" onDone={() => setIsMenuOpen(false)} />
                  <div className="mt-2 flex justify-center gap-4 text-xs text-muted-foreground">
                    <Link to="/fonctionnalites" onClick={() => setIsMenuOpen(false)} className="hover:text-primary">{tx("Fonctionnalités", "Features")}</Link>
                    <Link to="/aide" onClick={() => setIsMenuOpen(false)} className="hover:text-primary">{tx("Centre d'aide", "Help centre")}</Link>
                    <Link to="/contact" onClick={() => setIsMenuOpen(false)} className="hover:text-primary">Contact</Link>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
    <MobileTabBar />
    </>
  );
};

export default Header;