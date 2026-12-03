import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Affiche ses enfants dans une iframe de même origine, à une largeur « virtuelle ».
 * Les points de rupture Tailwind (md:, lg:) réagissent alors à cette largeur,
 * comme sur un vrai écran d'ordinateur ou de téléphone.
 * Les feuilles de style de la page sont recopiées dans l'iframe.
 */
interface Props {
  width: number;
  onHeight?: (h: number) => void;
  children: ReactNode;
  title?: string;
}

const PreviewFrame = ({ width, onHeight, children, title = "Aperçu" }: Props) => {
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null);
  const [mount, setMount] = useState<HTMLElement | null>(null);
  const [height, setHeight] = useState(800);

  // Prépare le document de l'iframe : styles + conteneur
  useEffect(() => {
    if (!frame) return;
    const doc = frame.contentDocument;
    if (!doc) return;

    const syncStyles = () => {
      doc.head.querySelectorAll("[data-copied-style]").forEach((n) => n.remove());
      document.head.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
        const clone = node.cloneNode(true) as HTMLElement;
        clone.setAttribute("data-copied-style", "");
        doc.head.appendChild(clone);
      });
    };

    doc.open();
    doc.write('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;overflow:hidden"><div id="preview-root"></div></body></html>');
    doc.close();
    syncStyles();
    setMount(doc.getElementById("preview-root"));

    // En développement, Vite remplace les <style> à chaud : on resynchronise.
    const mo = new MutationObserver(syncStyles);
    mo.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
  }, [frame]);

  // Hauteur de l'iframe = hauteur de son contenu
  useEffect(() => {
    if (!mount || !frame?.contentWindow) return;
    const win = frame.contentWindow as Window & typeof globalThis;
    const update = () => {
      const h = Math.max(mount.scrollHeight, 400);
      setHeight(h);
      onHeight?.(h);
    };
    const RO = win.ResizeObserver || ResizeObserver;
    const ro = new RO(update);
    ro.observe(mount);
    update();
    return () => ro.disconnect();
  }, [mount, frame, onHeight]);

  return (
    <iframe
      ref={setFrame}
      title={title}
      style={{ width, height, border: 0, display: "block", background: "transparent" }}
    >
      {mount && createPortal(children, mount)}
    </iframe>
  );
};

export default PreviewFrame;
