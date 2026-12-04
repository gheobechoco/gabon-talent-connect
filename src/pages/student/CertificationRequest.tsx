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
import { Award, ArrowLeft, Send, CheckCircle2, Clock, AlertCircle, Loader2, XCircle } from "lucide-react";
import { Label } from "@/components/ui/label";
import { useTx } from "@/contexts/LanguageContext";

const CertificationRequest = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const tx = useTx();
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
      toast({ title: tx("Erreur", "Error"), description: tx("Impossible de charger vos données", "Could not load your data"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!studentData?.school_id || !portecvData?.id) {
      toast({
        title: tx("Demande impossible", "Request not possible"),
        description: !studentData?.school_id
          ? tx("Vous devez être rattaché à une école pour demander une certification.", "You must be linked to a school to request a certification.")
          : tx("Vous devez d'abord créer votre PorteCV.", "You must create your PorteCV first."),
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

      toast({ title: tx("Demande envoyée", "Request sent"), description: tx("Votre école recevra votre demande de certification.", "Your school will receive your certification request.") });
      fetchData();
      setForm({ title: "Certification PorteCV", description: "" });
    } catch (err: any) {
      toast({ title: tx("Erreur", "Error"), description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "certified":
      case "validated":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-950 dark:text-green-300"><CheckCircle2 className="w-3 h-3 mr-1" />{tx("Certifié", "Certified")}</Badge>;
      case "pending":
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />{tx("En attente", "Pending")}</Badge>;
      case "rejected":
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />{tx("Refusée", "Rejected")}</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label={tx("Chargement", "Loading")} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-3xl">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-4 gap-2 min-h-11 sm:min-h-0">
          <ArrowLeft className="w-4 h-4" /> {tx("Retour", "Back")}
        </Button>

        <div className="flex items-center gap-3 mb-6">
          <Award className="w-5 h-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h1 className="font-sans text-2xl font-semibold">{tx("Demander une certification", "Request a certification")}</h1>
            <p className="text-muted-foreground">{tx("Faites certifier votre PorteCV par votre école", "Have your school certify your PorteCV")}</p>
          </div>
        </div>

        {/* Existing certifications */}
        {existingCerts.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="font-sans text-lg font-semibold">{tx("Mes certifications", "My certifications")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {existingCerts.map((cert) => (
                <div key={cert.id} className="flex items-center justify-between gap-3 rounded-md border p-3">
                  <div>
                    <p className="font-medium text-sm">{cert.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {(cert as any).schools?.name || tx("École", "School")} · {new Date(cert.created_at).toLocaleDateString(tx("fr-FR", "en-GB"))}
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
            <CardTitle className="font-sans text-lg font-semibold">{tx("Nouvelle demande", "New request")}</CardTitle>
            <CardDescription>
              {studentData?.school_id
                ? tx(`Votre demande sera envoyée à ${(studentData as any).schools?.name || "votre école"}`, `Your request will be sent to ${(studentData as any).schools?.name || "your school"}`)
                : tx("Vous devez être rattaché à une école", "You must be linked to a school")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!studentData?.school_id && (
              <div className="flex items-start gap-3 rounded-md border p-4">
                <AlertCircle className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-sm text-muted-foreground">
                  {tx("Vous n'êtes rattaché à aucune école. Contactez votre établissement pour être ajouté.", "You are not linked to any school. Contact your school to be added.")}
                </p>
              </div>
            )}

            {!portecvData && (
              <div className="flex flex-col gap-3 rounded-md border p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-sm text-muted-foreground">
                    {tx("Créez d'abord votre PorteCV avant de demander une certification.", "Create your PorteCV before requesting a certification.")}
                  </p>
                </div>
                <Button size="sm" className="shrink-0" onClick={() => navigate("/student/portecv/select")}>
                  {tx("Créer mon PorteCV", "Create my PorteCV")}
                </Button>
              </div>
            )}

            <div>
              <Label htmlFor="cert-title">{tx("Type de certification", "Certification type")}</Label>
              <Input
                id="cert-title"
                className="mt-2"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Certification PorteCV"
              />
            </div>

            <div>
              <Label htmlFor="cert-message">{tx("Message (facultatif)", "Message (optional)")}</Label>
              <Textarea
                id="cert-message"
                className="mt-2"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder={tx("Un mot pour votre école…", "A note for your school…")}
                rows={3}
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={submitting || !studentData?.school_id || !portecvData}
              className="w-full gap-2 min-h-11 sm:min-h-0"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {submitting ? tx("Envoi…", "Sending…") : tx("Envoyer la demande", "Send request")}
            </Button>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default CertificationRequest;
