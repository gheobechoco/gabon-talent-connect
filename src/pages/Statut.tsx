/**
 * /statut : état des services, testé en direct depuis le navigateur du visiteur.
 * Aucune donnée inventée : chaque ligne est un vrai appel, avec son temps de réponse.
 */
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock, Loader2, RefreshCw, XCircle, AlertTriangle } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useTx } from "@/contexts/LanguageContext";

type State = "checking" | "up" | "slow" | "down";
interface Check { id: string; name: string; description: string; state: State; ms?: number; detail?: string }

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
const SLOW_MS = 2000;

const timed = async (fn: () => Promise<void>): Promise<{ ok: boolean; ms: number; detail?: string }> => {
  const t0 = performance.now();
  try {
    await Promise.race([fn(), new Promise((_, rej) => setTimeout(() => rej(new Error("Délai dépassé (10 s)")), 10000))]);
    return { ok: true, ms: Math.round(performance.now() - t0) };
  } catch (e) {
    return { ok: false, ms: Math.round(performance.now() - t0), detail: (e as Error).message };
  }
};

const DEFS_EN: Array<Pick<Check, "name" | "description">> = [
  { name: "Website and app", description: "Pages, public PorteCVs and dashboards" },
  { name: "Sign-in and sign-up", description: "Authentication service" },
  { name: "Database", description: "Profiles, jobs, applications, certifications" },
  { name: "Files", description: "PorteCV photos, videos and documents" },
];

const DEFS: Array<Omit<Check, "state">> = [
  { id: "web", name: "Site web et application", description: "Pages, PorteCV publics et tableaux de bord" },
  { id: "auth", name: "Connexion et inscription", description: "Service d'authentification" },
  { id: "db", name: "Base de données", description: "Profils, offres, candidatures, certifications" },
  { id: "storage", name: "Fichiers", description: "Photos, vidéos et documents des PorteCV" },
];

const Statut = () => {
  const tx = useTx();
  const [checks, setChecks] = useState<Check[]>(DEFS.map((d) => ({ ...d, state: "checking" })));
  const [checkedAt, setCheckedAt] = useState<Date | null>(null);
  const [running, setRunning] = useState(false);

  const run = useCallback(async () => {
    setRunning(true);
    setChecks(DEFS.map((d) => ({ ...d, state: "checking" })));
    const results = await Promise.all([
      timed(async () => { const r = await fetch("/", { cache: "no-store" }); if (!r.ok) throw new Error(`HTTP ${r.status}`); }),
      timed(async () => {
        if (!SUPABASE_URL) throw new Error("Non configuré");
        const r = await fetch(`${SUPABASE_URL}/auth/v1/health`, { headers: { apikey: SUPABASE_KEY || "" } });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
      }),
      timed(async () => { const { error } = await supabase.from("schools").select("id", { head: true, count: "exact" }); if (error) throw new Error(error.message); }),
      timed(async () => {
        if (!SUPABASE_URL) throw new Error("Non configuré");
        const r = await fetch(`${SUPABASE_URL}/storage/v1/bucket`, { headers: { apikey: SUPABASE_KEY || "", Authorization: `Bearer ${SUPABASE_KEY || ""}` } });
        // 2xx ou 4xx d'autorisation = le service répond ; 5xx ou réseau = panne
        if (r.status >= 500) throw new Error(`HTTP ${r.status}`);
      }),
    ]);
    setChecks(DEFS.map((d, i) => ({ ...d, ms: results[i].ms, detail: results[i].detail, state: !results[i].ok ? "down" : results[i].ms > SLOW_MS ? "slow" : "up" })));
    setCheckedAt(new Date());
    setRunning(false);
  }, []);

  useEffect(() => {
    run();
    const id = window.setInterval(run, 60000);
    return () => window.clearInterval(id);
  }, [run]);

  const shown = tx(checks, checks.map((c, i) => ({ ...c, ...DEFS_EN[i] })));
  const down = checks.filter((c) => c.state === "down").length;
  const slow = checks.filter((c) => c.state === "slow").length;
  const checking = checks.some((c) => c.state === "checking");
  const overall = checking ? { text: tx("Vérification en cours…", "Checking…"), cls: "border-muted bg-muted/40", Icon: Loader2 }
    : down ? { text: down === checks.length ? tx("Panne générale", "Full outage") : tx("Panne partielle", "Partial outage"), cls: "border-red-500/50 bg-red-500/10", Icon: XCircle }
    : slow ? { text: tx("Service ralenti", "Degraded performance"), cls: "border-amber-500/50 bg-amber-500/10", Icon: AlertTriangle }
    : { text: tx("Tous les services fonctionnent", "All systems operational"), cls: "border-emerald-500/50 bg-emerald-500/10", Icon: CheckCircle2 };

  return (
    <PageShell docTitle={tx("Statut des services", "Service status")} narrow eyebrow={tx("Statut", "Status")} title={tx("État des services PorteCV", "PorteCV service status")} subtitle={tx("Ces tests sont exécutés en direct depuis votre navigateur, et relancés chaque minute.", "These tests run live from your browser and are repeated every minute.")}>
      <div className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 p-6 ${overall.cls}`}>
        <p className="flex items-center gap-3 text-xl font-bold"><overall.Icon className={`h-7 w-7 ${checking ? "animate-spin" : ""}`} />{overall.text}</p>
        <Button variant="outline" onClick={run} disabled={running}><RefreshCw className={`mr-2 h-4 w-4 ${running ? "animate-spin" : ""}`} />{tx("Relancer", "Re-run")}</Button>
      </div>

      <ul className="mt-6 divide-y rounded-2xl border">
        {shown.map((c) => (
          <li key={c.id} className="flex flex-wrap items-center gap-4 p-5">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{c.name}</p>
              <p className="text-sm text-muted-foreground">{c.description}</p>
              {c.state === "down" && c.detail && <p className="mt-1 text-xs text-red-600">{c.detail}</p>}
            </div>
            {c.ms !== undefined && c.state !== "checking" && <span className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" />{c.ms} ms</span>}
            {c.state === "checking" && <span className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{tx("Test…", "Testing…")}</span>}
            {c.state === "up" && <span className="flex items-center gap-2 text-sm font-medium text-emerald-600"><CheckCircle2 className="h-4 w-4" />{tx("Opérationnel", "Operational")}</span>}
            {c.state === "slow" && <span className="flex items-center gap-2 text-sm font-medium text-amber-600"><AlertTriangle className="h-4 w-4" />{tx("Lent", "Slow")}</span>}
            {c.state === "down" && <span className="flex items-center gap-2 text-sm font-medium text-red-600"><XCircle className="h-4 w-4" />{tx("Indisponible", "Unavailable")}</span>}
          </li>
        ))}
      </ul>

      <p className="mt-4 text-sm text-muted-foreground">
        {checkedAt && <>{tx("Dernière vérification :", "Last checked:")} {checkedAt.toLocaleTimeString(tx("fr-FR", "en-GB"))}. </>}
        {tx("Les paiements Airtel Money et Moov Money dépendent des opérateurs et ne sont pas testés ici.", "Airtel Money and Moov Money payments depend on the operators and are not tested here.")}
      </p>
      <div className="mt-8 rounded-2xl border bg-muted/40 p-5 text-sm">
        <p className="font-semibold">{tx("Un problème que cette page ne montre pas ?", "A problem this page doesn't show?")}</p>
        <p className="mt-1 text-muted-foreground">{tx("Vérifiez votre connexion internet, puis", "Check your internet connection, then")} <Link to="/contact" className="text-primary hover:underline">{tx("signalez-le-nous", "report it to us")}</Link> {tx("en précisant la page et l'heure.", "with the page and the time.")}</p>
      </div>
    </PageShell>
  );
};

export default Statut;
