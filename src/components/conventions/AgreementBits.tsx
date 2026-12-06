import { DatabaseZap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useTx } from "@/contexts/LanguageContext";
import { AGREEMENT_STATUS, type AgreementStatus } from "@/lib/agreements";
import { cn } from "@/lib/utils";

const STATUS_CLASS: Record<AgreementStatus, string> = {
  draft: "border-border text-muted-foreground",
  pending_signatures: "border-amber-600/40 text-amber-800 dark:text-amber-300",
  signed: "border-emerald-600/40 text-emerald-700 dark:text-emerald-400",
  cancelled: "border-destructive/40 text-destructive",
  completed: "border-border text-foreground",
};

export const AgreementStatusBadge = ({ status, className }: { status: AgreementStatus; className?: string }) => {
  const tx = useTx();
  const s = AGREEMENT_STATUS[status] ?? { fr: status, en: status };
  return <Badge variant="outline" className={cn("whitespace-nowrap text-xs font-medium", STATUS_CLASS[status], className)}>{tx(s.fr, s.en)}</Badge>;
};

/** Base pas encore migrée */
export const SchemaNotice = () => {
  const tx = useTx();
  return (
    <div className="rounded-lg border bg-card p-5 text-center">
      <DatabaseZap className="mx-auto h-5 w-5 text-muted-foreground" aria-hidden />
      <p className="mt-3 text-sm font-medium">{tx("Fonction disponible après la mise à jour de la base", "Available after the database update")}</p>
      <p className="mt-1 text-sm text-muted-foreground">{tx("L'équipe PorteCV doit encore appliquer la dernière migration.", "The PorteCV team still needs to apply the latest migration.")}</p>
    </div>
  );
};

/**
 * À l'impression, seul l'élément #print-area est imprimé (en-tête, menus et boutons de l'application sont masqués).
 */
export const PrintStyles = () => (
  <style>{`@media print {
  @page { margin: 16mm; }
  body * { visibility: hidden !important; }
  #print-area, #print-area * { visibility: visible !important; }
  #print-area { position: absolute; left: 0; top: 0; width: 100%; border: 0 !important; padding: 0 !important; background: #fff !important; color: #000 !important; }
  #print-area .print\\:hidden { display: none !important; }
}`}</style>
);
