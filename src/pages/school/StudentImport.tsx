import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import Papa from "papaparse";
import { useSchool } from "@/contexts/SchoolContext";
import { useTx } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import {
  Upload,
  FileSpreadsheet,
  Check,
  X,
  AlertCircle,
  Download,
  ArrowLeft,
  Loader2,
} from "lucide-react";

type RowResult = "linked" | "not_found" | "not_linked" | "error";

interface ParsedStudent {
  line: number;
  email: string;
  firstName: string;
  lastName: string;
  matricule: string;
  isValid: boolean;
  errors: string[];
  result?: RowResult;
  resultMessage?: string;
}

const normalize = (h: string) =>
  h.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[\s_-]+/g, "");

const StudentImport = () => {
  const { schoolId } = useSchool();
  const { toast } = useToast();
  const tx = useTx();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedStudent[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const templateCSV = `email,prenom,nom,matricule
etudiant1@email.com,Jean,Moussavou,2024001
etudiant2@email.com,Marie,Ndong,2024002`;

  const downloadTemplate = () => {
    const blob = new Blob([templateCSV], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "modele_etudiants.csv";
    link.click();
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const parseCSV = (text: string): ParsedStudent[] => {
    // Papa gère les guillemets, les fins de ligne Windows et le séparateur « ; » d'Excel
    const { data } = Papa.parse<string[]>(text, { skipEmptyLines: true });
    if (data.length < 2) return [];

    const headers = data[0].map(normalize);
    const find = (...names: string[]) => headers.findIndex((h) => names.includes(h));
    const emailIndex = find("email", "e-mail", "mail", "courriel");
    const firstNameIndex = find("prenom", "firstname");
    const lastNameIndex = find("nom", "lastname", "nomdefamille");
    const matriculeIndex = find("matricule", "id", "numero");

    return data.slice(1).map((values, i) => {
      const cell = (idx: number) => (idx >= 0 ? (values[idx] || "").trim() : "");
      const errors: string[] = [];

      const email = cell(emailIndex).toLowerCase();
      if (emailIndex < 0) errors.push(tx("Colonne « email » absente", "Missing “email” column"));
      else if (!email) errors.push(tx("E-mail manquant", "Missing email"));
      else if (!validateEmail(email)) errors.push(tx("E-mail invalide", "Invalid email"));

      return {
        line: i + 2,
        email,
        firstName: cell(firstNameIndex),
        lastName: cell(lastNameIndex),
        matricule: cell(matriculeIndex),
        isValid: errors.length === 0,
        errors,
      };
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      toast({
        title: tx("Format invalide", "Invalid format"),
        description: tx("Choisissez un fichier .csv (Excel : Enregistrer sous > CSV)", "Choose a .csv file (Excel: Save as > CSV)"),
        variant: "destructive",
      });
      return;
    }

    setFile(selectedFile);
    setIsProcessing(true);
    setIsDone(false);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const parsed = parseCSV(text);
      setParsedData(parsed);
      setIsProcessing(false);
      if (parsed.length === 0) {
        toast({
          title: tx("Fichier vide", "Empty file"),
          description: tx("Le fichier doit contenir une ligne d'en-tête puis une ligne par étudiant", "The file needs a header row, then one row per student"),
          variant: "destructive",
        });
      }
    };
    reader.onerror = () => {
      setIsProcessing(false);
      toast({ title: tx("Erreur", "Error"), description: tx("Impossible de lire le fichier", "Could not read the file"), variant: "destructive" });
    };
    reader.readAsText(selectedFile);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleImport = async () => {
    const validStudents = parsedData.filter((s) => s.isValid);
    if (validStudents.length === 0 || !schoolId) {
      toast({
        title: tx("Aucune ligne valide", "No valid rows"),
        description: tx("Corrigez les erreurs avant d'importer", "Fix the errors before importing"),
        variant: "destructive",
      });
      return;
    }

    setIsImporting(true);
    const results = new Map<number, { result: RowResult; message?: string }>();

    // Relie chaque e-mail à un compte étudiant PorteCV existant (même logique que l'ancien import de la liste)
    for (const row of validStudents) {
      try {
        const { data: prof } = await supabase.from("profiles").select("id").eq("email", row.email).maybeSingle();
        if (!prof) { results.set(row.line, { result: "not_found" }); continue; }
        const { data: updated, error } = await supabase.from("students")
          .update({ school_id: schoolId, matricule: row.matricule || null })
          .eq("user_id", prof.id)
          .select("id");
        if (error) results.set(row.line, { result: "error", message: error.message });
        else if (!updated || updated.length === 0) results.set(row.line, { result: "not_linked" });
        else results.set(row.line, { result: "linked" });
      } catch (err) {
        results.set(row.line, { result: "error", message: err instanceof Error ? err.message : undefined });
      }
    }

    setParsedData((prev) => prev.map((r) => {
      const res = results.get(r.line);
      return res ? { ...r, result: res.result, resultMessage: res.message } : r;
    }));
    setIsImporting(false);
    setIsDone(true);

    const linked = [...results.values()].filter((r) => r.result === "linked").length;
    const failed = results.size - linked;
    toast({
      title: tx("Import terminé", "Import finished"),
      description: tx(
        `${linked} étudiant(s) relié(s), ${failed} ligne(s) non reliée(s). Le détail est dans le tableau.`,
        `${linked} student(s) linked, ${failed} row(s) not linked. See the table for details.`,
      ),
      variant: linked === 0 ? "destructive" : undefined,
    });
  };

  const validCount = parsedData.filter((s) => s.isValid).length;
  const invalidCount = parsedData.filter((s) => !s.isValid).length;

  const resultBadge = (s: ParsedStudent) => {
    if (!s.isValid) {
      return (
        <Badge variant="outline" className="gap-1 border-destructive/30 text-destructive whitespace-normal">
          <AlertCircle className="w-3 h-3 shrink-0" aria-hidden />
          {s.errors.join(", ")}
        </Badge>
      );
    }
    switch (s.result) {
      case "linked":
        return <Badge variant="outline" className="gap-1 border-emerald-600/30 text-emerald-700 dark:text-emerald-400"><Check className="w-3 h-3" aria-hidden />{tx("Relié", "Linked")}</Badge>;
      case "not_found":
        return <Badge variant="outline" className="gap-1 whitespace-normal"><X className="w-3 h-3 shrink-0" aria-hidden />{tx("Aucun compte avec cet e-mail", "No account with this email")}</Badge>;
      case "not_linked":
        return <Badge variant="outline" className="gap-1 whitespace-normal"><X className="w-3 h-3 shrink-0" aria-hidden />{tx("Profil étudiant introuvable ou non modifiable", "Student profile missing or not editable")}</Badge>;
      case "error":
        return <Badge variant="outline" className="gap-1 border-destructive/30 text-destructive whitespace-normal"><AlertCircle className="w-3 h-3 shrink-0" aria-hidden />{s.resultMessage || tx("Erreur", "Error")}</Badge>;
      default:
        return <Badge variant="outline" className="gap-1"><Check className="w-3 h-3" aria-hidden />{tx("Prête", "Ready")}</Badge>;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link to="/espace-ecole/etudiants" className="inline-flex items-center gap-2 min-h-11 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" aria-hidden />
        {tx("Retour aux étudiants", "Back to students")}
      </Link>

      <div>
        <h1 className="text-2xl md:text-3xl font-sans font-semibold text-foreground">{tx("Importer des étudiants", "Import students")}</h1>
        <p className="text-sm text-muted-foreground">
          {tx(
            "Reliez à votre école les étudiants qui ont déjà un compte PorteCV, à partir d'un fichier CSV",
            "Link students who already have a PorteCV account to your school, from a CSV file",
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          {/* Format attendu */}
          <section className="rounded-lg border bg-card p-4 space-y-3" aria-labelledby="import-format">
            <h2 id="import-format" className="text-base font-semibold text-foreground">{tx("Format du fichier", "File format")}</h2>
            <p className="text-sm text-muted-foreground">
              {tx("Une ligne d'en-tête, puis une ligne par étudiant. Colonnes :", "One header row, then one row per student. Columns:")}
            </p>
            <ul className="text-sm space-y-1">
              <li><code className="text-xs bg-muted px-1 py-0.5 rounded">email</code> <span className="text-muted-foreground">{tx("obligatoire, celui du compte PorteCV", "required, the PorteCV account's email")}</span></li>
              <li><code className="text-xs bg-muted px-1 py-0.5 rounded">matricule</code> <span className="text-muted-foreground">{tx("facultatif", "optional")}</span></li>
              <li><code className="text-xs bg-muted px-1 py-0.5 rounded">prenom</code>, <code className="text-xs bg-muted px-1 py-0.5 rounded">nom</code> <span className="text-muted-foreground">{tx("facultatifs, pour vous repérer", "optional, to help you read the list")}</span></li>
            </ul>
            <p className="text-xs text-muted-foreground">
              {tx("Séparateur virgule ou point-virgule. Aucun e-mail n'est envoyé aux étudiants.", "Comma or semicolon separator. No email is sent to students.")}
            </p>
            <Button variant="outline" size="sm" onClick={downloadTemplate} className="w-full min-h-11 sm:min-h-0">
              <Download aria-hidden />
              {tx("Télécharger le modèle", "Download template")}
            </Button>
          </section>

          {/* Choix du fichier */}
          <section className="rounded-lg border bg-card p-4 space-y-3" aria-labelledby="import-file">
            <h2 id="import-file" className="text-base font-semibold text-foreground">{tx("Votre fichier", "Your file")}</h2>
            <input
              id="student-csv"
              type="file"
              accept=".csv,text/csv"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="sr-only"
            />
            <label
              htmlFor="student-csv"
              className="flex flex-col items-center border border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors focus-within:ring-2 focus-within:ring-ring"
            >
              <FileSpreadsheet className="w-5 h-5 text-muted-foreground" aria-hidden />
              <span className="text-sm font-medium mt-2 break-all">
                {file ? file.name : tx("Choisir un fichier CSV", "Choose a CSV file")}
              </span>
              <span className="text-xs text-muted-foreground mt-1">{tx("Format .csv uniquement", ".csv only")}</span>
            </label>
          </section>

          {parsedData.length > 0 && (
            <section className="rounded-lg border bg-card p-4 space-y-3" aria-labelledby="import-confirm">
              <h2 id="import-confirm" className="text-base font-semibold text-foreground">{tx("Import", "Import")}</h2>
              <div className="flex justify-between text-sm tabular-nums">
                <span className="flex items-center gap-2 text-foreground">
                  <Check className="w-4 h-4 text-emerald-600" aria-hidden />
                  {tx(`${validCount} ligne(s) valide(s)`, `${validCount} valid row(s)`)}
                </span>
                {invalidCount > 0 && (
                  <span className="flex items-center gap-2 text-destructive">
                    <X className="w-4 h-4" aria-hidden />
                    {tx(`${invalidCount} erreur(s)`, `${invalidCount} error(s)`)}
                  </span>
                )}
              </div>
              {isDone ? (
                <Button asChild className="w-full min-h-11 sm:min-h-0">
                  <Link to="/espace-ecole/etudiants">{tx("Voir les étudiants", "View students")}</Link>
                </Button>
              ) : (
                <Button
                  onClick={handleImport}
                  disabled={validCount === 0 || isImporting || !schoolId}
                  className="w-full min-h-11 sm:min-h-0"
                >
                  {isImporting ? <Loader2 className="animate-spin" aria-hidden /> : <Upload aria-hidden />}
                  {isImporting ? tx("Import en cours…", "Importing…") : tx("Importer", "Import")}
                </Button>
              )}
            </section>
          )}
        </div>

        {/* Aperçu ligne par ligne */}
        <section className="lg:col-span-2 rounded-lg border bg-card p-4" aria-labelledby="import-preview">
          <h2 id="import-preview" className="text-base font-semibold text-foreground">{tx("Aperçu", "Preview")}</h2>
          <p className="text-xs text-muted-foreground mb-3 tabular-nums">
            {parsedData.length === 0
              ? tx("Choisissez un fichier pour voir chaque ligne et ses erreurs", "Choose a file to see each row and its errors")
              : tx(`${parsedData.length} ligne(s) détectée(s)`, `${parsedData.length} row(s) found`)}
          </p>
          {isProcessing ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground" role="status">
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
              {tx("Lecture du fichier…", "Reading the file…")}
            </div>
          ) : parsedData.length === 0 ? (
            <div className="py-10 text-center">
              <FileSpreadsheet className="w-5 h-5 mx-auto text-muted-foreground" aria-hidden />
              <p className="text-sm text-muted-foreground mt-3">{tx("Aucune ligne pour l'instant", "No rows yet")}</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-4 px-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">{tx("Ligne", "Row")}</TableHead>
                    <TableHead>{tx("E-mail", "Email")}</TableHead>
                    <TableHead>{tx("Nom", "Name")}</TableHead>
                    <TableHead>{tx("Matricule", "Student ID")}</TableHead>
                    <TableHead>{tx("Statut", "Status")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedData.map((student) => (
                    <TableRow
                      key={student.line}
                      className={!student.isValid || student.result === "error" ? "bg-destructive/5" : ""}
                    >
                      <TableCell className="tabular-nums text-muted-foreground">{student.line}</TableCell>
                      <TableCell className="break-all">{student.email || "-"}</TableCell>
                      <TableCell>{[student.firstName, student.lastName].filter(Boolean).join(" ") || "-"}</TableCell>
                      <TableCell className="tabular-nums">{student.matricule || "-"}</TableCell>
                      <TableCell>{resultBadge(student)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default StudentImport;
