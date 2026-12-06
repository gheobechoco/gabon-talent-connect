/**
 * /conventions/:id : convention complète, présentée comme un document imprimable,
 * avec signature électronique simple (horodatage + nom du signataire, côté base : sign_agreement).
 */
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Ban, Loader2, PenLine, Pencil, Printer } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { AGREEMENT_KINDS, cancelAgreement, getAgreement, signAgreement, type Agreement, type AgreementRole } from "@/lib/agreements";
import { formatDate, formatDateTime, formatFcfa, isSchemaError, needsMySignature, signedAt, signerOf } from "@/lib/agreementsUi";
import { AgreementStatusBadge, PrintStyles, SchemaNotice } from "@/components/conventions/AgreementBits";

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="break-inside-avoid border-t pt-4">
    <h2 className="mb-2 text-base font-semibold">{title}</h2>
    <div className="space-y-1 text-sm">{children}</div>
  </section>
);

const Row = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="grid gap-0.5 sm:grid-cols-[12rem_1fr] sm:gap-3">
    <dt className="text-muted-foreground">{label}</dt>
    <dd>{value}</dd>
  </div>
);

const AgreementDetail = () => {
  const { id } = useParams<{ id: string }>();
  const tx = useTx();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const locale = tx("fr-FR", "en-GB");
  const [a, setA] = useState<Agreement | null | undefined>(undefined);
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState<"sign" | "cancel" | null>(null);
  const [confirm, setConfirm] = useState<"sign" | "cancel" | "edit" | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      setA(await getAgreement(id));
    } catch (e) {
      if (isSchemaError(e)) setMissing(true);
      else toast({ title: tx("Chargement impossible", "Could not load"), description: e instanceof Error ? e.message : String(e), variant: "destructive" });
      setA(null);
    }
  }, [id, toast, tx]);

  useEffect(() => { load(); }, [load]);

  const doSign = async () => {
    if (!a) return;
    setBusy("sign");
    try {
      const status = await signAgreement(a.id);
      toast({
        title: tx("Signature enregistrée", "Signature recorded"),
        description: status === "signed" ? tx("Les trois parties ont signé. La convention est en vigueur.", "All three parties have signed. The agreement is in force.") : tx("Les autres parties sont attendues.", "Waiting for the other parties."),
      });
      await load();
    } catch (e) {
      toast({ title: tx("Signature impossible", "Could not sign"), description: e instanceof Error ? e.message : String(e), variant: "destructive" });
    } finally {
      setBusy(null);
      setConfirm(null);
    }
  };

  const doCancel = async () => {
    if (!a) return;
    setBusy("cancel");
    try {
      await cancelAgreement(a.id);
      toast({ title: tx("Convention annulée", "Agreement cancelled") });
      await load();
    } catch (e) {
      toast({ title: tx("Annulation impossible", "Could not cancel"), description: e instanceof Error ? e.message : String(e), variant: "destructive" });
    } finally {
      setBusy(null);
      setConfirm(null);
    }
  };

  const back = (
    <Button asChild variant="ghost" size="sm" className="-ml-2">
      <Link to="/conventions"><ArrowLeft className="mr-1.5 h-4 w-4" aria-hidden />{tx("Mes conventions", "My agreements")}</Link>
    </Button>
  );

  const kind = a ? AGREEMENT_KINDS[a.kind] : null;
  const pageTitle = a?.title || tx("Convention", "Agreement");

  const body = () => {
    if (missing) return <SchemaNotice />;
    if (a === undefined) return <div className="flex justify-center py-16" role="status" aria-label={tx("Chargement", "Loading")}><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
    if (a === null) {
      return (
        <div className="rounded-lg border bg-card p-6 text-center">
          <p className="font-medium">{tx("Convention introuvable", "Agreement not found")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{tx("Elle n'existe pas ou vous n'en êtes pas signataire.", "It does not exist or you are not a party to it.")}</p>
          <Button asChild size="sm" variant="outline" className="mt-4"><Link to="/conventions">{tx("Mes conventions", "My agreements")}</Link></Button>
        </div>
      );
    }

    const open = a.status === "draft" || a.status === "pending_signatures";
    const manager = a.my_role === "company" || a.my_role === "school";
    const canSign = needsMySignature(a);
    const canEdit = manager && open;
    const canCancel = manager && a.status !== "cancelled" && a.status !== "completed";
    const anySigned = !!(a.student_signed_at || a.company_signed_at || a.school_signed_at);
    const myName = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") || profile?.email || "";

    const parties: { role: AgreementRole; label: string; who: string | null }[] = [
      { role: "school", label: tx("L'établissement", "The school"), who: a.school_name },
      { role: "company", label: tx("L'entreprise d'accueil", "The host company"), who: a.company_name },
      { role: "student", label: tx("L'étudiant(e)", "The student"), who: a.student_name },
    ];

    return (
      <>
        <PrintStyles />
        {/* Actions (masquées à l'impression) */}
        <div className="mb-4 flex flex-wrap items-center gap-2 print:hidden">
          {canSign && (
            <Button size="lg" onClick={() => setConfirm("sign")} disabled={!!busy} className="min-h-11 sm:min-h-0">
              <PenLine className="mr-1.5 h-4 w-4" aria-hidden />{tx("Signer", "Sign")}
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={() => window.print()} className="min-h-11 sm:min-h-8">
            <Printer className="mr-1.5 h-4 w-4" aria-hidden />{tx("Imprimer / PDF", "Print / PDF")}
          </Button>
          {canEdit && (
            <Button size="sm" variant="outline" onClick={() => (anySigned ? setConfirm("edit") : navigate(`/conventions/nouvelle?edit=${a.id}`))} className="min-h-11 sm:min-h-8">
              <Pencil className="mr-1.5 h-4 w-4" aria-hidden />{tx("Modifier", "Edit")}
            </Button>
          )}
          {canCancel && (
            <Button size="sm" variant="ghost" onClick={() => setConfirm("cancel")} disabled={!!busy} className="min-h-11 text-destructive hover:text-destructive sm:min-h-8">
              <Ban className="mr-1.5 h-4 w-4" aria-hidden />{tx("Annuler la convention", "Cancel agreement")}
            </Button>
          )}
        </div>

        {/* Document */}
        <article id="print-area" className="space-y-5 rounded-lg border bg-card p-5 sm:p-8" aria-labelledby="agreement-title">
          <div className="space-y-2 text-center">
            <p className="text-sm text-muted-foreground">{tx("République gabonaise", "Gabonese Republic")}</p>
            <h2 id="agreement-title" className="text-xl font-semibold sm:text-2xl">{kind ? tx(kind.fr, kind.en) : a.kind}</h2>
            <p className="text-sm text-muted-foreground">{kind?.law}</p>
            <div className="flex justify-center"><AgreementStatusBadge status={a.status} /></div>
            <p className="text-xs text-muted-foreground tabular-nums">{tx("Référence", "Reference")} : {a.id.slice(0, 8).toUpperCase()} · {tx("créée le", "created on")} {formatDate(a.created_at, locale)}</p>
          </div>

          <Section title={tx("Entre les parties", "Between the parties")}>
            <dl className="space-y-3">
              <div>
                <dt className="font-medium">{tx("L'établissement d'enseignement", "The educational institution")}</dt>
                <dd className="text-muted-foreground">{a.school_name ? [a.school_name, a.school_city].filter(Boolean).join(", ") : tx("Non renseigné", "Not specified")}</dd>
              </div>
              <div>
                <dt className="font-medium">{tx("L'entreprise d'accueil", "The host company")}</dt>
                <dd className="text-muted-foreground">
                  {[a.company_name, a.company_city].filter(Boolean).join(", ")}
                  {(a.company_rccm || a.company_nif) && (
                    <span className="block tabular-nums">{[a.company_rccm && `RCCM ${a.company_rccm}`, a.company_nif && `NIF ${a.company_nif}`].filter(Boolean).join(" · ")}</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="font-medium">{tx("L'étudiant(e)", "The student")}</dt>
                <dd className="text-muted-foreground">
                  {a.student_name || tx("Nom non renseigné", "Name not provided")}
                  {(a.student_level || a.student_field) && <span className="block">{[a.student_level, a.student_field].filter(Boolean).join(" · ")}</span>}
                  {a.student_pnpe && <span className="block tabular-nums">{tx("N° PNPE", "PNPE no.")} {a.student_pnpe}</span>}
                </dd>
              </div>
            </dl>
          </Section>

          <Section title={tx("Objet et missions", "Purpose and tasks")}>
            <p className="font-medium">{a.title}</p>
            {a.missions ? <p className="whitespace-pre-line">{a.missions}</p> : <p className="text-muted-foreground">{tx("Missions non détaillées.", "Tasks not detailed.")}</p>}
          </Section>

          <Section title={tx("Durée, horaires et lieu", "Duration, hours and place")}>
            <dl className="space-y-1">
              <Row label={tx("Période", "Period")} value={<span className="tabular-nums">{tx("du", "from")} {formatDate(a.start_date, locale)} {tx("au", "to")} {formatDate(a.end_date, locale)}</span>} />
              <Row label={tx("Horaire hebdomadaire", "Weekly hours")} value={a.weekly_hours ? <span className="tabular-nums">{a.weekly_hours} h</span> : tx("Non précisé", "Not specified")} />
              <Row label={tx("Lieu", "Place")} value={a.location || a.company_city || tx("Non précisé", "Not specified")} />
            </dl>
          </Section>

          <Section title={tx("Encadrement", "Supervision")}>
            <dl className="space-y-1">
              <Row label={tx("Tuteur en entreprise", "Company tutor")} value={a.company_tutor || tx("Non désigné", "Not appointed")} />
              <Row label={tx("Référent à l'école", "School referent")} value={a.school_referent || tx("Non désigné", "Not appointed")} />
            </dl>
          </Section>

          <Section title={tx("Allocation et protection sociale", "Allowance and social cover")}>
            <dl className="space-y-1">
              <Row
                label={tx("Allocation mensuelle", "Monthly allowance")}
                value={a.allowance_fcfa != null && a.allowance_fcfa > 0 ? <span className="tabular-nums">{formatFcfa(a.allowance_fcfa, locale)}</span> : tx("Aucune", "None")}
              />
              <Row
                label={tx("Affiliation CNSS", "CNSS cover")}
                value={a.cnss_affiliation
                  ? tx("Oui, l'entreprise affilie le stagiaire aux risques professionnels (Art. 119)", "Yes, the company covers the intern for occupational risks (Art. 119)")
                  : tx("Non indiquée", "Not stated")}
              />
            </dl>
          </Section>

          <Section title={tx("Mentions légales", "Legal notes")}>
            <ul className="list-disc space-y-1 pl-5">
              <li>{tx("Cadre légal", "Legal basis")} : {kind?.law}.</li>
              {(a.kind === "stage_academique" || a.kind === "stage_insertion") && (
                <>
                  <li>{tx("Le stage est matérialisé par la présente convention (Art. 118 et 119).", "The internship is formalised by this agreement (Art. 118 and 119).")}</li>
                  <li>{tx("L'allocation de stage est facultative et assimilée à des frais professionnels (Art. 120).", "The internship allowance is optional and treated as professional expenses (Art. 120).")}</li>
                </>
              )}
              {a.kind === "apprentissage" && (
                <>
                  <li>{tx("Contrat à faire viser par les services du Ministère du Travail et l'ANFEP (Art. 103).", "Contract to be approved by the Ministry of Labour and ANFEP (Art. 103).")}</li>
                  <li>{tx("Durée de 6 mois à 2 ans (Art. 104). Allocation d'au moins 50 % du SMIG les 6 premiers mois (Art. 110).", "Duration of 6 months to 2 years (Art. 104). Allowance of at least 50% of the SMIG for the first 6 months (Art. 110).")}</li>
                  <li>{tx("La fin du contrat est notifiée à l'ANFEP et à l'inspection du travail (Art. 112).", "The end of the contract is notified to ANFEP and the labour inspectorate (Art. 112).")}</li>
                </>
              )}
              {a.kind === "professionnalisation" && (
                <li>{tx("Contrat à déposer auprès de l'organisme national de l'emploi (Art. 126 à 130).", "Contract to be filed with the national employment agency (Art. 126 to 130).")}</li>
              )}
              <li>{tx("Signature électronique simple : chaque partie signe depuis son compte PorteCV. La date, l'heure et le nom du signataire sont enregistrés. Toute modification du contenu annule les signatures.", "Simple electronic signature: each party signs from their PorteCV account. Date, time and signer name are recorded. Any change to the content voids the signatures.")}</li>
            </ul>
          </Section>

          <section className="break-inside-avoid border-t pt-4" aria-labelledby="sig-title">
            <h2 id="sig-title" className="mb-3 text-base font-semibold">{tx("Signatures", "Signatures")}</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {parties.map((p) => {
                const at = signedAt(a, p.role);
                const by = signerOf(a, p.role);
                const notRequired = p.role === "school" && !a.school_id;
                return (
                  <div key={p.role} className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground">{p.label}</p>
                    <p className="text-sm font-medium">{p.who || "—"}</p>
                    {notRequired ? (
                      <p className="mt-2 text-sm text-muted-foreground">{tx("Sans école rattachée", "No school attached")}</p>
                    ) : at ? (
                      <p className="mt-2 text-sm">
                        {tx("Signé par", "Signed by")} {by || "—"}
                        <span className="block text-xs text-muted-foreground tabular-nums">{tx("le", "on")} {formatDateTime(at, locale)}</span>
                      </p>
                    ) : (
                      <p className="mt-2 text-sm text-muted-foreground">{a.status === "cancelled" ? tx("Non signé", "Not signed") : tx("En attente", "Pending")}</p>
                    )}
                    {a.my_role === p.role && <p className="mt-1 text-xs text-primary print:hidden">{tx("Vous", "You")}</p>}
                  </div>
                );
              })}
            </div>
          </section>
        </article>

        <AlertDialog open={confirm === "sign"} onOpenChange={(o) => !o && setConfirm(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{tx("Signer cette convention ?", "Sign this agreement?")}</AlertDialogTitle>
              <AlertDialogDescription>
                {tx(
                  `Vous signez électroniquement « ${a.title} » au nom de ${myName || "votre compte"}. La date, l'heure et votre nom sont enregistrés et visibles par les trois parties.`,
                  `You are signing “${a.title}” electronically as ${myName || "your account"}. The date, time and your name are recorded and visible to all three parties.`,
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={busy === "sign"}>{tx("Retour", "Back")}</AlertDialogCancel>
              <AlertDialogAction onClick={(e) => { e.preventDefault(); doSign(); }} disabled={busy === "sign"}>
                {busy === "sign" && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden />}{tx("Je signe", "I sign")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={confirm === "edit"} onOpenChange={(o) => !o && setConfirm(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{tx("Modifier la convention ?", "Edit the agreement?")}</AlertDialogTitle>
              <AlertDialogDescription>{tx("Des signatures ont déjà été posées. Si vous changez le contenu, elles seront effacées et chaque partie devra signer à nouveau.", "Some parties have already signed. If you change the content, their signatures are cleared and everyone must sign again.")}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{tx("Retour", "Back")}</AlertDialogCancel>
              <AlertDialogAction onClick={() => navigate(`/conventions/nouvelle?edit=${a.id}`)}>{tx("Modifier", "Edit")}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={confirm === "cancel"} onOpenChange={(o) => !o && setConfirm(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{tx("Annuler la convention ?", "Cancel the agreement?")}</AlertDialogTitle>
              <AlertDialogDescription>{tx("La convention passe au statut « Annulée » pour les trois parties. Elle ne pourra plus être signée ni modifiée.", "The agreement becomes “Cancelled” for all three parties. It can no longer be signed or edited.")}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={busy === "cancel"}>{tx("Retour", "Back")}</AlertDialogCancel>
              <AlertDialogAction onClick={(e) => { e.preventDefault(); doCancel(); }} disabled={busy === "cancel"} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                {busy === "cancel" && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden />}{tx("Annuler la convention", "Cancel agreement")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    );
  };

  return (
    <PageShell app noindex narrow docTitle={pageTitle} title={pageTitle} eyebrow={back}>
      <div className="mx-auto max-w-3xl">{body()}</div>
    </PageShell>
  );
};

export default AgreementDetail;
