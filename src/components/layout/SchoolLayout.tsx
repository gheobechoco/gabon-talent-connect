import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useSchool } from "@/contexts/SchoolContext";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { NavLink } from "@/components/NavLink";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import {
  LayoutDashboard,
  Users,
  BadgeCheck,
  BarChart3,
  Settings,
  GraduationCap,
  LogOut,
  ArrowLeft,
  FileBarChart,
  FileSignature,
} from "lucide-react";
import { Button } from "@/components/ui/button";

function SchoolSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { schoolName, schoolLogo } = useSchool();
  const tx = useTx();

  const menuItems = [
    { title: tx("Tableau de bord", "Dashboard"), url: "/espace-ecole", icon: LayoutDashboard },
    { title: tx("Étudiants", "Students"), url: "/espace-ecole/etudiants", icon: Users },
    { title: tx("Validations", "Approvals"), url: "/espace-ecole/certifications", icon: BadgeCheck },
    { title: tx("Chiffres", "Statistics"), url: "/espace-ecole/statistiques", icon: BarChart3 },
    { title: tx("Rapport d'insertion", "Placement report"), url: "/espace-ecole/insertion", icon: FileBarChart },
    { title: tx("Conventions", "Agreements"), url: "/conventions", icon: FileSignature },
    { title: tx("Paramètres", "Settings"), url: "/espace-ecole/parametres", icon: Settings },
  ];

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarContent className="bg-card">
        {/* École */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden">
              {schoolLogo ? (
                <img src={schoolLogo} alt="" className="w-full h-full object-cover" />
              ) : (
                <GraduationCap className="w-5 h-5 text-muted-foreground" aria-hidden />
              )}
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{schoolName || tx("Mon école", "My school")}</p>
                <p className="text-xs text-muted-foreground">{tx("Espace école", "School space")}</p>
              </div>
            )}
          </div>
        </div>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild tooltip={collapsed ? item.title : undefined}>
                    <NavLink
                      to={item.url}
                      end={item.url === "/espace-ecole"}
                      className="hover:bg-muted"
                      activeClassName="bg-primary/10 text-primary font-medium"
                    >
                      <item.icon className="h-4 w-4" aria-hidden />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

interface SchoolLayoutProps {
  children: ReactNode;
}

/**
 * Mise en page de l'espace école.
 * - Bureau (≥ 1024 px) : barre latérale repliable.
 * - Mobile et tablette (< 1024 px) : la barre latérale est masquée, la navigation passe
 *   par la barre d'onglets du bas (MobileTabBar), comme sur le reste des espaces connectés.
 *   Paramètres, absent des onglets, est accessible par l'icône de l'en-tête.
 */
const SchoolLayout = ({ children }: SchoolLayoutProps) => {
  const { profile, signOut } = useAuth();
  const tx = useTx();

  const handleSignOut = async () => {
    await signOut();
    window.location.href = "/";
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <div className="hidden lg:block">
          <SchoolSidebar />
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          {/* En-tête collant (seule surface translucide autorisée) */}
          <header className="h-14 flex items-center justify-between gap-2 border-b border-border px-4 bg-background/90 backdrop-blur-md sticky top-0 z-30 pt-[env(safe-area-inset-top)] box-content">
            <div className="flex items-center gap-1">
              <SidebarTrigger className="hidden lg:inline-flex mr-1" aria-label={tx("Afficher ou masquer le menu", "Toggle menu")} />
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 min-h-11 px-2 -ml-2 rounded-md text-muted-foreground hover:text-foreground transition-colors"
                aria-label={tx("Retour au site", "Back to site")}
              >
                <ArrowLeft className="w-4 h-4" aria-hidden />
                <span className="text-sm hidden sm:inline">{tx("Retour au site", "Back to site")}</span>
              </Link>
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
              <ThemeToggle />
              <LanguageToggle />
              <NotificationBell />
              <Button asChild variant="ghost" size="icon" className="lg:hidden text-muted-foreground hover:text-foreground">
                <Link to="/espace-ecole/parametres" aria-label={tx("Paramètres de l'école", "School settings")}>
                  <Settings className="w-4 h-4" aria-hidden />
                </Link>
              </Button>
              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-border">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center" aria-hidden>
                  <span className="text-xs font-semibold text-foreground">
                    {profile?.first_name?.[0]}{profile?.last_name?.[0]}
                  </span>
                </div>
                <span className="text-sm font-medium text-foreground">{profile?.first_name}</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSignOut}
                className="text-muted-foreground hover:text-foreground"
                aria-label={tx("Se déconnecter", "Sign out")}
              >
                <LogOut className="w-4 h-4" aria-hidden />
              </Button>
            </div>
          </header>

          <main className="flex-1 p-4 md:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
      {/* Navigation mobile partagée avec les autres espaces (réserve aussi --tabbar-h) */}
      <MobileTabBar />
    </SidebarProvider>
  );
};

export default SchoolLayout;
