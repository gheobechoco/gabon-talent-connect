import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useSchool } from "@/contexts/SchoolContext";
import { useTx } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Award, Clock, Check, X, Search, Loader2 } from "lucide-react";

interface CertificationRequest {
  id: string;
  title: string;
  type: string;
  status: string;
  created_at: string;
  student: { id: string; matricule: string | null; };
  profile: { first_name: string | null; last_name: string | null; } | null;
  portecv: { id: string; title: string | null; completion_percentage: number | null; };
}

const EcoleCertifications = () => {
  const { user } = useAuth();
  const { schoolId, isLoading: schoolLoading } = useSchool();
  const { toast } = useToast();
  const tx = useTx();

  const [certifications, setCertifications] = useState<CertificationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCert, setSelectedCert] = useState<CertificationRequest | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [isProcessing, setIsProcessing] = useState<false | "approve" | "reject">(false);
  const [filterStatus, setFilterStatus] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (schoolId) fetchCertifications();
    else if (!schoolLoading) setIsLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId, schoolLoading]);

  const fetchCertifications = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("certifications")
        .select("id, title, type, status, created_at, student_id, portecv_id")
        .eq("school_id", schoolId!)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const enriched = await Promise.all(
        (data || []).map(async (cert) => {
          const [studentRes, portecvRes] = await Promise.all([
            supabase.from("students").select("id, matricule, user_id").eq("id", cert.student_id).maybeSingle(),
            supabase.from("portecv").select("id, title, completion_percentage").eq("id", cert.portecv_id).maybeSingle(),
          ]);
          let profile = null;
          if (studentRes.data?.user_id) {
            const profileRes = await supabase.from("profiles").select("first_name, last_name").eq("id", studentRes.data.user_id).maybeSingle();
            profile = profileRes.data;
          }
          return {
            ...cert,
            student: studentRes.data || { id: cert.student_id, matricule: null },
            profile,
            portecv: portecvRes.data || { id: cert.portecv_id, title: null, completion_percentage: null },
          };
        })
      );
      setCertifications(enriched);
    } catch (error) {
      console.error("Error:", error);
      toast({ title: tx("Erreur", "Error"), description: tx("Impossible de charger les demandes", "Could not load the requests"), variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleValidate = async (approved: boolean) => {
    if (!selectedCert || selectedCert.status !== "pending") return;
    setIsProcessing(approved ? "approve" : "reject");
    try {
      const newStatus = approved ? "validated" : "rejected";
      const { error } = await supabase
        .from("certifications")
        .update({
          status: newStatus,
          validated_at: approved ? new Date().toISOString() : null,
          validated_by: approved ? user!.id : null,
        })
        .eq("id", selectedCert.id)
        .eq("status", "pending");

      if (error) throw error;

      if (approved) {
        await supabase.from("portecv").update({ status: "certified" }).eq("id", selectedCert.portecv.id);
      }

      // La notification à l'étudiant est créée par le serveur (trigger certifications_notify)
      // E-mail à l'étudiant (respecte ses préférences de notification)
      supabase.functions.invoke("notify", { body: { type: "certification_decided", certification_id: selectedCert.id } }).catch(() => {});

      toast({ title: approved ? tx("Certification validée", "Certification approved") : tx("Certification refusée", "Certification rejected") });
      setShowDialog(false);
      setSelectedCert(null);
      fetchCertifications();
    } catch (error) {
      console.error("Error:", error);
      toast({ title: tx("Erreur", "Error"), description: tx("Action impossible, réessayez", "Action failed, try again"), variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const typeLabel = (type: string) => {
    switch (type) {
      case "academic": return tx("Académique", "Academic");
      case "project": return tx("Projet", "Project");
      case "diploma": return tx("Diplôme", "Diploma");
      case "internship": return tx("Stage", "Internship");
      default: return type;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending": return <Badge variant="outline" className="gap-1 shrink-0"><Clock className="w-3 h-3" aria-hidden />{tx("En attente", "Pending")}</Badge>;
      case "validated": return <Badge variant="outline" className="gap-1 shrink-0 border-emerald-600/30 text-emerald-700 dark:text-emerald-400"><Check className="w-3 h-3" aria-hidden />{tx("Validée", "Approved")}</Badge>;
      case "rejected": return <Badge variant="outline" className="gap-1 shrink-0 border-destructive/30 text-destructive"><X className="w-3 h-3" aria-hidden />{tx("Refusée", "Rejected")}</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const studentName = (c: CertificationRequest) =>
    `${c.profile?.first_name || ""} ${c.profile?.last_name || ""}`.trim() || tx("Étudiant inconnu", "Unknown student");

  const openReview = (cert: CertificationRequest) => { setSelectedCert(cert); setShowDialog(true); };

  const pendingCount = certifications.filter(c => c.status === "pending").length;
  const filtered = certifications.filter(c => {
    if (filterStatus && c.status !== filterStatus) return false;
    if (searchQuery) {
      const name = `${c.profile?.first_name || ""} ${c.profile?.last_name || ""}`.toLowerCase();
      if (!name.includes(searchQuery.toLowerCase()) && !(c.student.matricule || "").toLowerCase().includes(searchQuery.toLowerCase())) return false;
    }
    return true;
  });

  const statusFilters = [
    { value: "", label: tx("Toutes", "All"), count: certifications.length },
    { value: "pending", label: tx("En attente", "Pending"), count: pendingCount },
    { value: "validated", label: tx("Validées", "Approved"), count: certifications.filter(c => c.status === "validated").length },
    { value: "rejected", label: tx("Refusées", "Rejected"), count: certifications.filter(c => c.status === "rejected").length },
  ];

  if (isLoading || (schoolLoading && !schoolId)) {
    return (
      <div className="max-w-5xl mx-auto space-y-4" role="status" aria-label={tx("Chargement", "Loading")}>
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full" />
        {[1, 2, 3].map(i => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-sans font-semibold text-foreground">{tx("Validations", "Approvals")}</h1>
        <p className="text-muted-foreground text-sm tabular-nums">
          {certifications.length === 0
            ? tx("Les demandes de certification de vos étudiants arrivent ici", "Your students' certification requests appear here")
            : pendingCount > 0
              ? tx(`${pendingCount} demande(s) en attente`, `${pendingCount} pending request(s)`)
              : tx("Toutes les demandes ont été traitées", "All requests have been handled")}
        </p>
      </div>

      {certifications.length === 0 ? (
        <div className="rounded-lg border bg-card p-5 text-center">
          <Award className="w-5 h-5 text-muted-foreground mx-auto" aria-hidden />
          <p className="text-sm text-muted-foreground mt-3">
            {schoolId
              ? tx("Aucune demande pour l'instant. Reliez vos étudiants à l'école pour qu'ils puissent en envoyer.", "No requests yet. Link your students to the school so they can send them.")
              : tx("Aucune école n'est reliée à votre compte. Écrivez-nous pour la relier.", "No school is linked to your account. Contact us to link it.")}
          </p>
          <Button asChild size="sm" variant="outline" className="mt-4">
            {schoolId
              ? <Link to="/espace-ecole/etudiants/import">{tx("Importer des étudiants", "Import students")}</Link>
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
                aria-label={tx("Rechercher une demande", "Search requests")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label={tx("Filtrer par statut", "Filter by status")}>
              {statusFilters.map((f) => (
                <Button
                  key={f.value || "all"}
                  size="sm"
                  variant={filterStatus === f.value ? "default" : "outline"}
                  aria-pressed={filterStatus === f.value}
                  onClick={() => setFilterStatus(f.value)}
                  className="shrink-0"
                >
                  {f.label} <span className="tabular-nums opacity-70">{f.count}</span>
                </Button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-lg border bg-card p-5 text-center">
              <p className="text-sm text-muted-foreground">{tx("Aucune demande ne correspond à ce filtre.", "No request matches this filter.")}</p>
              <Button size="sm" variant="outline" className="mt-4" onClick={() => { setFilterStatus(""); setSearchQuery(""); }}>
                {tx("Effacer les filtres", "Clear filters")}
              </Button>
            </div>
          ) : (
            <>
              {/* Mobile : liste */}
              <ul className="md:hidden rounded-lg border bg-card divide-y divide-border">
                {filtered.map((cert) => (
                  <li key={cert.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{studentName(cert)}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {typeLabel(cert.type)} · <span className="tabular-nums">{new Date(cert.created_at).toLocaleDateString(tx("fr-FR", "en-GB"))}</span>
                          {cert.student.matricule && <> · <span className="tabular-nums">{cert.student.matricule}</span></>}
                        </p>
                      </div>
                      {getStatusBadge(cert.status)}
                    </div>
                    {cert.status === "pending" && (
                      <Button size="sm" className="w-full min-h-11" onClick={() => openReview(cert)}>
                        {tx("Examiner", "Review")}
                      </Button>
                    )}
                  </li>
                ))}
              </ul>

              {/* Bureau : tableau */}
              <div className="hidden md:block rounded-lg border bg-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{tx("Étudiant", "Student")}</TableHead>
                      <TableHead>{tx("Type", "Type")}</TableHead>
                      <TableHead>PorteCV</TableHead>
                      <TableHead>{tx("Date", "Date")}</TableHead>
                      <TableHead>{tx("Statut", "Status")}</TableHead>
                      <TableHead className="text-right"><span className="sr-only">{tx("Actions", "Actions")}</span></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((cert) => (
                      <TableRow key={cert.id}>
                        <TableCell className="font-medium">
                          {studentName(cert)}
                          {cert.student.matricule && <span className="text-muted-foreground ml-2 tabular-nums">({cert.student.matricule})</span>}
                        </TableCell>
                        <TableCell>{typeLabel(cert.type)}</TableCell>
                        <TableCell>
                          {cert.portecv.title || tx("Sans titre", "Untitled")} <span className="tabular-nums text-muted-foreground">({cert.portecv.completion_percentage || 0} %)</span>
                        </TableCell>
                        <TableCell className="tabular-nums">{new Date(cert.created_at).toLocaleDateString(tx("fr-FR", "en-GB"))}</TableCell>
                        <TableCell>{getStatusBadge(cert.status)}</TableCell>
                        <TableCell className="text-right">
                          {cert.status === "pending" && (
                            <Button size="sm" onClick={() => openReview(cert)}>{tx("Examiner", "Review")}</Button>
                          )}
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

      {/* Décision */}
      <Dialog open={showDialog} onOpenChange={(open) => { if (!isProcessing) setShowDialog(open); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{tx("Examiner la demande", "Review the request")}</DialogTitle>
            <DialogDescription>
              {tx("Certifier le PorteCV de", "Certify the PorteCV of")} <span className="font-medium text-foreground">{selectedCert ? studentName(selectedCert) : ""}</span>.
              {" "}{tx("L'étudiant est prévenu de votre décision.", "The student is notified of your decision.")}
            </DialogDescription>
          </DialogHeader>
          {selectedCert && (
            <dl className="rounded-lg border p-3 text-sm grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt className="text-muted-foreground">{tx("Demande", "Request")}</dt><dd>{selectedCert.title}</dd>
              <dt className="text-muted-foreground">{tx("Type", "Type")}</dt><dd>{typeLabel(selectedCert.type)}</dd>
              <dt className="text-muted-foreground">PorteCV</dt>
              <dd>
                {selectedCert.portecv.title || tx("Sans titre", "Untitled")}{" "}
                <span className="tabular-nums text-muted-foreground">({tx(`${selectedCert.portecv.completion_percentage || 0} % rempli`, `${selectedCert.portecv.completion_percentage || 0}% complete`)})</span>
              </dd>
            </dl>
          )}
          {selectedCert && (
            <Button asChild variant="link" size="sm" className="px-0 self-start">
              <Link to={`/portecv/${selectedCert.student.id}`}>{tx("Ouvrir le PorteCV", "Open the PorteCV")}</Link>
            </Button>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => handleValidate(false)} disabled={!!isProcessing}>
              {isProcessing === "reject" ? <Loader2 className="animate-spin" aria-hidden /> : <X aria-hidden />}
              {tx("Refuser", "Reject")}
            </Button>
            <Button onClick={() => handleValidate(true)} disabled={!!isProcessing}>
              {isProcessing === "approve" ? <Loader2 className="animate-spin" aria-hidden /> : <Check aria-hidden />}
              {tx("Certifier", "Certify")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EcoleCertifications;
