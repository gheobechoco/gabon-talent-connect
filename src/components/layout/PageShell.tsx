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
}) => {
  useSeo({ title: docTitle ?? textOf(title), description: description ?? textOf(subtitle), noindex, jsonLd });

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">
        <section className={cn("border-b bg-gradient-to-b from-primary/5 to-transparent pb-10 pt-12 lg:pb-14 lg:pt-16", heroClassName)}>
          <div className={cn("container mx-auto px-4", narrow && "max-w-4xl")}>
            {eyebrow && <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>}
            <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">{title}</h1>
            {subtitle && <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{subtitle}</p>}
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
