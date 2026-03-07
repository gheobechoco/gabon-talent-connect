import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Award, ArrowLeft, Send, CheckCircle2, Clock, AlertCircle } from "lucide-react";

const CertificationRequest = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [studentData, setStudentData] = useState<any>(null);
  const [portecvData, setPortecvData] = useState<any>(null);
  const [existingCerts, setExistingCerts] = useState<any[]>([]);
  const [form, setForm] = useState({ title: "Certification PorteCV", description: "" });

  useEffect(() => {
    if (!user) return;
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      // Get student record
      const { data: student } = await supabase
        .from("students")
        .select("*, schools(id, name)")
        .eq("user_id", user!.id)
        .single();

      setStudentData(student);

      if (student) {
        // Get portecv
        const { data: portecv } = await supabase
          .from("portecv")
          .select("*")
          .eq("student_id", student.id)
          .single();
        setPortecvData(portecv);

        // Get existing certifications
        const { data: certs } = await supabase
          .from("certifications")
          .select("*, schools(name)")
          .eq("student_id", student.id);
        setExistingCerts(certs || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!studentData?.school_id || !portecvData?.id) {
      toast({
        title: "Impossible",
        description: !studentData?.school_id
          ? "Vous devez être rattaché à une école pour demander une certification."
          : "Vous devez d'abord créer votre PorteCV.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from("certifications").insert({
        student_id: studentData.id,
        school_id: studentData.school_id,
        portecv_id: portecvData.id,
        title: form.title,
        description: form.description || null,
        type: "portecv",
        status: "pending",
      });

      if (error) throw error;

      toast({ title: "✅ Demande envoyée", description: "Votre école recevra votre demande de certification." });
      fetchData();
      setForm({ title: "Certification PorteCV", description: "" });
    } catch (err: any) {
      toast({ title: "Erreur", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "certified":
        return <Badge className="bg-green-100 text-green-800"><CheckCircle2 className="w-3 h-3 mr-1" />Certifié</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" />En attente</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-3xl">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 gap-2">
          <ArrowLeft className="w-4 h-4" /> Retour
        </Button>

        <div className="flex items-center gap-3 mb-6">
          <Award className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold">Demander une certification</h1>
            <p className="text-muted-foreground">Faites certifier votre PorteCV par votre école</p>
          </div>
        </div>

        {/* Existing certifications */}
        {existingCerts.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Mes certifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {existingCerts.map((cert) => (
                <div key={cert.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{cert.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {(cert as any).schools?.name || "École"} • {new Date(cert.created_at).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                  {getStatusBadge(cert.status)}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* New request form */}
        <Card>
          <CardHeader>
            <CardTitle>Nouvelle demande</CardTitle>
            <CardDescription>
              {studentData?.school_id
                ? `Votre demande sera envoyée à ${(studentData as any).schools?.name || "votre école"}`
                : "Vous devez être rattaché à une école"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!studentData?.school_id && (
              <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-800">
                  Vous n'êtes rattaché à aucune école. Contactez votre établissement pour être ajouté.
                </p>
              </div>
            )}

            {!portecvData && (
              <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <p className="text-sm text-blue-800">
                  Vous devez d'abord créer votre PorteCV avant de demander une certification.
                  <Button variant="link" className="p-0 h-auto ml-1" onClick={() => navigate("/student/portecv/create")}>
                    Créer mon PorteCV
                  </Button>
                </p>
              </div>
            )}

            <div>
              <label className="text-sm font-medium">Type de certification</label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Certification PorteCV"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Message (optionnel)</label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Ajoutez un message pour votre école..."
                rows={3}
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={submitting || !studentData?.school_id || !portecvData}
              className="w-full gap-2"
            >
              <Send className="w-4 h-4" />
              {submitting ? "Envoi en cours..." : "Envoyer la demande"}
            </Button>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default CertificationRequest;
