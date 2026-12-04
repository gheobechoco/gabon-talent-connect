import { Link, useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTx } from "@/contexts/LanguageContext";
import { useNotifications, type AppNotification } from "@/hooks/useNotifications";
import { NotificationRowContent } from "@/components/notifications/NotificationRow";

/** Carte « Dernières notifications » des tableaux de bord */
export const RecentNotifications = ({
  emptyText, emptyAction, className,
}: {
  emptyText: string;
  emptyAction?: { label: string; to: string };
  className?: string;
}) => {
  const tx = useTx();
  const navigate = useNavigate();
  const { items, unread, loading, markRead } = useNotifications(5);

  const open = (n: AppNotification) => {
    if (!n.read) markRead(n.id);
    if (n.link) navigate(n.link);
  };

  return (
    <Card className={`border bg-card ${className ?? ""}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="h-4 w-4 text-muted-foreground" aria-hidden />
            {tx("Dernières notifications", "Latest notifications")}
            {unread > 0 && (
              <span className="rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-semibold tabular-nums leading-none text-primary-foreground">
                {unread}
              </span>
            )}
          </CardTitle>
          <Button variant="ghost" size="sm" asChild><Link to="/notifications">{tx("Tout voir", "See all")}</Link></Button>
        </div>
      </CardHeader>
      <CardContent className="px-2 pb-2">
        {loading ? (
          <div className="space-y-3 p-3">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-sm text-muted-foreground">{emptyText}</p>
            {emptyAction && <Button size="sm" variant="outline" className="mt-3" asChild><Link to={emptyAction.to}>{emptyAction.label}</Link></Button>}
          </div>
        ) : (
          <ul>
            {items.map((n) => (
              <li key={n.id}>
                <button type="button" onClick={() => open(n)} className="w-full rounded-md px-3 py-2.5 text-left hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none">
                  <NotificationRowContent n={n} compact />
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentNotifications;
