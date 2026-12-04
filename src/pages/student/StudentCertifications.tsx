import { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Award, Clock, CheckCircle2, XCircle, Send, ArrowLeft, Loader2, FileText, School } from "lucide-react";
import { useTx } from "@/contexts/LanguageContext";

interface Certification {
  id: string;
  type: string;
  title: string;
  description: string | null;
  status: string | null;
  created_at: string;
  validated_at: string | null;
  school: {
    name: string;
    logo_url: string | null;
  };
}

const StudentCertifications = () => {
  const navigate = useNavigate();
  const tx = useTx();
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [requestDescription, setRequestDescription] = useState("");
  const [studentId, setStudentId] = useState<string | null>(null);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [portecvId, setPortecvId] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/auth");
        return;
      }

      // Get student data
      const { data: studentData } = await supabase
        .from("students")
        .select("id, school_id")
        .eq("user_id", user.id)
        .single();

      if (studentData) {
        setStudentId(studentData.id);
        setSchoolId(studentData.school_id);

        // Get PorteCV
        const { data: portecvData } = await supabase
          .from("portecv")
          .select("id")
          .eq("student_id", studentData.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .single();

        if (portecvData) {
          setPortecvId(portecvData.id);
        }

        // Fetch existing certifications
        const { data: certificationsData } = await supabase
          .from("certifications")
          .select(`
            *,
            school:schools(name, logo_url)
          `)
          .eq("student_id", studentData.id)
          .order("created_at", { ascending: false });

        setCertifications(certificationsData || []);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error(tx("Erreur lors du chargement des données", "Could not load your data"));
    } finally {
      setLoading(false);
    }
  };

  const handleRequestCertification = async () => {
    if (!studentId || !schoolId || !portecvId) {
      toast.error(tx("Données manquantes pour la demande", "Missing data for the request"));
      return;
    }

    if (!requestDescription.trim()) {
      toast.error(tx("Veuillez décrire votre demande", "Please describe your request"));
      return;
    }

    setRequesting(true);
    try {
      // Create certification request
      const { data: certData, error: certError } = await supabase
        .from("certifications")
        .insert({
          student_id: studentId,
          school_id: schoolId,
          portecv_id: portecvId,
          type: "diploma",
          title: "Demande de certification PorteCV",
          description: requestDescription,
          status: "pending"
        })
        .select()
        .single();

      if (certError) throw certError;

      // Les admins de l'école sont prévenus par le serveur (trigger certifications_notify)

      toast.success(tx("Demande de certification envoyée", "Certification request sent"));
      setRequestDescription("");
      fetchData();
    } catch (error) {
      console.error("Error requesting certification:", error);
      toast.error(tx("Erreur lors de l'envoi de la demande", "Could not send the request"));
    } finally {
      setRequesting(false);
    }
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case "validated":
        return (
          <Badge className="bg-green-600 hover:bg-green-600 text-white">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            {tx("Validée", "Validated")}
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            {tx("Refusée", "Rejected")}
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            <Clock className="h-3 w-3 mr-1" />
            {tx("En attente", "Pending")}
          </Badge>
        );
    }
  };

  const dateLocale = tx("fr-FR", "en-GB");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" role="status">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label={tx("Chargement", "Loading")} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <Header />
      <div className="container mx-auto px-4 py-6 max-w-3xl">
        {/* Header */}
        <div className="mb-6">
          <Button onClick={() => navigate("/student/dashboard")} variant="ghost" size="sm" className="mb-4 gap-2 min-h-11 sm:min-h-0">
            <ArrowLeft className="h-4 w-4" />
            {tx("Tableau de bord", "Dashboard")}
          </Button>

          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 rounded-md border bg-card flex items-center justify-center">
              <Award className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-sans text-2xl font-semibold md:text-3xl">{tx("Mes certifications", "My certifications")}</h1>
              <p className="text-sm text-muted-foreground">{tx("Demandez à votre école de certifier votre PorteCV", "Ask your school to certify your PorteCV")}</p>
            </div>
          </div>
        </div>

        {/* Prérequis manquants : expliquer au lieu de masquer le formulaire */}
        {(!schoolId || !portecvId) && (
          <Card className="mb-6">
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                {!portecvId ? (
                  <FileText className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                ) : (
                  <School className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                )}
                <p className="text-sm text-muted-foreground">
                  {!portecvId
                    ? tx("Créez d'abord votre PorteCV : votre école certifie ce document.", "Create your PorteCV first: your school certifies this document.")
                    : tx("Ajoutez votre école dans vos paramètres pour pouvoir lui envoyer une demande.", "Add your school in your settings to send it a request.")}
                </p>
              </div>
              <Button
                size="sm"
                className="shrink-0 min-h-11 sm:min-h-0"
                onClick={() => navigate(!portecvId ? "/student/portecv/select" : "/settings")}
              >
                {!portecvId ? tx("Créer mon PorteCV", "Create my PorteCV") : tx("Ajouter mon école", "Add my school")}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Request Form */}
        {schoolId && portecvId && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="font-sans text-lg font-semibold">
                {tx("Demander une certification", "Request a certification")}
              </CardTitle>
              <CardDescription>
                {tx("Votre école reçoit une notification et valide votre PorteCV", "Your school gets a notification and validates your PorteCV")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="description">{tx("Votre demande", "Your request")}</Label>
                  <Textarea
                    id="description"
                    placeholder={tx("Ce que vous souhaitez faire certifier : diplôme, compétences, projets…", "What you want certified: diploma, skills, projects…")}
                    value={requestDescription}
                    onChange={(e) => setRequestDescription(e.target.value)}
                    rows={4}
                    className="mt-2"
                  />
                </div>
                <Button
                  onClick={handleRequestCertification}
                  disabled={requesting || !requestDescription.trim()}
                  className="w-full gap-2 min-h-11 sm:w-auto sm:min-h-0"
                >
                  {requesting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  {requesting ? tx("Envoi…", "Sending…") : tx("Envoyer la demande", "Send request")}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Certifications List */}
        <Card>
          <CardHeader>
            <CardTitle className="font-sans text-lg font-semibold">{tx("Historique des demandes", "Request history")}</CardTitle>
          </CardHeader>
          <CardContent>
            {certifications.length > 0 ? (
              <ul className="divide-y">
                {certifications.map((cert) => (
                  <li key={cert.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <h3 className="font-medium">{cert.title}</h3>
                      {getStatusBadge(cert.status)}
                    </div>
                    {cert.description && (
                      <p className="mb-1 text-sm text-muted-foreground">{cert.description}</p>
                    )}
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {cert.school?.name ? `${cert.school.name} · ` : ""}
                      {new Date(cert.created_at).toLocaleDateString(dateLocale)}
                      {cert.validated_at && (
                        <> · {tx("validée le", "validated on")} {new Date(cert.validated_at).toLocaleDateString(dateLocale)}</>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="py-8 text-center">
                <p className="font-medium">{tx("Aucune demande pour l'instant", "No requests yet")}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {schoolId && portecvId
                    ? tx("Remplissez le formulaire ci-dessus pour envoyer votre première demande.", "Fill in the form above to send your first request.")
                    : tx("Terminez l'étape ci-dessus pour pouvoir envoyer une demande.", "Complete the step above to send a request.")}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StudentCertifications;
