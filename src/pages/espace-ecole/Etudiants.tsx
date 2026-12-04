import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useSchool } from "@/contexts/SchoolContext";
import { useTx } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Users, Search, Upload, Download, Eye, BadgeCheck, Loader2 } from "lucide-react";

interface StudentWithProfile {
  id: string;
  matricule: string | null;
  level: string | null;
  field_of_study: string | null;
  promotion: string | null;
  consent_given: boolean;
  user_id: string;
  profile: { first_name: string | null; last_name: string | null; email: string; } | null;
  portecv: { id: string; completion_percentage: number | null; status: string | null; } | null;
}

const LEVELS = ["L1", "L2", "L3", "M1", "M2"];

const EcoleEtudiants = () => {
  const { user } = useAuth();
  const { schoolId, isLoading: schoolLoading } = useSchool();
  const { toast } = useToast();
  const tx = useTx();

  const [students, setStudents] = useState<StudentWithProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterLevel, setFilterLevel] = useState("");
  const [certStudent, setCertStudent] = useState<StudentWithProfile | null>(null);
  const [isCertifying, setIsCertifying] = useState(false);

  useEffect(() => {
    if (schoolId) fetchStudents();
    else if (!schoolLoading) setIsLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId, schoolLoading]);

  const fetchStudents = async () => {
    try {
      setIsLoading(true);
      const { data: studentsData, error } = await supabase
        .from("students")
        .select("id, matricule, level, field_of_study, promotion, consent_given, user_id")
        .eq("school_id", schoolId!)
        .eq("consent_given", true);

      if (error) throw error;

      const enriched: StudentWithProfile[] = await Promise.all(
        (studentsData || []).map(async (student) => {
          const [profileRes, portecvRes] = await Promise.all([
            supabase.from("profiles").select("first_name, last_name, email").eq("id", student.user_id).maybeSingle(),
            supabase.from("portecv").select("id, completion_percentage, status").eq("student_id", student.id).maybeSingle(),
          ]);
          return { ...student, profile: profileRes.data, portecv: portecvRes.data };
        })
      );
      setStudents(enriched);
    } catch (error) {
      console.error("Error:", error);
      toast({ title: tx("Erreur", "Error"), description: tx("Impossible de charger les étudiants", "Could not load students"), variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredStudents = students.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery ||
      s.profile?.first_name?.toLowerCase().includes(q) ||
      s.profile?.last_name?.toLowerCase().includes(q) ||
      s.matricule?.toLowerCase().includes(q);
    const matchesLevel = !filterLevel || s.level === filterLevel;
    return matchesSearch && matchesLevel;
  });

  const handleExportCSV = () => {
    const headers = ["Nom", "Prénom", "Email", "Matricule", "Niveau", "Filière", "Statut PorteCV"];
    const rows = filteredStudents.map(s => [
      s.profile?.last_name || "", s.profile?.first_name || "", s.profile?.email || "",
      s.matricule || "", s.level || "", s.field_of_study || "",
      s.portecv ? (s.portecv.status === "certified" ? "Certifié" : `${s.portecv.completion_percentage || 0}%`) : "Non commencé",
    ]);
    const csv = [headers.join(","), ...rows.map(r => r.map(v => `"${v}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "etudiants_export.csv";
    link.click();
    toast({ title: tx("Export terminé", "Export done"), description: tx(`${filteredStudents.length} étudiant(s) exporté(s)`, `${filteredStudents.length} student(s) exported`) });
  };

  const handleCertifyConfirm = async () => {
    if (!certStudent?.portecv || !schoolId) return;
    setIsCertifying(true);
    try {
      const { error } = await supabase.from("certifications").insert({
        student_id: certStudent.id,
        school_id: schoolId,
        portecv_id: certStudent.portecv.id,
        title: "Certification académique",
        type: "academic",
        status: "validated",
        validated_by: user!.id,
        validated_at: new Date().toISOString(),
      });
      if (error) throw error;

      await supabase.from("portecv").update({ status: "certified" }).eq("id", certStudent.portecv.id);
      // La notification à l'étudiant est créée par le serveur (trigger portecv_certified_notify)

      toast({ title: tx("PorteCV certifié", "PorteCV certified"), description: `${certStudent.profile?.first_name ?? ""} ${certStudent.profile?.last_name ?? ""}`.trim() });
      setCertStudent(null);
      fetchStudents();
    } catch (error) {
      console.error(error);
      toast({ title: tx("Erreur", "Error"), description: tx("Impossible de certifier cet étudiant", "Could not certify this student"), variant: "destructive" });
    } finally {
      setIsCertifying(false);
    }
  };

  const getStatusBadge = (portecv: StudentWithProfile["portecv"]) => {
    if (!portecv) return <Badge variant="outline">{tx("Non commencé", "Not started")}</Badge>;
    if (portecv.status === "certified") return <Badge variant="outline" className="gap-1 border-emerald-600/30 text-emerald-700 dark:text-emerald-400"><BadgeCheck className="w-3 h-3" aria-hidden />{tx("Certifié", "Certified")}</Badge>;
    if ((portecv.completion_percentage || 0) >= 80) return <Badge variant="secondary">{tx("Complet", "Complete")}</Badge>;
    return <Badge variant="outline" className="tabular-nums">{portecv.completion_percentage || 0}%</Badge>;
  };

  const fullName = (s: StudentWithProfile) =>
    `${s.profile?.first_name ?? ""} ${s.profile?.last_name ?? ""}`.trim() || tx("Sans nom", "No name");

  const rowActions = (student: StudentWithProfile) => (
    <>
      {student.portecv && (
        <Button asChild variant="ghost" size="sm">
          <Link to={`/portecv/${student.id}`} aria-label={tx(`Voir le PorteCV de ${fullName(student)}`, `View ${fullName(student)}'s PorteCV`)}>
            <Eye aria-hidden />{tx("Voir", "View")}
          </Link>
        </Button>
      )}
      {student.portecv && student.portecv.status !== "certified" && (
        <Button variant="outline" size="sm" onClick={() => setCertStudent(student)}>
          <BadgeCheck aria-hidden />{tx("Certifier", "Certify")}
        </Button>
      )}
    </>
  );

  if (isLoading || (schoolLoading && !schoolId)) {
    return (
      <div className="max-w-5xl mx-auto space-y-4" role="status" aria-label={tx("Chargement", "Loading")}>
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full" />
        {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-sans font-semibold text-foreground">{tx("Étudiants", "Students")}</h1>
          <p className="text-muted-foreground text-sm tabular-nums">
            {tx(`${students.length} étudiant${students.length > 1 ? "s" : ""} relié${students.length > 1 ? "s" : ""}`, `${students.length} linked student${students.length > 1 ? "s" : ""}`)}
          </p>
        </div>
        <div className="flex gap-2">
          {schoolId && (
            <Button asChild className="flex-1 md:flex-none min-h-11 md:min-h-0">
              <Link to="/espace-ecole/etudiants/import"><Upload aria-hidden />{tx("Importer", "Import")}</Link>
            </Button>
          )}
          {students.length > 0 && (
            <Button variant="outline" className="flex-1 md:flex-none min-h-11 md:min-h-0" onClick={handleExportCSV}>
              <Download aria-hidden />{tx("Exporter CSV", "Export CSV")}
            </Button>
          )}
        </div>
      </div>

      {students.length === 0 ? (
        <div className="rounded-lg border bg-card p-5 text-center">
          <Users className="w-5 h-5 text-muted-foreground mx-auto" aria-hidden />
          <p className="text-sm text-muted-foreground mt-3">
            {schoolId
              ? tx("Aucun étudiant relié à votre école. Importez la liste de vos étudiants pour commencer.", "No students linked to your school yet. Import your student list to start.")
              : tx("Aucune école n'est reliée à votre compte. Écrivez-nous pour la relier.", "No school is linked to your account. Contact us to link it.")}
          </p>
          <Button asChild size="sm" variant="outline" className="mt-4">
            {schoolId
              ? <Link to="/espace-ecole/etudiants/import">{tx("Importer la liste", "Import the list")}</Link>
              : <Link to="/contact">{tx("Nous contacter", "Contact us")}</Link>}
          </Button>
        </div>
      ) : (
        <>
          {/* Filtres */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden />
              <Input
                type="search"
                placeholder={tx("Rechercher par nom ou matricule", "Search by name or student ID")}
                aria-label={tx("Rechercher un étudiant", "Search students")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label={tx("Filtrer par niveau", "Filter by level")}>
              {["", ...LEVELS].map((lvl) => (
                <Button
                  key={lvl || "all"}
                  size="sm"
                  variant={filterLevel === lvl ? "default" : "outline"}
                  aria-pressed={filterLevel === lvl}
                  onClick={() => setFilterLevel(lvl)}
                  className="shrink-0"
                >
                  {lvl || tx("Tous", "All")}
                </Button>
              ))}
            </div>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="rounded-lg border bg-card p-5 text-center">
              <p className="text-sm text-muted-foreground">{tx("Aucun étudiant ne correspond à cette recherche.", "No student matches this search.")}</p>
              <Button size="sm" variant="outline" className="mt-4" onClick={() => { setSearchQuery(""); setFilterLevel(""); }}>
                {tx("Effacer les filtres", "Clear filters")}
              </Button>
            </div>
          ) : (
            <>
              {/* Mobile : liste */}
              <ul className="md:hidden rounded-lg border bg-card divide-y divide-border">
                {filteredStudents.map((student) => (
                  <li key={student.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{fullName(student)}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {[student.matricule, student.level, student.field_of_study].filter(Boolean).join(" · ") || "-"}
                        </p>
                      </div>
                      {getStatusBadge(student.portecv)}
                    </div>
                    {student.portecv && <div className="flex gap-2">{rowActions(student)}</div>}
                  </li>
                ))}
              </ul>

              {/* Bureau : tableau */}
              <div className="hidden md:block rounded-lg border bg-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{tx("Nom", "Name")}</TableHead>
                      <TableHead>{tx("Matricule", "Student ID")}</TableHead>
                      <TableHead>{tx("Niveau", "Level")}</TableHead>
                      <TableHead>{tx("Filière", "Field")}</TableHead>
                      <TableHead>PorteCV</TableHead>
                      <TableHead className="text-right"><span className="sr-only">{tx("Actions", "Actions")}</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{fullName(student)}</TableCell>
                        <TableCell className="tabular-nums">{student.matricule || "-"}</TableCell>
                        <TableCell>{student.level || "-"}</TableCell>
                        <TableCell>{student.field_of_study || "-"}</TableCell>
                        <TableCell>{getStatusBadge(student.portecv)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">{rowActions(student)}</div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </>
      )}

      {/* Confirmation de certification */}
      <Dialog open={!!certStudent} onOpenChange={(open) => { if (!open && !isCertifying) setCertStudent(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{tx("Certifier ce PorteCV", "Certify this PorteCV")}</DialogTitle>
            <DialogDescription>
              {tx("Vous certifiez le PorteCV de", "You are certifying the PorteCV of")} <span className="font-medium text-foreground">{certStudent ? fullName(certStudent) : ""}</span>.
            </DialogDescription>
          </DialogHeader>
          {certStudent && (
            <dl className="rounded-lg border p-3 text-sm grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt className="text-muted-foreground">{tx("Niveau", "Level")}</dt><dd>{certStudent.level || "-"}</dd>
              <dt className="text-muted-foreground">{tx("Filière", "Field")}</dt><dd>{certStudent.field_of_study || "-"}</dd>
              <dt className="text-muted-foreground">PorteCV</dt>
              <dd className="tabular-nums">{tx(`${certStudent.portecv?.completion_percentage || 0} % rempli`, `${certStudent.portecv?.completion_percentage || 0}% complete`)}</dd>
            </dl>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setCertStudent(null)} disabled={isCertifying}>{tx("Annuler", "Cancel")}</Button>
            <Button onClick={handleCertifyConfirm} disabled={isCertifying}>
              {isCertifying ? <Loader2 className="animate-spin" aria-hidden /> : <BadgeCheck aria-hidden />}
              {isCertifying ? tx("Certification…", "Certifying…") : tx("Certifier", "Certify")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EcoleEtudiants;
