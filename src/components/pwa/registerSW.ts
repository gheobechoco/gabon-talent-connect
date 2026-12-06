/**
 * Enregistrement du service worker (/public/sw.js), en production seulement.
 *
 * Mise à jour : quand un nouveau worker attend, `UpdateBanner` propose « Mettre à jour ».
 * Le clic envoie SKIP_WAITING ; la page se recharge au `controllerchange` qui suit.
 */

let waitingWorker: ServiceWorker | null = null;
let updateRequested = false;
const listeners = new Set<() => void>();

const notify = () => listeners.forEach((l) => l());

const setWaiting = (worker: ServiceWorker | null) => {
  waitingWorker = worker;
  notify();
};

export const subscribeUpdate = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const getUpdateAvailable = () => waitingWorker !== null;

export const applyUpdate = () => {
  if (!waitingWorker) return;
  updateRequested = true;
  waitingWorker.postMessage({ type: "SKIP_WAITING" });
};

export const dismissUpdate = () => setWaiting(null);

const HOUR = 60 * 60 * 1000;

export function registerServiceWorker() {
  if (!import.meta.env.PROD || typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  const sw = navigator.serviceWorker;

  sw.addEventListener("controllerchange", () => {
    // Au tout premier enregistrement, clients.claim() déclenche aussi cet événement :
    // on ne recharge que si l'utilisateur a demandé la mise à jour.
    if (!updateRequested) return;
    updateRequested = false;
    window.location.reload();
  });

  const register = async () => {
    try {
      const reg = await sw.register("/sw.js", { scope: "/" });

      if (reg.waiting && sw.controller) setWaiting(reg.waiting);

      reg.addEventListener("updatefound", () => {
        const next = reg.installing;
        if (!next) return;
        next.addEventListener("statechange", () => {
          // « installed » avec un contrôleur existant = nouvelle version en attente.
          if (next.state === "installed" && sw.controller) setWaiting(next);
        });
      });

      const check = () => {
        reg.update().catch(() => undefined);
      };
      window.setInterval(check, HOUR);
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") check();
      });
    } catch (err) {
      console.warn("[PWA] Service worker non enregistré", err);
    }
  };

  if (document.readyState === "complete") void register();
  else window.addEventListener("load", () => void register(), { once: true });
}
