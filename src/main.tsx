import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
// PWA : l'écouteur beforeinstallprompt est posé dès le chargement de ce module.
import "@/hooks/useInstallPrompt";
import { PwaRoot } from "@/components/pwa/PwaRoot";
import { registerServiceWorker } from "@/components/pwa/registerSW";

createRoot(document.getElementById("root")!).render(
  <>
    <App />
    <PwaRoot />
  </>,
);

registerServiceWorker();
