import { ReactNode } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { cn } from "@/lib/utils";
import { useSeo } from "@/lib/seo";

const textOf = (n: ReactNode): string | undefined => (typeof n === "string" ? n : undefined);

/** Gabarit commun des pages du site vitrine et de l'application (en-tête de page + contenu). */
const PageShell = ({
  eyebrow,
  title,
  subtitle,
  actions,
  children,
  docTitle,
  narrow = false,
  heroClassName,
  description,
  noindex,
  jsonLd,
  app = false,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  docTitle?: string;
  narrow?: boolean;
  heroClassName?: string;
  /** Description pour les moteurs de recherche (par défaut : le sous-titre s'il est textuel) */
  description?: string;
  noindex?: boolean;
  jsonLd?: object | object[];
  /** Écran d'un espace connecté : titre en font-sans (Playfair réservé aux pages publiques) */
  app?: boolean;
}) => {
  useSeo({ title: docTitle ?? textOf(title), description: description ?? textOf(subtitle), noindex, jsonLd });

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">
        <section className={cn("border-b", app ? "pb-6 pt-8 lg:pb-8 lg:pt-10" : "pb-10 pt-12 lg:pb-14 lg:pt-16", heroClassName)}>
          <div className={cn("container mx-auto px-4", narrow && "max-w-4xl")}>
            {eyebrow && <p className="mb-3 text-sm font-medium text-primary">{eyebrow}</p>}
            <h1 className={app ? "text-2xl font-semibold leading-tight sm:text-3xl" : "font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl"}>{title}</h1>
            {subtitle && <p className={cn("max-w-2xl text-muted-foreground", app ? "mt-2 text-base" : "mt-4 text-lg")}>{subtitle}</p>}
            {actions && <div className="mt-6 flex flex-wrap gap-3">{actions}</div>}
          </div>
        </section>
        <div className={cn("container mx-auto px-4 py-10 lg:py-14", narrow && "max-w-4xl")}>{children}</div>
      </main>
      <Footer />
    </div>
  );
};

export default PageShell;
