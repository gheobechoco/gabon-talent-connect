/**
 * Référencement côté client : titre, description, URL canonique, balises Open Graph et données
 * structurées (JSON-LD). Google exécute le JavaScript et lit ces balises ; pour les aperçus sur
 * WhatsApp / Facebook / LinkedIn (qui n'exécutent pas le JavaScript), voir la fonction serveur og-portecv.
 */
import { useEffect } from "react";

export const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, "") || "https://portecv.ga";
const DEFAULT_DESCRIPTION =
  "Créez votre PorteCV certifié et connectez-vous aux meilleures opportunités d'emploi au Gabon.";

const setMeta = (attr: "name" | "property", key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
};

const setCanonical = (href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
};

export interface SeoOptions {
  title?: string;
  description?: string;
  /** Chemin de la page (par défaut : l'URL courante) */
  path?: string;
  /** Données structurées schema.org, ajoutées dans un <script type="application/ld+json"> */
  jsonLd?: object | object[];
  /** Pages privées (tableaux de bord…) : ne pas indexer */
  noindex?: boolean;
}

export function useSeo({ title, description, path, jsonLd, noindex }: SeoOptions) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : "";

  useEffect(() => {
    const fullTitle = title ? `${title} · PorteCV` : "PorteCV - Le CV académique certifié pour les talents gabonais";
    const desc = (description || DEFAULT_DESCRIPTION).replace(/\s+/g, " ").trim().slice(0, 300);
    const url = `${SITE_URL}${path ?? window.location.pathname}`;

    document.title = fullTitle;
    setMeta("name", "description", desc);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", desc);
    setMeta("property", "og:url", url);
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", desc);
    setMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");
    setCanonical(url);

    let script: HTMLScriptElement | null = null;
    if (ld) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.dataset.seo = "page";
      script.text = ld;
      document.head.appendChild(script);
    }
    return () => {
      // Les pages sans useSeo ne doivent pas hériter de l'URL canonique ou du noindex de la précédente
      script?.remove();
      document.head.querySelector('link[rel="canonical"]')?.remove();
      setMeta("name", "description", DEFAULT_DESCRIPTION);
      setMeta("name", "robots", "index, follow");
    };
  }, [title, description, path, ld, noindex]);
}
