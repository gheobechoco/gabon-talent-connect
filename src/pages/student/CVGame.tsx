/**
 * /student/jeu : « Recruteur d'un jour », jeu réservé aux étudiants.
 * L'étudiant se met à la place du recruteur : pour une offre donnée, il garde les lignes de CV
 * qui la servent et écarte celles qui l'affaiblissent. Chaque erreur est expliquée : on apprend
 * en jouant à écrire un meilleur PorteCV.
 *
 * Contrôles : boutons, flèches ← / → du clavier, ou glisser la carte (tactile / souris).
 * Sons générés (Web Audio, aucun fichier), coupables. Meilleur score conservé sur l'appareil.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Medal, Timer, TrendingUp, Volume2, VolumeX, X } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spoiler } from "@/components/ui/spoiler";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import { GAME_OFFERS, GAME_TIPS, ROUND_SECONDS, type GameCard, type GameOffer } from "@/data/cvGame";
import { cn } from "@/lib/utils";

type Phase = "intro" | "play" | "feedback" | "end";
interface Step { offer: GameOffer; card: GameCard }
interface Mistake { offer: GameOffer; card: GameCard; chose: boolean }

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

/* ── Sons (Web Audio) ── */
let audioCtx: AudioContext | null = null;
const beep = (freqs: number[], dur = 0.09, type: OscillatorType = "sine") => {
  try {
    audioCtx ??= new AudioContext();
    const t0 = audioCtx.currentTime;
    freqs.forEach((f, i) => {
      const o = audioCtx!.createOscillator(), g = audioCtx!.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + i * dur);
      g.gain.exponentialRampToValueAtTime(0.12, t0 + i * dur + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + (i + 1) * dur);
      o.connect(g).connect(audioCtx!.destination);
      o.start(t0 + i * dur); o.stop(t0 + (i + 1) * dur + 0.02);
    });
  } catch { /* audio indisponible */ }
};
const SFX = {
  good: () => beep([660, 880]),
  bad: () => beep([220, 165], 0.12, "triangle"),
  end: () => beep([523, 659, 784, 1047], 0.11),
};

const CVGame = () => {
  const tx = useTx();
  const { user } = useAuth();
  const bestKey = `portecv_game_best_${user?.id ?? "anon"}`;
  const [phase, setPhase] = useState<Phase>("intro");
  const [deck, setDeck] = useState<Step[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [good, setGood] = useState(0);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [left, setLeft] = useState(ROUND_SECONDS);
  const [last, setLast] = useState<{ ok: boolean; card: GameCard; chose: boolean } | null>(null);
  const [best, setBest] = useState(() => Number(localStorage.getItem(bestKey) || 0));
  const [muted, setMuted] = useState(() => localStorage.getItem("portecv_game_muted") === "1");
  const [drag, setDrag] = useState(0);
  const dragStart = useRef<number | null>(null);

  const play = useCallback((s: keyof typeof SFX) => { if (!muted) SFX[s](); }, [muted]);
  const step = deck[idx];

  const start = () => {
    // Offres dans un ordre aléatoire, cartes mélangées à l'intérieur de chaque offre
    setDeck(shuffle(GAME_OFFERS).flatMap((offer) => shuffle(offer.cards).map((card) => ({ offer, card }))));
    setIdx(0); setScore(0); setCombo(0); setGood(0); setMistakes([]); setLeft(ROUND_SECONDS); setLast(null);
    setPhase("play");
  };

  const finish = useCallback((timeBonus: number) => {
    setScore((s) => {
      const final = s + timeBonus;
      if (final > best) { setBest(final); localStorage.setItem(bestKey, String(final)); }
      return final;
    });
    play("end");
    setPhase("end");
  }, [best, bestKey, play]);

  const next = useCallback(() => {
    setLast(null); setDrag(0);
    if (idx + 1 >= deck.length) finish(left * 10);
    else { setIdx((i) => i + 1); setPhase("play"); }
  }, [idx, deck.length, finish, left]);

  const answer = useCallback((keep: boolean) => {
    if (phase !== "play" || !step) return;
    const ok = keep === step.card.keep;
    setLast({ ok, card: step.card, chose: keep });
    if (ok) {
      setScore((s) => s + 100 + combo * 20);
      setCombo((c) => c + 1);
      setGood((g) => g + 1);
      play("good");
    } else {
      setScore((s) => Math.max(0, s - 50));
      setCombo(0);
      setMistakes((m) => [...m, { offer: step.offer, card: step.card, chose: keep }]);
      play("bad");
    }
    setPhase("feedback");
  }, [phase, step, combo, play]);

  // Bonne réponse : on enchaîne vite. Erreur : on attend « Compris » (le chrono est en pause).
  useEffect(() => {
    if (phase !== "feedback" || !last?.ok) return;
    const t = setTimeout(next, 900);
    return () => clearTimeout(t);
  }, [phase, last, next]);

  // Chronomètre (tourne seulement pendant le jeu)
  useEffect(() => {
    if (phase !== "play") return;
    if (left <= 0) { finish(0); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, left, finish]);

  // Clavier
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase === "play" && e.key === "ArrowLeft") answer(false);
      else if (phase === "play" && e.key === "ArrowRight") answer(true);
      else if (phase === "feedback" && !last?.ok && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); next(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, answer, next, last]);

  const toggleMute = () => setMuted((m) => { localStorage.setItem("portecv_game_muted", m ? "0" : "1"); return !m; });

  // Glisser la carte
  const onPointerDown = (e: React.PointerEvent) => { if (phase === "play") { dragStart.current = e.clientX; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); } };
  const onPointerMove = (e: React.PointerEvent) => { if (dragStart.current !== null) setDrag(e.clientX - dragStart.current); };
  const onPointerUp = () => {
    if (dragStart.current === null) return;
    dragStart.current = null;
    if (drag > 90) answer(true); else if (drag < -90) answer(false); else setDrag(0);
  };

  const total = deck.length;
  const accuracy = useMemo(() => (good + mistakes.length ? Math.round((good / (good + mistakes.length)) * 100) : 0), [good, mistakes]);
  const offerChanged = step && (idx === 0 || deck[idx - 1]?.offer.id !== step.offer.id);

  return (
    <PageShell app noindex narrow docTitle={tx("Recruteur d'un jour", "Recruiter for a day")} title={tx("Recruteur d'un jour", "Recruiter for a day")}
      subtitle={tx("Mettez-vous à la place du recruteur : quelles lignes de CV gardez-vous pour cette offre ?", "Step into the recruiter's shoes: which CV lines do you keep for this job?")}
      actions={<Button variant="ghost" size="icon" onClick={toggleMute} aria-label={muted ? tx("Activer le son", "Turn sound on") : tx("Couper le son", "Mute")}>{muted ? <VolumeX /> : <Volume2 />}</Button>}>

      {phase === "intro" && (
        <Card className="p-6">
          <ol className="space-y-3 text-sm">
            <li className="flex gap-3"><span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">1</span>{tx("Lisez l'offre et ses besoins.", "Read the job and what it needs.")}</li>
            <li className="flex gap-3"><span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">2</span>{tx("Pour chaque ligne de CV : Garder (→) si elle renforce la candidature, Écarter (←) si elle l'affaiblit.", "For each CV line: Keep (→) if it strengthens the application, Discard (←) if it weakens it.")}</li>
            <li className="flex gap-3"><span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">3</span>{tx(`${ROUND_SECONDS} secondes. Les bonnes réponses à la suite multiplient les points. Chaque erreur est expliquée.`, `${ROUND_SECONDS} seconds. Streaks multiply your points. Every mistake is explained.`)}</li>
          </ol>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground"><Medal className="h-4 w-4" />{tx("Meilleur score", "Best score")} : <strong className="tabular-nums text-foreground">{best}</strong></p>
            <Button size="lg" onClick={start}>{tx("Commencer", "Start")}</Button>
          </div>
        </Card>
      )}

      {(phase === "play" || phase === "feedback") && step && (
        <div className="space-y-4">
          {/* Barre d'état */}
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className={cn("flex items-center gap-1.5 tabular-nums", left <= 10 && "font-semibold text-destructive")}><Timer className="h-4 w-4" />{left}s</span>
            <span className="tabular-nums text-muted-foreground">{idx + 1} / {total}</span>
            <span className="flex items-center gap-1.5 tabular-nums">{combo > 1 && <span className="flex items-center text-amber-600"><TrendingUp className="h-4 w-4" />×{combo}</span>}<strong>{score}</strong> pts</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-[width] duration-1000 ease-linear motion-reduce:transition-none" style={{ width: `${(left / ROUND_SECONDS) * 100}%` }} /></div>

          {/* L'offre */}
          <Card className={cn("p-4", offerChanged && "animate-in fade-in duration-300 motion-reduce:animate-none")}>
            <p className="text-xs text-muted-foreground">{step.offer.company} · {step.offer.city}</p>
            <p className="font-medium">{tx(...step.offer.title)}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">{step.offer.needs.map((n) => <Badge key={n[0]} variant="secondary" className="font-normal">{tx(...n)}</Badge>)}</div>
          </Card>

          {/* La ligne de CV */}
          <div className="relative">
            <Card
              onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
              style={{ transform: `translateX(${drag}px) rotate(${drag / 25}deg)`, transition: dragStart.current === null ? "transform .2s" : "none" }}
              className={cn("flex min-h-[132px] touch-pan-y select-none items-center justify-center p-6 text-center",
                phase === "feedback" && (last?.ok ? "border-emerald-500" : "border-destructive"),
                drag > 40 && "border-emerald-400", drag < -40 && "border-destructive/60")}
              aria-live="polite">
              <p className="text-base font-medium leading-snug">« {tx(...step.card.text)} »</p>
            </Card>
          </div>

          {phase === "play" ? (
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" size="lg" onClick={() => answer(false)}><ArrowLeft />{tx("Écarter", "Discard")}</Button>
              <Button size="lg" onClick={() => answer(true)}>{tx("Garder", "Keep")}<ArrowRight /></Button>
            </div>
          ) : last && (
            <Card className={cn("p-4", last.ok ? "border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30" : "border-destructive/30 bg-destructive/5")}>
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                {last.ok ? <Check className="h-4 w-4 text-emerald-600" /> : <X className="h-4 w-4 text-destructive" />}
                {last.ok ? tx("Bien vu", "Well spotted") : last.card.keep ? tx("Il fallait la garder", "You should have kept it") : tx("Il fallait l'écarter", "You should have discarded it")}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{tx(...last.card.why)}</p>
              {!last.ok && <Button size="sm" className="mt-3" onClick={next} autoFocus>{tx("Compris, continuer", "Got it, continue")}</Button>}
            </Card>
          )}
          <p className="text-center text-xs text-muted-foreground">{tx("Astuce : flèches ← → du clavier, ou faites glisser la carte.", "Tip: use the ← → keys, or swipe the card.")}</p>
        </div>
      )}

      {phase === "end" && (
        <div className="space-y-4">
          <Card className="p-6 text-center">
            <Medal className="mx-auto h-5 w-5 text-primary" aria-hidden="true" />
            <p className="mt-2 text-3xl font-semibold tabular-nums">{score} pts</p>
            <p className="text-sm text-muted-foreground">
              {tx(`${accuracy} % de bonnes décisions`, `${accuracy}% correct decisions`)} · {tx("meilleur score", "best")} <span className="tabular-nums">{best}</span>
            </p>
            <p className="mt-3 text-sm">
              {accuracy >= 90 ? tx("Vous pensez comme un recruteur. Vérifiez que votre PorteCV applique les mêmes règles.", "You think like a recruiter. Make sure your PorteCV follows the same rules.")
                : accuracy >= 70 ? tx("Bon instinct. Relisez les explications ci-dessous et rejouez.", "Good instinct. Read the explanations below and play again.")
                : tx("Chaque erreur ci-dessous est une règle à appliquer à votre propre CV.", "Each mistake below is a rule to apply to your own CV.")}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Button onClick={start}>{tx("Rejouer", "Play again")}</Button>
              <Button asChild variant="outline"><Link to="/student/portecv">{tx("Améliorer mon PorteCV", "Improve my PorteCV")}</Link></Button>
            </div>
          </Card>

          {mistakes.length > 0 && (
            <Card className="p-5">
              <h2 className="text-base font-semibold">{tx("À retenir", "Key lessons")}</h2>
              <ul className="mt-3 space-y-3">
                {mistakes.map((m, i) => (
                  <li key={i} className="text-sm">
                    <p className="font-medium">« {tx(...m.card.text)} » <span className="font-normal text-muted-foreground">— {tx(...m.offer.title)}</span></p>
                    <p className="text-muted-foreground">{m.card.keep ? tx("À garder : ", "Keep: ") : tx("À écarter : ", "Discard: ")}{tx(...m.card.why)}</p>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card className="p-5">
            <h2 className="text-base font-semibold">{tx("Les conseils du recruteur", "Recruiter tips")}</h2>
            <p className="text-xs text-muted-foreground">{tx("Touchez un conseil pour le révéler.", "Tap a tip to reveal it.")}</p>
            <ul className="mt-3 space-y-2">
              {GAME_TIPS.map((t, i) => (
                <li key={i} className="text-sm"><Spoiler variant="block" className="px-3 py-2" label={tx("Révéler le conseil", "Reveal the tip")}>{tx(...t)}</Spoiler></li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </PageShell>
  );
};

export default CVGame;
