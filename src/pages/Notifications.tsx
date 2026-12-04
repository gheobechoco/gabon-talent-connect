import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, CheckCheck, Settings as SettingsIcon, Trash2 } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import { useNotifications, type AppNotification } from "@/hooks/useNotifications";
import { NotificationRowContent } from "@/components/notifications/NotificationRow";
import { cn } from "@/lib/utils";

type Filter = "all" | "unread";

/** Toutes les notifications du compte, pour les trois espaces */
const Notifications = () => {
  const tx = useTx();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { primaryRole } = useAuth();
  const { items, unread, loading, error, markRead, markAllRead, remove } = useNotifications(100);
  const [filter, setFilter] = useState<Filter>("all");

  const shown = filter === "unread" ? items.filter((n) => !n.read) : items;

  const open = (n: AppNotification) => {
    if (!n.read) markRead(n.id);
    if (n.link) navigate(n.link);
  };

  const onRemove = async (id: string) => {
    const ok = await remove(id);
    if (!ok) toast({ title: tx("Suppression impossible", "Could not delete"), variant: "destructive" });
  };

  const onMarkAll = async () => {
    const ok = await markAllRead();
    if (!ok) toast({ title: tx("Action impossible", "Action failed"), description: tx("Réessayez dans un instant.", "Please try again shortly."), variant: "destructive" });
  };

  const hint =
    primaryRole === "recruiter"
      ? tx("Candidatures reçues et rendez-vous.", "Applications received and meetings.")
      : primaryRole === "school"
        ? tx("Demandes de certification de vos étudiants.", "Certification requests from your students.")
        : tx("Consultations de votre PorteCV, certifications et suivi de vos candidatures.", "PorteCV views, certifications and application updates.");

  return (
    <PageShell app narrow title={tx("Notifications", "Notifications")} subtitle={hint} noindex>
      <div className="mx-auto max-w-3xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-md border bg-muted/40 p-0.5" role="group" aria-label={tx("Filtrer", "Filter")}>
            {([["all", tx("Toutes", "All")], ["unread", tx("Non lues", "Unread")]] as [Filter, string][]).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className={cn(
                  "h-8 rounded px-3 text-sm font-medium transition-colors",
                  filter === key ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
                {key === "unread" && unread > 0 && <span className="ml-1.5 tabular-nums text-muted-foreground">· {unread}</span>}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/settings"><SettingsIcon className="mr-1.5 h-4 w-4" />{tx("Préférences", "Preferences")}</Link>
            </Button>
            <Button variant="outline" size="sm" onClick={onMarkAll} disabled={unread === 0}>
              <CheckCheck className="mr-1.5 h-4 w-4" />{tx("Tout marquer lu", "Mark all read")}
            </Button>
          </div>
        </div>

        {loading ? (
          <ul className="divide-y rounded-lg border bg-card" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="flex gap-3 p-4"><Skeleton className="h-8 w-8 rounded-md" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-24" /></div></li>
            ))}
          </ul>
        ) : error ? (
          <div className="rounded-lg border bg-card p-8 text-center">
            <p className="font-medium">{tx("Les notifications n'ont pas pu être chargées", "Notifications could not be loaded")}</p>
            <p className="mt-1 text-sm text-muted-foreground">{tx("Vérifiez votre connexion puis rechargez la page.", "Check your connection, then reload the page.")}</p>
          </div>
        ) : shown.length === 0 ? (
          <div className="rounded-lg border bg-card p-8 text-center">
            <Bell className="mx-auto h-6 w-6 text-muted-foreground" aria-hidden />
            <p className="mt-3 font-medium">
              {filter === "unread" ? tx("Tout est lu", "You're all caught up") : tx("Aucune notification pour l'instant", "No notifications yet")}
            </p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
              {primaryRole === "student"
                ? tx("Publiez votre PorteCV pour être vu des recruteurs : vous serez prévenu ici à chaque consultation.", "Publish your PorteCV to be seen by recruiters: you'll be told here each time it's viewed.")
                : tx("Vous serez prévenu ici dès qu'il se passe quelque chose sur votre compte.", "You'll be told here as soon as something happens on your account.")}
            </p>
            {primaryRole === "student" && (
              <Button size="sm" className="mt-4" asChild><Link to="/student/portecv">{tx("Mon PorteCV", "My PorteCV")}</Link></Button>
            )}
          </div>
        ) : (
          <ul className="divide-y rounded-lg border bg-card">
            {shown.map((n) => (
              <li key={n.id} className={cn("group flex items-start gap-2 pr-2", !n.read && "bg-primary/[0.03]")}>
                <button type="button" onClick={() => open(n)} className="min-h-14 flex-1 px-4 py-3 text-left hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none">
                  <NotificationRowContent n={n} />
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="mt-2 h-9 w-9 flex-none text-muted-foreground sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                  aria-label={tx("Supprimer la notification", "Delete notification")}
                  onClick={() => onRemove(n.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageShell>
  );
};

export default Notifications;
