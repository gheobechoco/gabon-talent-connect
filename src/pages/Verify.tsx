/**
 * /verifier/:studentId : page publique de vérification, ouverte par le QR code du PorteCV.
 * Sans connexion, très légère (pas de vidéo ni de grandes images) pour les connexions mobiles chères.
 * Données : RPC public_verification (SECURITY DEFINER), qui ne renvoie rien si aucun PorteCV n'est publié.
 * Le numéro PNPE n'est jamais affiché : seulement « Inscrit au PNPE ».
 */
import { useEffect, useState } from "react";
import { isMissingSchema } from "@/lib/db";
import { Link, useParams } from "react-router-dom";
import { BadgeCheck, CircleDashed, ExternalLink, GraduationCap, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { LogoMark, Wordmark } from "@/components/brand/LogoMark";
import { useLanguage, useTx } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { useSeo } from "@/lib/seo";
import { publicVerification, type PublicVerification } from "@/lib/agreements";

type State =
  | { status: "loading" }
  | { status: "not_found" }
  | { status: "error"; message: string }
  | { status: "ready"; data: PublicVerification };

const isUUID = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

const Verify = () => {
  const { studentId = "" } = useParams();
  const tx = useTx();
  const { language } = useLanguage();
  const { toast } = useToast();
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useSeo({
    title: tx("Vérification d'un PorteCV", "PorteCV verification"),
    description: tx(
      "Ce que l'école a certifié sur ce PorteCV, quand et par qui.",
      "What the school certified on this PorteCV, when and by whom."
    ),
    noindex: true,
  });

  useEffect(() => {
    let cancelled = false;
    if (!isUUID(studentId)) {
      setState({ status: "not_found" });
      return;
    }
    setState({ status: "loading" });
    publicVerification(studentId)
      .then((data) => { if (!cancelled) setState(data ? { status: "ready", data } : { status: "not_found" }); })
      .catch((err: Error & { code?: string }) => {
        if (cancelled) return;
        // Base pas encore mise à jour : la vérification n'est pas encore disponible (pas un problème de connexion)
        if (isMissingSchema(err)) { setState({ status: "error", message: "unavailable" }); return; }
        setState({ status: "error", message: err.message });
        toast({ title: tx("Vérification impossible", "Verification failed"), description: err.message, variant: "destructive" });
      });
    return () => { cancelled = true; };
    // tx et toast changent d'identité à chaque rendu : on ne relance que sur l'ID ou un nouvel essai
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId, attempt]);

  const locale = language === "en" ? "en-GB" : "fr-FR";
  const fmtDate = (iso: string | null) =>
    iso ? new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" }) : null;
  const fmtDateTime = (iso: string) =>
    new Date(iso).toLocaleString(locale, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const typeLabel = (type: string) =>
    ({ portecv: "PorteCV", academic: tx("Académique", "Academic") } as Record<string, string>)[type] ?? type;

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="border-b">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2" aria-label={tx("Accueil PorteCV", "PorteCV home")}>
            <LogoMark className="h-7" />
            <Wordmark className="text-lg" />
          </Link>
          <LanguageToggle />
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 py-6 md:py-10">
        {state.status === "loading" && (
          <div className="space-y-4" aria-busy="true" aria-label={tx("Chargement", "Loading")}>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}

        {state.status === "not_found" && (
          <div className="space-y-4 py-10">
            <h1 className="text-xl font-semibold">{tx("Aucun PorteCV publié pour ce lien", "No published PorteCV for this link")}</h1>
            <p className="text-sm text-muted-foreground">
              {tx(
                "Le lien est peut-être incomplet, ou l'étudiant n'a pas encore publié son PorteCV.",
                "The link may be incomplete, or the student has not published their PorteCV yet."
              )}
            </p>
            <Button asChild variant="outline" size="sm"><Link to="/">{tx("Retour à l'accueil", "Back to home")}</Link></Button>
          </div>
        )}

        {state.status === "error" && (
          <div className="space-y-4 py-10">
            <h1 className="text-xl font-semibold">{tx("La vérification n'a pas abouti", "Verification could not be completed")}</h1>
            <p className="text-sm text-muted-foreground">
              {state.message === "unavailable"
                ? tx("La vérification en ligne n'est pas encore activée. Contactez l'école du candidat pour confirmer son diplôme.", "Online verification isn't enabled yet. Contact the candidate's school to confirm their diploma.")
                : tx("Vérifiez votre connexion puis réessayez.", "Check your connection and try again.")}
            </p>
            <Button size="sm" onClick={() => setAttempt((a) => a + 1)} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              {tx("Réessayer", "Try again")}
            </Button>
          </div>
        )}

        {state.status === "ready" && (() => {
          const d = state.data;
          const certified = d.certifications.length > 0 || d.portecv_status === "certified";
          return (
            <article className="space-y-6">
              {/* Verdict */}
              <section
                className={`rounded-lg border p-4 ${certified ? "border-primary/40 bg-primary/5" : "bg-muted/40"}`}
                aria-live="polite"
              >
                <p className="flex items-start gap-2 text-lg font-semibold leading-snug">
                  {certified ? (
                    <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  ) : (
                    <CircleDashed className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  )}
                  <span>
                    {certified
                      ? d.school
                        ? tx(`Certifié par ${d.school.name}`, `Certified by ${d.school.name}`)
                        : tx("Certifié par l'école", "Certified by the school")
                      : tx("PorteCV publié, pas encore certifié par l'école", "PorteCV published, not yet certified by the school")}
                  </span>
                </p>
                <p className="mt-2 text-xs text-muted-foreground tabular-nums">
                  {tx(`Vérifié le ${fmtDateTime(d.checked_at)}`, `Checked on ${fmtDateTime(d.checked_at)}`)}
                </p>
              </section>

              {/* Étudiant */}
              <section className="space-y-2">
                <h1 className="text-2xl font-semibold tracking-tight">{d.name || tx("Étudiant", "Student")}</h1>
                {(d.level || d.field_of_study) && (
                  <p className="text-sm text-muted-foreground">{[d.level, d.field_of_study].filter(Boolean).join(" · ")}</p>
                )}
                {d.school && (
                  <div className="flex items-center gap-3 pt-1">
                    {d.school.logo_url ? (
                      <img src={d.school.logo_url} alt="" width={32} height={32} loading="lazy" className="h-8 w-8 rounded object-contain" />
                    ) : (
                      <GraduationCap className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                    )}
                    <div className="text-sm">
                      <p className="font-medium">{d.school.name}{d.school.city ? `, ${d.school.city}` : ""}</p>
                      {d.school.verified && (
                        <p className="text-xs text-muted-foreground">{tx("École vérifiée par PorteCV", "School verified by PorteCV")}</p>
                      )}
                    </div>
                  </div>
                )}
                {d.pnpe_registered && (
                  <Badge variant="outline" className="mt-1">{tx("Inscrit au PNPE", "Registered with the PNPE")}</Badge>
                )}
              </section>

              {/* Éléments certifiés */}
              <section className="space-y-3">
                <h2 className="text-base font-semibold">{tx("Ce que l'école a certifié", "What the school certified")}</h2>
                {d.certifications.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    {tx(
                      "Aucun élément certifié pour l'instant. Le contenu du PorteCV est déclaré par l'étudiant.",
                      "Nothing certified yet. The PorteCV content is self-declared by the student."
                    )}
                  </p>
                ) : (
                  <ul className="divide-y rounded-lg border">
                    {d.certifications.map((c, i) => (
                      <li key={`${c.badge_id ?? c.title}-${i}`} className="space-y-1 p-3">
                        <p className="flex items-start gap-2 text-sm font-medium">
                          <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                          {c.title}
                        </p>
                        <p className="pl-6 text-xs text-muted-foreground tabular-nums">
                          {[
                            typeLabel(c.type),
                            fmtDate(c.validated_at) && tx(`le ${fmtDate(c.validated_at)}`, `on ${fmtDate(c.validated_at)}`),
                            c.validated_by && tx(`validé par ${c.validated_by}`, `validated by ${c.validated_by}`),
                          ].filter(Boolean).join(" · ")}
                        </p>
                        {c.badge_id && (
                          <p className="pl-6 text-xs text-muted-foreground">
                            {tx("Badge", "Badge")} <code className="break-all rounded bg-muted px-1 py-0.5">{c.badge_id}</code>
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <Button asChild size="lg" className="w-full gap-2 sm:w-auto">
                <Link to={`/portecv/${d.student_id}`}>
                  <ExternalLink className="h-4 w-4" />
                  {tx("Voir le PorteCV complet", "View full PorteCV")}
                </Link>
              </Button>

              {/* Explication honnête */}
              <section className="rounded-lg border p-4 text-sm text-muted-foreground">
                <h2 className="mb-1 text-sm font-semibold text-foreground">{tx("Que veut dire « certifié par l'école » ?", "What does \"certified by the school\" mean?")}</h2>
                <p>
                  {tx(
                    "Un responsable de l'école a examiné les pièces fournies par l'étudiant (relevés, attestations, travaux) et a confirmé chaque élément listé ci-dessus dans PorteCV. PorteCV n'émet pas de diplôme. Pour une décision importante, contactez directement l'école pour une double vérification.",
                    "A school official reviewed the evidence provided by the student (transcripts, certificates, work) and confirmed each item listed above in PorteCV. PorteCV does not issue diplomas. For an important decision, contact the school directly to double-check."
                  )}
                </p>
              </section>
            </article>
          );
        })()}
      </main>
    </div>
  );
};

export default Verify;
