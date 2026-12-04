import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { certificationStatusSchema, validateWithSchema } from "@/lib/validations";
import { Award, Clock, Check, X, Eye, FileText, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";

interface CertificationRequest {
  id: string;
  title: string;
  type: string;
  status: string;
  created_at: string;
  student: {
    id: string;
    matricule: string | null;
  };
  profile: {
    first_name: string | null;
    last_name: string | null;
  } | null;
  portecv: {
    id: string;
    title: string | null;
    completion_percentage: number | null;
  };
}

const SchoolCertifications = () => {
  const { user, isLoading: authLoading, primaryRole } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [certifications, setCertifications] = useState<CertificationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCert, setSelectedCert] = useState<CertificationRequest | null>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!authLoading && (!user || primaryRole !== "school")) {
      navigate("/auth");
    }
  }, [user, authLoading, primaryRole, navigate]);

  useEffect(() => {
    if (user && primaryRole === "school") {
      fetchCertifications();
    }
  }, [user, primaryRole]);

  const fetchCertifications = async () => {
    try {
      setIsLoading(true);

      const { data: adminData } = await supabase
        .from("school_admins")
        .select("school_id")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (!adminData?.school_id) return;

      const { data, error } = await supabase
        .from("certifications")
        .select(`
          id,
          title,
          type,
          status,
          created_at,
          student_id,
          portecv_id
        `)
        .eq("school_id", adminData.school_id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Enrich with student and profile data
      const enriched = await Promise.all(
        (data || []).map(async (cert) => {
          const [studentRes, portecvRes] = await Promise.all([
            supabase.from("students").select("id, matricule, user_id").eq("id", cert.student_id).maybeSingle(),
            supabase.from("portecv").select("id, title, completion_percentage").eq("id", cert.portecv_id).maybeSingle(),
          ]);

          let profile = null;
          if (studentRes.data?.user_id) {
            const profileRes = await supabase
              .from("profiles")
              .select("first_name, last_name")
              .eq("id", studentRes.data.user_id)
              .maybeSingle();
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
      toast({ title: "Erreur", description: "Impossible de charger les certifications", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleValidate = async (approved: boolean) => {
    if (!selectedCert) return;

    // Validate status change
    const newStatus = approved ? "validated" : "rejected";
    const validation = validateWithSchema(certificationStatusSchema, {
      status: newStatus,
      certificationId: selectedCert.id,
    });

    if (!validation.success) {
      toast({
        title: "Erreur de validation",
        description: validation.errors[0],
        variant: "destructive",
      });
      return;
    }

    const validatedData = validation.data;

    // Verify current status is pending (valid state transition)
    if (selectedCert.status !== "pending") {
      toast({
        title: "Action impossible",
        description: "Cette certification a déjà été traitée",
        variant: "destructive",
      });
      setShowDialog(false);
      return;
    }

    setIsProcessing(true);
    try {
      const { error } = await supabase
        .from("certifications")
        .update({
          status: validatedData.status,
          validated_at: approved ? new Date().toISOString() : null,
          validated_by: approved ? user!.id : null,
        })
        .eq("id", validatedData.certificationId)
        .eq("status", "pending"); // Only update if still pending

      if (error) throw error;

      // Update PorteCV status if approved
      if (approved) {
        await supabase
          .from("portecv")
          .update({ status: "certified" })
          .eq("id", selectedCert.portecv.id);
      }

      // Get student user_id to send notification
      const { data: studentData } = await supabase
        .from("students")
        .select("user_id")
        .eq("id", selectedCert.student.id)
        .single();

      // Send notification to student
      if (studentData) {
        await supabase
          .from("notifications")
          .insert({
            user_id: studentData.user_id,
            type: approved ? "certification_approved" : "certification_rejected",
            content: approved 
              ? `✅ Votre certification "${selectedCert.title}" a été validée !` 
              : `❌ Votre certification "${selectedCert.title}" a été refusée`,
            link: "/student/certifications"
          });
      }
      // E-mail à l'étudiant (respecte ses préférences de notification)
      supabase.functions.invoke("notify", { body: { type: "certification_decided", certification_id: selectedCert.id } }).catch(() => {});

      toast({
        title: approved ? "Certification validée" : "Certification refusée",
        description: approved
          ? "Le badge a été attribué à l'étudiant et il a été notifié"
          : "L'étudiant a été notifié du refus",
      });

      setShowDialog(false);
      setSelectedCert(null);
      fetchCertifications();
    } catch (error) {
      console.error("Error:", error);
      toast({ title: "Erreur", description: "Action impossible", variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="gap-1">
            <Clock className="w-3 h-3" />
            En attente
          </Badge>
        );
      case "validated":
        return (
          <Badge className="bg-green-500 gap-1">
            <Check className="w-3 h-3" />
            Validée
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive" className="gap-1">
            <X className="w-3 h-3" />
            Refusée
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const [filterStatus, setFilterStatus] = useState("");
  const [filterType, setFilterType] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const pendingCount = certifications.filter((c) => c.status === "pending").length;

  const filteredCertifications = certifications.filter((c) => {
    if (filterStatus && c.status !== filterStatus) return false;
    if (filterType && c.type !== filterType) return false;
    if (searchQuery) {
      const name = `${c.profile?.first_name || ""} ${c.profile?.last_name || ""}`.toLowerCase();
      if (!name.includes(searchQuery.toLowerCase()) && !(c.student.matricule || "").toLowerCase().includes(searchQuery.toLowerCase())) return false;
    }
    return true;
  });

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-48 bg-muted rounded" />
            <div className="h-64 bg-muted rounded" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold flex items-center gap-3">
              <Award className="w-8 h-8" />
              Certifications
            </h1>
            <p className="text-muted-foreground">
              {pendingCount > 0
                ? `${pendingCount} demande(s) en attente de validation`
                : "Toutes les demandes ont été traitées"}
            </p>
          </div>

          {/* Info card */}
          <Card className="mb-6 border-primary/20 bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <Award className="w-8 h-8 text-primary flex-shrink-0" />
                <div>
                  <h3 className="font-semibold mb-1">Certification académique</h3>
                  <p className="text-sm text-muted-foreground">
                    La certification valide officiellement le parcours de l'étudiant. Un badge unique
                    sera généré et affiché sur son PorteCV public.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher par nom ou matricule..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 border rounded-md bg-background text-sm">
                  <option value="">Tous les statuts</option>
                  <option value="pending">En attente</option>
                  <option value="validated">Validée</option>
                  <option value="rejected">Refusée</option>
                </select>
                <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-2 border rounded-md bg-background text-sm">
                  <option value="">Tous les types</option>
                  <option value="academic">Académique</option>
                  <option value="project">Projet</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Table */}
          <Card>
            <CardHeader>
              <CardTitle>Demandes de certification ({filteredCertifications.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredCertifications.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Award className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Aucune demande de certification</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Étudiant</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>PorteCV</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCertifications.map((cert) => (
                      <TableRow key={cert.id}>
                        <TableCell className="font-medium">
                          {cert.profile?.first_name} {cert.profile?.last_name}
                          {cert.student.matricule && (
                            <span className="text-muted-foreground ml-2">
                              ({cert.student.matricule})
                            </span>
                          )}
                        </TableCell>
                        <TableCell>{cert.type}</TableCell>
                        <TableCell>
                          {cert.portecv.title || "Sans titre"}
                          <span className="text-muted-foreground ml-2">
                            ({cert.portecv.completion_percentage || 0}%)
                          </span>
                        </TableCell>
                        <TableCell>
                          {new Date(cert.created_at).toLocaleDateString("fr-FR")}
                        </TableCell>
                        <TableCell>{getStatusBadge(cert.status)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" className="gap-1">
                              <Eye className="w-4 h-4" />
                              Voir
                            </Button>
                            {cert.status === "pending" && (
                              <Button
                                size="sm"
                                onClick={() => {
                                  setSelectedCert(cert);
                                  setShowDialog(true);
                                }}
                                className="gap-1"
                              >
                                <Award className="w-4 h-4" />
                                Valider
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>

      <Footer />

      {/* Validation Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Valider la certification</DialogTitle>
            <DialogDescription>
              Vous êtes sur le point de certifier le PorteCV de{" "}
              <strong>
                {selectedCert?.profile?.first_name} {selectedCert?.profile?.last_name}
              </strong>
              . Cette action générera un badge officiel.
            </DialogDescription>
          </DialogHeader>

          {selectedCert && (
            <div className="py-4">
              <div className="bg-muted p-4 rounded-lg space-y-2">
                <p className="text-sm">
                  <strong>Type:</strong> {selectedCert.type}
                </p>
                <p className="text-sm">
                  <strong>PorteCV:</strong> {selectedCert.portecv.title || "Sans titre"} (
                  {selectedCert.portecv.completion_percentage}% complété)
                </p>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => handleValidate(false)}
              disabled={isProcessing}
              className="gap-2"
            >
              <X className="w-4 h-4" />
              Refuser
            </Button>
            <Button onClick={() => handleValidate(true)} disabled={isProcessing} className="gap-2">
              <Check className="w-4 h-4" />
              {isProcessing ? "Validation..." : "Certifier"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SchoolCertifications;
