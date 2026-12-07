/**
 * Squelettes de page : affichés pendant le chargement, à la place d'un écran blanc ou d'une roue.
 * La forme imite la page attendue (titre, liste, fiche, formulaire) pour que l'arrivée du contenu
 * ne fasse pas sauter la mise en page.
 *
 * - `withHeader` : barre d'en-tête factice, pour les moments où le vrai Header n'est pas encore monté
 *   (téléchargement d'une page, vérification de la session). Inutile quand la page affiche déjà <Header />.
 * - Le squelette n'apparaît qu'après un court délai (`delayMs`) : un chargement rapide ne clignote pas.
 */
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTx } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

type Variant = "page" | "list" | "detail" | "form";

interface Props {
  variant?: Variant;
  withHeader?: boolean;
  delayMs?: number;
  className?: string;
}

const HeaderBar = () => (
  <div className="sticky top-0 z-40 h-16 border-b bg-background/95">
    <div className="container mx-auto flex h-full items-center justify-between px-4">
      <Skeleton className="h-7 w-28" />
      <div className="hidden gap-6 md:flex">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-4 w-20" />)}
      </div>
      <Skeleton className="h-8 w-8 rounded-full" />
    </div>
  </div>
);

const ListBody = () => (
  <div className="space-y-3">
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} className="flex items-center gap-4 rounded-lg border p-4">
        <Skeleton className="h-12 w-12 shrink-0 rounded-lg" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-3 w-1/3" />
        </div>
        <Skeleton className="hidden h-8 w-24 sm:block" />
      </div>
    ))}
  </div>
);

const DetailBody = () => (
  <div className="grid gap-6 lg:grid-cols-3">
    <div className="space-y-4 lg:col-span-2">
      <Skeleton className="h-48 w-full rounded-xl" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-4/5" />
    </div>
    <div className="space-y-3 rounded-xl border p-5">
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="mt-2 h-9 w-full" />
    </div>
  </div>
);

const FormBody = () => (
  <div className="max-w-2xl space-y-5 rounded-xl border p-6">
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className="space-y-2">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-9 w-full" />
      </div>
    ))}
    <Skeleton className="h-9 w-32" />
  </div>
);

const PageBody = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
    </div>
    <Skeleton className="h-64 w-full rounded-xl" />
  </div>
);

const BODIES: Record<Variant, () => JSX.Element> = { page: PageBody, list: ListBody, detail: DetailBody, form: FormBody };

const PageSkeleton = ({ variant = "page", withHeader = false, delayMs = 150, className }: Props) => {
  const tx = useTx();
  const [visible, setVisible] = useState(delayMs === 0);
  useEffect(() => {
    if (delayMs === 0) return;
    const t = window.setTimeout(() => setVisible(true), delayMs);
    return () => window.clearTimeout(t);
  }, [delayMs]);

  const Body = BODIES[variant];
  return (
    <div className={cn("min-h-screen bg-background", className)} role="status" aria-busy="true" aria-label={tx("Chargement", "Loading")}>
      {visible && (
        <>
          {withHeader && <HeaderBar />}
          <div className="container mx-auto px-4 py-8">
            <div className="mb-6 space-y-2">
              <Skeleton className="h-7 w-64 max-w-full" />
              <Skeleton className="h-4 w-96 max-w-full" />
            </div>
            <Body />
          </div>
        </>
      )}
    </div>
  );
};

export default PageSkeleton;
