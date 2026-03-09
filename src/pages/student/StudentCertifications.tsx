import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Award, Clock, CheckCircle2, XCircle, Send, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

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
      toast.error("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestCertification = async () => {
    if (!studentId || !schoolId || !portecvId) {
      toast.error("Données manquantes pour la demande");
      return;
    }

    if (!requestDescription.trim()) {
      toast.error("Veuillez décrire votre demande");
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

      // Get school admins to notify
      const { data: adminsData } = await supabase
        .from("school_admins")
        .select("user_id")
        .eq("school_id", schoolId);

      // Create notifications for school admins
      if (adminsData && adminsData.length > 0) {
        const notifications = adminsData.map(admin => ({
          user_id: admin.user_id,
          type: "certification_request",
          content: "Nouvelle demande de certification PorteCV",
          link: `/school/certifications`
        }));

        await supabase
          .from("notifications")
          .insert(notifications);
      }

      toast.success("✅ Demande de certification envoyée avec succès !");
      setRequestDescription("");
      fetchData();
    } catch (error) {
      console.error("Error requesting certification:", error);
      toast.error("Erreur lors de l'envoi de la demande");
    } finally {
      setRequesting(false);
    }
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case "validated":
        return (
          <Badge className="bg-green-500 hover:bg-green-600">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Validée
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Refusée
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            <Clock className="h-3 w-3 mr-1" />
            En attente
          </Badge>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Button onClick={() => navigate("/student/dashboard")} variant="ghost" className="mb-4 gap-2">
            <ArrowLeft className="h-4 w-4" />
            Retour au dashboard
          </Button>
          
          <div className="flex items-center gap-3 mb-2">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
              <Award className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Mes Certifications</h1>
              <p className="text-sm text-muted-foreground">Gérez vos demandes de certification</p>
            </div>
          </div>
        </motion.div>

        {/* Request Form */}
        {schoolId && portecvId && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="mb-6 border-0 shadow-md">
              <CardHeader className="bg-gradient-to-br from-primary/5 to-transparent">
                <CardTitle className="flex items-center gap-2">
                  <Send className="h-5 w-5" />
                  Demander une nouvelle certification
                </CardTitle>
                <CardDescription>
                  Votre école recevra une notification pour valider votre PorteCV
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="description">Description de votre demande</Label>
                    <Textarea
                      id="description"
                      placeholder="Décrivez ce que vous souhaitez faire certifier (diplôme, compétences, projets...)"
                      value={requestDescription}
                      onChange={(e) => setRequestDescription(e.target.value)}
                      rows={4}
                      className="mt-2"
                    />
                  </div>
                  <Button 
                    onClick={handleRequestCertification} 
                    disabled={requesting || !requestDescription.trim()}
                    className="w-full gap-2"
                  >
                    <Send className="h-4 w-4" />
                    {requesting ? "Envoi en cours..." : "Envoyer la demande"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Certifications List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>Historique des demandes</CardTitle>
            </CardHeader>
            <CardContent>
              {certifications.length > 0 ? (
                <div className="space-y-3">
                  {certifications.map((cert) => (
                    <div
                      key={cert.id}
                      className="p-4 rounded-xl border-0 bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold">{cert.title}</h4>
                            {getStatusBadge(cert.status)}
                          </div>
                          {cert.description && (
                            <p className="text-sm text-muted-foreground mb-2">{cert.description}</p>
                          )}
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>École: {cert.school?.name}</span>
                            <span>•</span>
                            <span>{new Date(cert.created_at).toLocaleDateString("fr-FR")}</span>
                          </div>
                          {cert.validated_at && (
                            <p className="text-xs text-green-600 mt-1">
                              ✓ Validée le {new Date(cert.validated_at).toLocaleDateString("fr-FR")}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="h-16 w-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                    <Award className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="font-semibold mb-2">Aucune certification</h3>
                  <p className="text-sm text-muted-foreground">
                    Commencez par demander votre première certification
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default StudentCertifications;
