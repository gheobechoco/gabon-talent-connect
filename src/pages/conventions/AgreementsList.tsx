/**
 * /conventions : conventions de stage et contrats de l'utilisateur (étudiant, entreprise ou école).
 * Les conventions à signer par l'utilisateur passent en premier.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, FilePlus2, FileSignature, Loader2, PenLine } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { AGREEMENT_KINDS, listMyAgreements, type Agreement, type AgreementStatus } from "@/lib/agreements";
import { formatDate, isSchemaError, needsMySignature } from "@/lib/agreementsUi";
import { AgreementStatusBadge, SchemaNotice } from "@/components/conventions/AgreementBits";

type Filter = "all" | "to_sign" | AgreementStatus;

const AgreementsList = () => {
  const tx = useTx();
  const { toast } = useToast();
  const { primaryRole } = useAuth();
  const [items, setItems] = useState<Agreement[] | null>(null);
  const [missing, setMissing] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const locale = tx("fr-FR", "en-GB");
  const canCreate = primaryRole === "recruiter" || primaryRole === "school";

  const load = useCallback(async () => {
    try {
      setItems(await listMyAgreements());
    } catch (e) {
      if (isSchemaError(e)) setMissing(true);
      else toast({ title: tx("Chargement impossible", "Could not load"), description: e instanceof Error ? e.message : String(e), variant: "destructive" });
      setItems([]);
    }
  }, [toast, tx]);

  useEffect(() => { load(); }, [load]);

  const sorted = useMemo(() => {
    const list = [...(items ?? [])];
    // À signer d'abord, puis l'ordre renvoyé par la base (date de début décroissante)
    return list.sort((a, b) => Number(needsMySignature(b)) - Number(needsMySignature(a)));
  }, [items]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: sorted.length, to_sign: 0 };
    sorted.forEach((a) => {
      c[a.status] = (c[a.status] || 0) + 1;
      if (needsMySignature(a)) c.to_sign += 1;
    });
    return c;
  }, [sorted]);

  const visible = sorted.filter((a) => filter === "all" ? true : filter === "to_sign" ? needsMySignature(a) : a.status === filter);

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: tx("Toutes", "All") },
    { key: "to_sign", label: tx("À signer", "To sign") },
    { key: "pending_signatures", label: tx("En attente", "Pending") },
    { key: "signed", label: tx("Signées", "Signed") },
    { key: "completed", label: tx("Terminées", "Completed") },
    { key: "cancelled", label: tx("Annulées", "Cancelled") },
  ];

  const emptyText =
    primaryRole === "student"
      ? tx("Quand votre entreprise d'accueil ou votre école prépare votre convention de stage, elle apparaît ici. Vous la relisez et vous la signez en ligne.", "When your host company or your school prepares your internship agreement, it shows up here. You read it and sign it online.")
      : primaryRole === "school"
        ? tx("L'entreprise d'accueil crée la convention, l'école la relit et la signe. Les trois signatures sont horodatées et la convention s'imprime en PDF.", "The host company creates the agreement, the school reviews and signs it. All three signatures are timestamped and the agreement prints to PDF.")
        : tx("Préparez la convention de stage ou le contrat d'apprentissage d'un candidat retenu. L'étudiant et son école signent en ligne, et la convention rejoint votre registre des stagiaires.", "Prepare the internship agreement or apprenticeship contract of a selected candidate. The student and their school sign online, and the agreement joins your intern register.");

  return (
    <PageShell
      app
      noindex
      docTitle={tx("Conventions", "Agreements")}
      title={tx("Conventions de stage", "Internship agreements")}
      subtitle={tx("Convention à trois signataires : école, entreprise et étudiant (Code du travail, Art. 118 à 120).", "Three-party agreement: school, company and student (Labour Code, Art. 118 to 120).")}
      actions={canCreate ? (
        <Button asChild size="lg" className="min-h-11 sm:min-h-0">
          <Link to="/conventions/nouvelle"><FilePlus2 className="mr-1.5 h-4 w-4" aria-hidden />{tx("Nouvelle convention", "New agreement")}</Link>
        </Button>
      ) : undefined}
    >
      <div className="mx-auto max-w-3xl">
        {missing ? <SchemaNotice /> : items === null ? (
          <div className="flex justify-center py-16" role="status" aria-label={tx("Chargement", "Loading")}><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : items.length === 0 ? (
          <div className="rounded-lg border bg-card p-6 text-center">
            <FileSignature className="mx-auto h-5 w-5 text-muted-foreground" aria-hidden />
            <p className="mt-3 font-medium">{tx("Aucune convention pour l'instant", "No agreement yet")}</p>
            <p className="mx-auto mt-1 max-w-lg text-sm text-muted-foreground">{emptyText}</p>
            {primaryRole === "recruiter" && (
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Button asChild size="sm"><Link to="/conventions/nouvelle">{tx("Nouvelle convention", "New agreement")}</Link></Button>
                <Button asChild size="sm" variant="outline"><Link to="/recruiter/applications">{tx("Voir les candidatures", "See applications")}</Link></Button>
              </div>
            )}
            {primaryRole === "student" && (
              <Button asChild size="sm" variant="outline" className="mt-4"><Link to="/jobs">{tx("Voir les offres", "Browse jobs")}</Link></Button>
            )}
          </div>
        ) : (
          <>
            <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label={tx("Filtrer par statut", "Filter by status")}>
              {filters.map((f) => (
                <Button
                  key={f.key}
                  size="sm"
                  variant={filter === f.key ? "default" : "outline"}
                  aria-pressed={filter === f.key}
                  onClick={() => setFilter(f.key)}
                  className="flex-none"
                >
                  {f.label}<span className="ml-1.5 tabular-nums opacity-80">{counts[f.key] ?? 0}</span>
                </Button>
              ))}
            </div>

            {visible.length === 0 ? (
              <p className="rounded-lg border bg-card p-6 text-center text-sm text-muted-foreground">{tx("Aucune convention avec ce statut.", "No agreement with this status.")}</p>
            ) : (
              <ul className="divide-y rounded-lg border bg-card">
                {visible.map((a) => {
                  const toSign = needsMySignature(a);
                  const kind = AGREEMENT_KINDS[a.kind];
                  const other = a.my_role === "student" ? a.company_name : [a.student_name, a.my_role === "school" ? a.company_name : a.school_name].filter(Boolean).join(" · ");
                  return (
                    <li key={a.id}>
                      <Link to={`/conventions/${a.id}`} className="flex min-h-11 items-start gap-3 p-4 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-medium">{a.title}</p>
                            <AgreementStatusBadge status={a.status} />
                            {toSign && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                                <PenLine className="h-3 w-3" aria-hidden />{tx("À signer", "To sign")}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-sm text-muted-foreground">{other || "—"}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {kind ? tx(kind.fr, kind.en) : a.kind} · <span className="tabular-nums">{formatDate(a.start_date, locale)} → {formatDate(a.end_date, locale)}</span>
                          </p>
                        </div>
                        <ChevronRight className="mt-1 h-4 w-4 flex-none text-muted-foreground" aria-hidden />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </PageShell>
  );
};

export default AgreementsList;
