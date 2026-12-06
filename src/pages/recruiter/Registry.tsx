/**
 * /recruiter/registre : registre des stagiaires et apprentis de l'entreprise (conventions signées),
 * suivi du quota légal de 5 % (Code du travail, Art. 99 et 128), export CSV et impression.
 */
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Download, FilePlus2, Loader2, Printer, Save } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTx } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { db, isMissingSchema } from "@/lib/db";
import { AGREEMENT_KINDS, AGREEMENT_STATUS, apprenticeQuota, companyRegistry, type CompanyRegistry } from "@/lib/agreements";
import { downloadCsv, formatDate, isSchemaError } from "@/lib/agreementsUi";
import { AgreementStatusBadge, PrintStyles, SchemaNotice } from "@/components/conventions/AgreementBits";

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 5 }, (_, i) => CURRENT_YEAR - i);

const Registry = () => {
  const tx = useTx();
  const { toast } = useToast();
  const locale = tx("fr-FR", "en-GB");
  const [year, setYear] = useState<string>(String(CURRENT_YEAR));
  const [data, setData] = useState<CompanyRegistry | null | undefined>(undefined);
  const [missing, setMissing] = useState(false);
  const [headcount, setHeadcount] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setData(undefined);
    try {
      const r = await companyRegistry(year === "all" ? undefined : Number(year));
      setData(r);
      setHeadcount(r?.company?.headcount != null ? String(r.company.headcount) : "");
    } catch (e) {
      if (isSchemaError(e)) setMissing(true);
      else toast({ title: tx("Chargement impossible", "Could not load"), description: e instanceof Error ? e.message : String(e), variant: "destructive" });
      setData(null);
    }
  }, [year, toast, tx]);

  useEffect(() => { load(); }, [load]);

  const company = data?.company ?? null;
  const savedHeadcount = company?.headcount ?? null;
  const quota = apprenticeQuota(savedHeadcount);
  const rows = data?.rows ?? [];

  const saveHeadcount = async () => {
    if (!company) return;
    const n = headcount.trim() === "" ? null : Number(headcount);
    if (n !== null && (!Number.isInteger(n) || n < 0)) {
      return toast({ title: tx("Effectif invalide", "Invalid headcount"), description: tx("Nombre entier de salariés.", "Whole number of employees."), variant: "destructive" });
    }
    setSaving(true);
    const { error } = await db.from("companies").update({ headcount: n }).eq("id", company.id);
    setSaving(false);
    if (error) {
      if (isMissingSchema(error)) return setMissing(true);
      return toast({ title: tx("Enregistrement impossible", "Could not save"), description: error.message, variant: "destructive" });
    }
    toast({ title: tx("Effectif enregistré", "Headcount saved") });
    setData((d) => (d && d.company ? { ...d, company: { ...d.company, headcount: n } } : d));
  };

  const exportCsv = () => {
    const kindFr = (k: keyof typeof AGREEMENT_KINDS) => AGREEMENT_KINDS[k]?.fr ?? k;
    downloadCsv(
      `registre-stagiaires-${year === "all" ? "tout" : year}.csv`,
      ["Type de contrat", "Intitulé", "Stagiaire ou apprenti", "École", "Début", "Fin", "Allocation mensuelle (FCFA)", "Affiliation CNSS", "Statut"],
      rows.map((r) => [
        kindFr(r.kind), r.title, r.student_name ?? "", r.school_name ?? "",
        formatDate(r.start_date, "fr-FR"), formatDate(r.end_date, "fr-FR"),
        r.allowance_fcfa ?? "", r.cnss_affiliation ? "Oui" : "Non", AGREEMENT_STATUS[r.status]?.fr ?? r.status,
      ]),
    );
  };

  const yearLabel = year === "all" ? tx("toutes années", "all years") : year;

  const body = () => {
    if (missing) return <SchemaNotice />;
    if (data === undefined) return <div className="flex justify-center py-16" role="status" aria-label={tx("Chargement", "Loading")}><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
    if (!company) {
      return (
        <div className="rounded-lg border bg-card p-6 text-center">
          <p className="font-medium">{tx("Aucune entreprise reliée à votre compte", "No company linked to your account")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{tx("Complétez la fiche de votre entreprise pour tenir le registre.", "Complete your company profile to keep the register.")}</p>
          <Button asChild size="sm" variant="outline" className="mt-4"><Link to="/recruiter/entreprise">{tx("Ma fiche entreprise", "My company profile")}</Link></Button>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <PrintStyles />

        {/* Effectif et quota */}
        <section className="space-y-4 rounded-lg border bg-card p-4 sm:p-5 print:hidden" aria-labelledby="quota-title">
          <h2 id="quota-title" className="text-base font-semibold">{tx("Effectif et quota d'apprentis", "Headcount and apprentice quota")}</h2>
          <div className="flex flex-wrap items-end gap-2">
            <div className="space-y-1.5">
              <Label htmlFor="headcount">{tx("Nombre de salariés", "Number of employees")}</Label>
              <Input id="headcount" type="number" inputMode="numeric" min={0} value={headcount} onChange={(e) => setHeadcount(e.target.value)} className="w-40 tabular-nums" placeholder={company.employee_count ?? ""} />
            </div>
            <Button onClick={saveHeadcount} disabled={saving || headcount === (savedHeadcount != null ? String(savedHeadcount) : "")}>
              {saving ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden /> : <Save className="mr-1.5 h-4 w-4" aria-hidden />}{tx("Enregistrer", "Save")}
            </Button>
          </div>
          {savedHeadcount == null ? (
            <p className="text-sm text-muted-foreground">{tx("Indiquez votre effectif salarié exact pour calculer le quota légal.", "Enter your exact headcount to compute the legal quota.")}</p>
          ) : quota > 0 ? (
            <dl className="divide-y rounded-md border text-sm">
              <div className="flex items-start justify-between gap-3 p-3">
                <dt>{tx(
                  `Quota légal : ${quota} apprentis ou contrats de professionnalisation (5 % de l'effectif, entreprises de plus de 20 salariés, Art. 99 et 128)`,
                  `Legal quota: ${quota} apprentices or professionalisation contracts (5% of headcount, companies with more than 20 employees, Art. 99 and 128)`,
                )}</dt>
                <dd className="font-semibold tabular-nums">{quota}</dd>
              </div>
              <div className="flex items-start justify-between gap-3 p-3">
                <dt>{tx("Apprentis et contrats de professionnalisation en cours aujourd'hui (conventions signées sur PorteCV)", "Apprentices and professionalisation contracts active today (agreements signed on PorteCV)")}</dt>
                <dd className="font-semibold tabular-nums">{data?.active_apprentices ?? 0}</dd>
              </div>
              <div className="p-3 text-muted-foreground">
                {(data?.active_apprentices ?? 0) >= quota
                  ? tx("Le nombre enregistré sur PorteCV atteint le quota.", "The number recorded on PorteCV meets the quota.")
                  : tx(`Il manque ${quota - (data?.active_apprentices ?? 0)} contrat(s) enregistré(s) sur PorteCV pour atteindre le quota. Les contrats signés hors PorteCV ne sont pas comptés ici.`, `${quota - (data?.active_apprentices ?? 0)} contract(s) recorded on PorteCV are missing to meet the quota. Contracts signed outside PorteCV are not counted here.`)}
              </div>
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">{tx("Avec 20 salariés ou moins, la loi n'impose pas de quota d'apprentis (Art. 99).", "With 20 employees or fewer, the law sets no apprentice quota (Art. 99).")}</p>
          )}
          <p className="text-xs text-muted-foreground">{tx("Le quota s'applique aux entreprises installées depuis au moins 3 ans. Ce calcul est indicatif et ne remplace pas l'avis de l'inspection du travail ou de l'ANFEP.", "The quota applies to companies established for at least 3 years. This calculation is indicative and does not replace advice from the labour inspectorate or ANFEP.")}</p>
        </section>

        {/* Registre */}
        <section className="space-y-3" aria-labelledby="registry-title">
          <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
            <div className="flex items-center gap-2">
              <Label htmlFor="year" className="text-sm">{tx("Année", "Year")}</Label>
              <Select value={year} onValueChange={setYear}>
                <SelectTrigger id="year" className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {YEARS.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
                  <SelectItem value="all">{tx("Toutes les années", "All years")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={exportCsv} disabled={rows.length === 0} className="min-h-11 sm:min-h-8">
                <Download className="mr-1.5 h-4 w-4" aria-hidden />{tx("Exporter CSV", "Export CSV")}
              </Button>
              <Button size="sm" variant="outline" onClick={() => window.print()} disabled={rows.length === 0} className="min-h-11 sm:min-h-8">
                <Printer className="mr-1.5 h-4 w-4" aria-hidden />{tx("Imprimer", "Print")}
              </Button>
            </div>
          </div>

          <div id="print-area" className="space-y-3">
            <div>
              <h2 id="registry-title" className="text-base font-semibold">{tx("Registre des stagiaires et apprentis", "Register of interns and apprentices")} · {company.name} · <span className="tabular-nums">{yearLabel}</span></h2>
              <p className="text-sm text-muted-foreground">
                {tx("Conventions signées par les trois parties sur PorteCV.", "Agreements signed by all three parties on PorteCV.")}{" "}
                <span className="tabular-nums">{tx(`${data?.active_today ?? 0} en cours aujourd'hui`, `${data?.active_today ?? 0} active today`)}</span>
                {savedHeadcount != null && <span className="tabular-nums"> · {tx(`effectif déclaré : ${savedHeadcount}`, `declared headcount: ${savedHeadcount}`)}</span>}
              </p>
            </div>

            {rows.length === 0 ? (
              <div className="rounded-lg border bg-card p-6 text-center">
                <p className="font-medium">{tx("Aucune convention signée sur cette période", "No signed agreement for this period")}</p>
                <p className="mt-1 text-sm text-muted-foreground">{tx("Le registre se remplit quand une convention est signée par l'étudiant, l'école et l'entreprise.", "The register fills up once an agreement is signed by the student, the school and the company.")}</p>
                <Button asChild size="sm" className="mt-4 print:hidden"><Link to="/conventions/nouvelle"><FilePlus2 className="mr-1.5 h-4 w-4" aria-hidden />{tx("Nouvelle convention", "New agreement")}</Link></Button>
              </div>
            ) : (
              <>
                {/* Mobile : liste */}
                <ul className="divide-y rounded-lg border bg-card md:hidden print:hidden">
                  {rows.map((r) => (
                    <li key={r.id}>
                      <Link to={`/conventions/${r.id}`} className="block p-4 hover:bg-muted/50">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-medium">{r.student_name || "—"}</p>
                          <AgreementStatusBadge status={r.status} />
                        </div>
                        <p className="text-sm text-muted-foreground">{r.title}</p>
                        <p className="text-xs text-muted-foreground">{tx(AGREEMENT_KINDS[r.kind]?.fr ?? r.kind, AGREEMENT_KINDS[r.kind]?.en ?? r.kind)} · <span className="tabular-nums">{formatDate(r.start_date, locale)} → {formatDate(r.end_date, locale)}</span></p>
                      </Link>
                    </li>
                  ))}
                </ul>
                {/* Bureau et impression : tableau */}
                <div className="hidden overflow-x-auto rounded-lg border bg-card md:block print:block">
                  <table className="w-full text-sm">
                    <thead className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
                      <tr>
                        <th scope="col" className="p-3 font-medium">{tx("Stagiaire ou apprenti", "Intern or apprentice")}</th>
                        <th scope="col" className="p-3 font-medium">{tx("Type", "Type")}</th>
                        <th scope="col" className="p-3 font-medium">{tx("École", "School")}</th>
                        <th scope="col" className="p-3 font-medium">{tx("Période", "Period")}</th>
                        <th scope="col" className="p-3 text-right font-medium">{tx("Allocation (FCFA)", "Allowance (FCFA)")}</th>
                        <th scope="col" className="p-3 font-medium">CNSS</th>
                        <th scope="col" className="p-3 font-medium">{tx("Statut", "Status")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {rows.map((r) => (
                        <tr key={r.id} className="align-top">
                          <td className="p-3">
                            <Link to={`/conventions/${r.id}`} className="font-medium hover:underline">{r.student_name || "—"}</Link>
                            <span className="block text-xs text-muted-foreground">{r.title}</span>
                          </td>
                          <td className="p-3">{tx(AGREEMENT_KINDS[r.kind]?.fr ?? r.kind, AGREEMENT_KINDS[r.kind]?.en ?? r.kind)}</td>
                          <td className="p-3">{r.school_name || "—"}</td>
                          <td className="whitespace-nowrap p-3 tabular-nums">{formatDate(r.start_date, locale)} → {formatDate(r.end_date, locale)}</td>
                          <td className="p-3 text-right tabular-nums">{r.allowance_fcfa != null ? r.allowance_fcfa.toLocaleString(locale) : "—"}</td>
                          <td className="p-3">{r.cnss_affiliation ? tx("Oui", "Yes") : tx("Non", "No")}</td>
                          <td className="p-3"><AgreementStatusBadge status={r.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    );
  };

  return (
    <PageShell app noindex docTitle={tx("Registre des stagiaires", "Intern register")} title={tx("Registre des stagiaires et apprentis", "Register of interns and apprentices")}
      subtitle={tx("Vos conventions signées, prêtes à présenter à l'inspection du travail ou à l'ANFEP.", "Your signed agreements, ready to show the labour inspectorate or ANFEP.")}>
      {body()}
    </PageShell>
  );
};

export default Registry;
