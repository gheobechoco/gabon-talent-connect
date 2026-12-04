/**
 * Effet « Spoiler » / « Divulgâcheur » façon Telegram : le contenu est recouvert d'une
 * poussière de points scintillants qui dérivent lentement. Un clic fait éclater les particules
 * depuis le point touché et révèle le contenu.
 *
 * Deux usages :
 *  - <Spoiler>…</Spoiler> : spoiler classique, révélé au clic (réponse de quiz, etc.).
 *  - <Spoiler locked onLockedClick={…} placeholder="Nom masqué">…</Spoiler> : contenu réservé
 *    (abonnement, crédits). Les enfants ne sont PAS rendus : seul `placeholder` est dans la page,
 *    ce qui évite de lire l'information cachée dans le code HTML. Le clic appelle onLockedClick
 *    (ouvrir les tarifs, se connecter…). La vraie protection reste côté serveur (RLS / RPC).
 *
 * Accessibilité : rôle bouton, clavier (Entrée / Espace), libellé lisible par les lecteurs d'écran,
 * animation figée si l'utilisateur a demandé moins de mouvement.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Particle { x: number; y: number; vx: number; vy: number; r: number; life: number; phase: number }

interface SpoilerProps {
  children?: ReactNode;
  /** Contenu réservé : jamais révélé au clic, `onLockedClick` est appelé à la place */
  locked?: boolean;
  onLockedClick?: () => void;
  /** Texte factice affiché sous les particules quand `locked` (même longueur approximative) */
  placeholder?: ReactNode;
  /** Libellé pour les lecteurs d'écran et l'infobulle */
  label?: string;
  /** « inline » pour un mot dans une phrase, « block » pour une carte, une image ou un paragraphe */
  variant?: "inline" | "block";
  className?: string;
  /** Révélé dès le départ (contrôlé) */
  revealed?: boolean;
  onReveal?: () => void;
}

const reduceMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function Spoiler({
  children, locked = false, onLockedClick, placeholder, label, variant = "inline", className, revealed: revealedProp, onReveal,
}: SpoilerProps) {
  const [revealedState, setRevealed] = useState(false);
  const revealed = revealedProp ?? revealedState;
  const [bursting, setBursting] = useState(false);
  const wrap = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const burst = useRef<{ x: number; y: number; t0: number } | null>(null);

  // Animation des particules
  useEffect(() => {
    if (revealed && !bursting) return;
    const cv = canvas.current, host = wrap.current;
    if (!cv || !host) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const still = reduceMotion();
    let raf = 0, w = 0, h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const seed = () => {
      const rect = host.getBoundingClientRect();
      w = Math.max(1, rect.width); h = Math.max(1, rect.height);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      cv.style.width = `${w}px`; cv.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(1800, Math.max(24, Math.round((w * h) / 28)));
      particles.current = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
        r: Math.random() < 0.85 ? 0.6 : 1, life: 1, phase: Math.random() * Math.PI * 2,
      }));
    };
    seed();
    const ro = new ResizeObserver(() => { if (!burst.current) seed(); });
    ro.observe(host);

    const color = getComputedStyle(cv).color || "rgb(255,255,255)";
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      const b = burst.current;
      for (const p of particles.current) {
        if (b) {
          // Éclatement : les points fuient le point de contact et s'éteignent
          const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1;
          p.vx += (dx / d) * 0.35; p.vy += (dy / d) * 0.35;
          p.life -= 0.035;
        } else if (!still) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0) p.x += w; else if (p.x > w) p.x -= w;
          if (p.y < 0) p.y += h; else if (p.y > h) p.y -= h;
        }
        if (b) { p.x += p.vx; p.y += p.vy; }
        const twinkle = still ? 0.8 : 0.35 + 0.65 * Math.abs(Math.sin(t / 420 + p.phase));
        ctx.globalAlpha = Math.max(0, twinkle * p.life);
        ctx.fillRect(p.x, p.y, p.r * 1.6, p.r * 1.6);
      }
      ctx.globalAlpha = 1;
      if (b && t - b.t0 > 520) { setBursting(false); burst.current = null; return; }
      if (!still || b) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [revealed, bursting]);

  const activate = useCallback((e?: React.MouseEvent | React.KeyboardEvent) => {
    if (revealed) return;
    if (locked) { onLockedClick?.(); return; }
    const host = wrap.current;
    let x = 0, y = 0;
    if (host && e && "clientX" in e) {
      const r = host.getBoundingClientRect();
      x = e.clientX - r.left; y = e.clientY - r.top;
    } else if (host) {
      x = host.clientWidth / 2; y = host.clientHeight / 2;
    }
    burst.current = reduceMotion() ? null : { x, y, t0: performance.now() };
    setBursting(!reduceMotion());
    setRevealed(true);
    onReveal?.();
  }, [revealed, locked, onLockedClick, onReveal]);

  const hidden = !revealed;
  const Tag = variant === "block" ? "div" : "span";

  return (
    <Tag
      ref={wrap as never}
      role={hidden ? "button" : undefined}
      tabIndex={hidden ? 0 : undefined}
      aria-label={hidden ? (label ?? (locked ? "Contenu réservé" : "Contenu masqué, appuyer pour révéler")) : undefined}
      title={hidden ? label : undefined}
      onClick={hidden ? activate : undefined}
      onKeyDown={hidden ? (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(e); } } : undefined}
      className={cn(
        "relative align-baseline",
        variant === "inline" ? "inline-block rounded-[3px]" : "block rounded-lg",
        hidden && "cursor-pointer select-none overflow-hidden bg-foreground/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <span
        aria-hidden={hidden || undefined}
        className={cn(
          variant === "block" ? "block" : "inline",
          "transition-[filter,opacity] duration-300",
          hidden ? "pointer-events-none opacity-0 blur-sm" : "opacity-100 blur-0",
        )}
      >
        {locked && hidden ? (placeholder ?? "████████") : children}
      </span>
      {(hidden || bursting) && (
        <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 text-foreground/80 dark:text-white" />
      )}
    </Tag>
  );
}

export default Spoiler;
