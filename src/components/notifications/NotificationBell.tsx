import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import { useNotifications, type AppNotification } from "@/hooks/useNotifications";
import { NotificationRowContent } from "@/components/notifications/NotificationRow";

/** Cloche de l'en-tête : 8 dernières notifications, lien vers la page complète */
export const NotificationBell = ({ className }: { className?: string }) => {
  const { user } = useAuth();
  const tx = useTx();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { items, unread, markRead, markAllRead } = useNotifications(8);

  if (!user) return null;

  const openNotification = (n: AppNotification) => {
    if (!n.read) markRead(n.id);
    setOpen(false);
    if (n.link) navigate(n.link);
  };

  const label = unread > 0
    ? tx(`Notifications, ${unread} non lue${unread > 1 ? "s" : ""}`, `Notifications, ${unread} unread`)
    : tx("Notifications", "Notifications");

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className={`relative ${className ?? ""}`} aria-label={label}>
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold tabular-nums leading-none text-destructive-foreground">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(22rem,calc(100vw-1rem))] p-0">
        <div className="flex items-center justify-between px-3 py-2">
          <p className="text-sm font-semibold">{tx("Notifications", "Notifications")}</p>
          {unread > 0 && (
            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => markAllRead()}>
              {tx("Tout marquer lu", "Mark all read")}
            </Button>
          )}
        </div>
        <DropdownMenuSeparator className="my-0" />
        <div className="max-h-[360px] overflow-y-auto">
          {items.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <Bell className="mx-auto mb-2 h-6 w-6 text-muted-foreground" aria-hidden />
              <p className="text-sm text-muted-foreground">{tx("Aucune notification pour l'instant", "No notifications yet")}</p>
            </div>
          ) : (
            items.map((n) => (
              <DropdownMenuItem key={n.id} onSelect={() => openNotification(n)} className="cursor-pointer rounded-none px-3 py-3 focus:bg-muted">
                <NotificationRowContent n={n} compact />
              </DropdownMenuItem>
            ))
          )}
        </div>
        <DropdownMenuSeparator className="my-0" />
        <Link to="/notifications" onClick={() => setOpen(false)} className="block px-3 py-2.5 text-center text-sm font-medium text-primary hover:bg-muted">
          {tx("Voir toutes les notifications", "See all notifications")}
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NotificationBell;
