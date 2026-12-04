/**
 * Bandeau d'information sur les cookies et le stockage local.
 * PorteCV n'utilise aujourd'hui que du stockage indispensable (session de connexion, panier,
 * préférences). Les mesures d'audience éventuelles ne doivent être chargées que si
 * hasAnalyticsConsent() renvoie true. Refuser est aussi simple qu'accepter.
 */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTx } from "@/contexts/LanguageContext";

const KEY = "portecv_cookie_consent";
type Consent = { analytics: boolean; date: string };

export const getCookieConsent = (): Consent | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
};

export const hasAnalyticsConsent = () => getCookieConsent()?.analytics === true;

/** Rouvre le bandeau (lien « Gérer les cookies » du pied de page) */
export const openCookieSettings = () => window.dispatchEvent(new Event("portecv:cookies"));

const CookieBanner = () => {
  const [open, setOpen] = useState(false);
  const tx = useTx();

  useEffect(() => {
    if (!getCookieConsent()) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener("portecv:cookies", reopen);
    return () => window.removeEventListener("portecv:cookies", reopen);
  }, []);

  const save = (analytics: boolean) => {
    localStorage.setItem(KEY, JSON.stringify({ analytics, date: new Date().toISOString() } satisfies Consent));
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={tx("Cookies et confidentialité", "Cookies and privacy")}
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-3xl rounded-2xl border bg-background/95 p-4 shadow-2xl backdrop-blur sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Cookie className="hidden h-8 w-8 shrink-0 text-primary sm:block" aria-hidden />
        <p className="flex-1 text-sm text-muted-foreground">
          {tx(
            "Nous utilisons uniquement les cookies et le stockage indispensables au fonctionnement du site (connexion, panier, préférences). Avec votre accord, nous pourrons aussi mesurer l'audience de façon anonyme pour améliorer PorteCV.",
            "We only use the cookies and storage essential to the site's operation (login, cart, preferences). With your consent, we may also measure audience anonymously to improve PorteCV.",
          )}{" "}
          <Link to="/privacy" className="font-medium text-primary hover:underline">{tx("En savoir plus", "Learn more")}</Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" size="sm" onClick={() => save(false)}>{tx("Refuser", "Decline")}</Button>
          <Button size="sm" onClick={() => save(true)}>{tx("Accepter", "Accept")}</Button>
        </div>
      </div>
    </div>
  );
};

export default CookieBanner;
