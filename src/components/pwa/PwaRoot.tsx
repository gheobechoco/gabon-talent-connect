import { useEffect, useState, useSyncExternalStore } from "react";
import { RefreshCw, Share, SquarePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { setIosInstallHelpOpen, useInstallPrompt } from "@/hooks/useInstallPrompt";
import { applyUpdate, dismissUpdate, getUpdateAvailable, subscribeUpdate } from "./registerSW";

/**
 * Éléments PWA montés à côté de <App /> (main.tsx), donc hors de LanguageProvider :
 * la langue est lue sur <html lang>, que LanguageProvider tient à jour.
 */
const useDocLang = () => {
  const read = () => (document.documentElement.lang === "en" ? "en" : "fr");
  const [lang, setLang] = useState<"fr" | "en">(read);
  useEffect(() => {
    const obs = new MutationObserver(() => setLang(read()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => obs.disconnect();
  }, []);
  return <T,>(fr: T, en: T): T => (lang === "en" ? en : fr);
};

function UpdateBanner() {
  const tx = useDocLang();
  const available = useSyncExternalStore(subscribeUpdate, getUpdateAvailable, getUpdateAvailable);
  const [pending, setPending] = useState(false);
  if (!available) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-0 z-[60] flex justify-center px-[max(1rem,env(safe-area-inset-left))] bottom-[calc(1rem+max(var(--tabbar-h,0px),env(safe-area-inset-bottom)))] pointer-events-none"
    >
      <div className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-lg border border-border bg-card p-2 pl-4 text-card-foreground shadow-md">
        <p className="flex-1 text-sm font-medium">{tx("Nouvelle version disponible", "New version available")}</p>
        <Button
          size="sm"
          className="gap-2"
          disabled={pending}
          onClick={() => {
            setPending(true);
            applyUpdate();
          }}
        >
          <RefreshCw className={pending ? "animate-spin" : undefined} />
          {tx("Mettre à jour", "Update")}
        </Button>
        <button
          type="button"
          onClick={dismissUpdate}
          aria-label={tx("Plus tard", "Later")}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:h-8 lg:w-8"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function IosInstallDialog() {
  const tx = useDocLang();
  const { iosHelpOpen } = useInstallPrompt();

  return (
    <Dialog open={iosHelpOpen} onOpenChange={setIosInstallHelpOpen}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{tx("Installer PorteCV", "Install PorteCV")}</DialogTitle>
          <DialogDescription>
            {tx(
              "Ajoutez PorteCV à l'écran d'accueil pour l'ouvrir comme une application.",
              "Add PorteCV to your home screen to open it like an app.",
            )}
          </DialogDescription>
        </DialogHeader>
        <ol className="flex flex-col gap-3 text-sm">
          <li className="flex items-start gap-3">
            <Share className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              {tx("Touchez le bouton ", "Tap the ")}
              <span className="font-medium">{tx("Partager", "Share")}</span>
              {tx(" dans la barre de Safari.", " button in the Safari toolbar.")}
            </span>
          </li>
          <li className="flex items-start gap-3">
            <SquarePlus className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              {tx("Choisissez ", "Choose ")}
              <span className="font-medium">{tx("« Sur l'écran d'accueil »", "“Add to Home Screen”")}</span>
              {tx(", puis touchez Ajouter.", ", then tap Add.")}
            </span>
          </li>
        </ol>
        <DialogFooter>
          <Button onClick={() => setIosInstallHelpOpen(false)}>{tx("J'ai compris", "Got it")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function PwaRoot() {
  return (
    <>
      <UpdateBanner />
      <IosInstallDialog />
    </>
  );
}
