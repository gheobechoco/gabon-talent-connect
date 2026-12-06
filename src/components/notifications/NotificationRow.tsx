import { formatDistanceToNow } from "date-fns";
import { enGB, fr } from "date-fns/locale";
import {
  BadgeCheck, Bell, Briefcase, CircleX, ClipboardList, Eye, FileSignature, Inbox, MessageSquare, Wallet, type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import type { AppNotification } from "@/hooks/useNotifications";

/** Icône qui correspond au type de notification (pas d'emoji) */
const ICONS: Record<string, { icon: LucideIcon; tone: string }> = {
  certification_approved: { icon: BadgeCheck, tone: "text-emerald-600 dark:text-emerald-400" },
  certification_rejected: { icon: CircleX, tone: "text-destructive" },
  certification_request: { icon: ClipboardList, tone: "text-primary" },
  application_status: { icon: Briefcase, tone: "text-primary" },
  application_update: { icon: Briefcase, tone: "text-primary" },
  application_received: { icon: Inbox, tone: "text-primary" },
  recruiter_view: { icon: Eye, tone: "text-primary" },
  testimony_received: { icon: MessageSquare, tone: "text-primary" },
  payment_proof: { icon: Wallet, tone: "text-primary" },
  payment_approved: { icon: BadgeCheck, tone: "text-emerald-600 dark:text-emerald-400" },
  payment_rejected: { icon: CircleX, tone: "text-destructive" },
  agreement_to_sign: { icon: FileSignature, tone: "text-primary" },
  agreement_signed: { icon: BadgeCheck, tone: "text-emerald-600 dark:text-emerald-400" },
};

export const NotificationIcon = ({ type, className }: { type: string; className?: string }) => {
  const { icon: Icon, tone } = ICONS[type] ?? { icon: Bell, tone: "text-muted-foreground" };
  return (
    <span className={cn("flex h-8 w-8 flex-none items-center justify-center rounded-md bg-muted", className)} aria-hidden>
      <Icon className={cn("h-4 w-4", tone)} />
    </span>
  );
};

export const useTimeAgo = () => {
  const { language } = useLanguage();
  return (date: string | null) =>
    date ? formatDistanceToNow(new Date(date), { addSuffix: true, locale: language === "en" ? enGB : fr }) : "";
};

/** Contenu d'une ligne : icône, texte, date relative et pastille « non lue » */
export const NotificationRowContent = ({ n, compact = false }: { n: AppNotification; compact?: boolean }) => {
  const timeAgo = useTimeAgo();
  const unread = !n.read;
  return (
    <div className="flex w-full items-start gap-3">
      <NotificationIcon type={n.type} />
      <div className="min-w-0 flex-1">
        <p className={cn("text-sm leading-snug", unread ? "font-semibold text-foreground" : "text-foreground/90", compact && "line-clamp-2")}>
          {n.content}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">{timeAgo(n.created_at)}</p>
      </div>
      {unread && <span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-primary" aria-label="Non lue" />}
    </div>
  );
};
