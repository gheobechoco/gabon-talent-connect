import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BadgeCheck, BarChart3, Briefcase, FileText, Inbox, LayoutDashboard, ListOrdered, Search, User, Users,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

type Tab = { href: string; label: string; icon: LucideIcon; exact?: boolean };

/**
 * Barre d'onglets du bas, sur mobile, pour les espaces connectés (HIG Apple : la navigation
 * principale d'une app mobile est une barre d'onglets ; les onglets naviguent, ils n'agissent pas).
 * Cinq onglets au plus, libellés d'un mot, onglet actif signalé par la couleur et `aria-current`.
 */
export const MobileTabBar = () => {
  const { user, primaryRole } = useAuth();
  const { pathname } = useLocation();
  const tx = useTx();

  const tabs: Tab[] | null = !user
    ? null
    : primaryRole === "recruiter"
      ? [
          { href: "/recruiter/dashboard", label: tx("Accueil", "Home"), icon: LayoutDashboard, exact: true },
          { href: "/cvtheque", label: tx("CVthèque", "Profiles"), icon: Search },
          { href: "/recruiter/top25", label: "Top 25", icon: ListOrdered },
          { href: "/recruiter/applications", label: tx("Candidats", "Applicants"), icon: Inbox },
          { href: "/settings", label: tx("Compte", "Account"), icon: User },
        ]
      : primaryRole === "school"
        ? [
            { href: "/espace-ecole", label: tx("Accueil", "Home"), icon: LayoutDashboard, exact: true },
            { href: "/espace-ecole/etudiants", label: tx("Étudiants", "Students"), icon: Users },
            { href: "/espace-ecole/certifications", label: tx("Validations", "Approvals"), icon: BadgeCheck },
            { href: "/espace-ecole/statistiques", label: tx("Chiffres", "Stats"), icon: BarChart3 },
            { href: "/settings", label: tx("Compte", "Account"), icon: User },
          ]
        : [
            { href: "/student/dashboard", label: tx("Accueil", "Home"), icon: LayoutDashboard, exact: true },
            { href: "/jobs", label: tx("Offres", "Jobs"), icon: Briefcase },
            { href: "/student/portecv", label: "PorteCV", icon: FileText },
            { href: "/dashboard/applications", label: tx("Suivi", "Applied"), icon: Inbox },
            { href: "/settings", label: tx("Compte", "Account"), icon: User },
          ];

  // Réserve la hauteur de la barre en bas de page (voir `body.has-tabbar` dans index.css)
  const hasTabs = tabs !== null;
  useEffect(() => {
    if (!hasTabs) return;
    document.body.classList.add("has-tabbar");
    return () => document.body.classList.remove("has-tabbar");
  }, [hasTabs]);

  if (!tabs) return null;

  const isActive = (t: Tab) => (t.exact ? pathname === t.href : pathname === t.href || pathname.startsWith(`${t.href}/`));

  return (
    <nav
      aria-label={tx("Navigation de l'espace", "Workspace navigation")}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {tabs.map((t) => {
          const active = isActive(t);
          return (
            <li key={t.href}>
              <Link
                to={t.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium leading-none transition-colors",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <t.icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} aria-hidden />
                <span className="max-w-full truncate px-1">{t.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default MobileTabBar;
