import { useCallback, useSyncExternalStore } from "react";

/**
 * Installation de PorteCV comme application (PWA).
 *
 * Le navigateur émet `beforeinstallprompt` très tôt, parfois avant le premier rendu React :
 * l'écouteur est donc posé au chargement du module (importé depuis main.tsx), pas dans un effet.
 */

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
  prompt: () => Promise<void>;
}

type InstallState = {
  deferred: BeforeInstallPromptEvent | null;
  installed: boolean;
  iosHelpOpen: boolean;
};

const isBrowser = typeof window !== "undefined";

const detectStandalone = (): boolean => {
  if (!isBrowser) return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return window.matchMedia?.("(display-mode: standalone)").matches || nav.standalone === true;
};

const detectIOS = (): boolean => {
  if (!isBrowser) return false;
  const ua = window.navigator.userAgent;
  // iPadOS 13+ se présente comme un Mac : on le repère par l'écran tactile.
  return /iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && window.navigator.maxTouchPoints > 1);
};

let state: InstallState = { deferred: null, installed: detectStandalone(), iosHelpOpen: false };
const listeners = new Set<() => void>();

const setState = (patch: Partial<InstallState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => state;

if (isBrowser) {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    setState({ deferred: e as BeforeInstallPromptEvent });
  });
  window.addEventListener("appinstalled", () => {
    setState({ deferred: null, installed: true });
  });
  window.matchMedia?.("(display-mode: standalone)").addEventListener?.("change", (e) => {
    if (e.matches) setState({ installed: true });
  });
}

export const openIosInstallHelp = () => setState({ iosHelpOpen: true });
export const setIosInstallHelpOpen = (open: boolean) => setState({ iosHelpOpen: open });

export function useInstallPrompt() {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const isStandalone = snap.installed || detectStandalone();
  const isIOS = detectIOS();

  const promptInstall = useCallback(async (): Promise<"accepted" | "dismissed" | "unavailable"> => {
    const evt = state.deferred;
    if (!evt) return "unavailable";
    // Un événement ne peut servir qu'une fois.
    setState({ deferred: null });
    await evt.prompt();
    const { outcome } = await evt.userChoice;
    if (outcome === "accepted") setState({ installed: true });
    return outcome;
  }, []);

  return {
    /** Le navigateur propose l'installation native (Chrome, Edge, Android...). */
    canInstall: !!snap.deferred && !isStandalone,
    promptInstall,
    isStandalone,
    isIOS,
    /** iOS sans installation native : il faut passer par Partager puis « Sur l'écran d'accueil ». */
    needsIosInstructions: isIOS && !isStandalone && !snap.deferred,
    iosHelpOpen: snap.iosHelpOpen,
  };
}
