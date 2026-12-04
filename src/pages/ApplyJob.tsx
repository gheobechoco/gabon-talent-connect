import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { db } from "@/lib/db";
import {
  ArrowLeft, 
  Send, 
  Briefcase, 
  MapPin, 
  DollarSign,
  CheckCircle2,
  AlertCircle,
  Upload,
  FileText,
  User,
  Mail,
  Phone,
  Calendar,
  Loader2
} from "lucide-react";

const isUuid = (s?: string | null): s is string => !!s && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

// Données mockées de l'offre (offres de démonstration)
const mockJob = {
  id: "job-123",
  title: "Développeur Fullstack Junior",
  company: "Agence Digitale Leader au Gabon",
  location: "Libreville, Gabon",
  contractType: "CDI",
  salary: "400-600k FCFA",
};

// Données mockées du profil étudiant
const mockStudentProfile = {
  id: "student-456",
  name: "Geoff MOUELET",
  email: "geoff.mouelet@estic.ga",
  phone: "+241 077 65 76 35",
  portecvId: "portecv-789",
  portecvTitle: "Développeur Fullstack",
  certifications: [
    { name: "Licence Informatique", school: "ESTIC", year: "2024" },
    { name: "Certification React", school: "OpenClassrooms", year: "2023" },
  ],
};

const ApplyJob = () => {
  const navigate = useNavigate();
  const { jobId } = useParams();
  const { toast } = useToast();
  const { user, primaryRole } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedPorteCV, setSelectedPorteCV] = useState<string>("current");
  const [coverLetter, setCoverLetter] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [attachCV, setAttachCV] = useState(true);
  const [attachCertificates, setAttachCertificates] = useState(true);
  const [job, setJob] = useState(mockJob);
  const [studentProfile, setStudentProfile] = useState(mockStudentProfile);
  const [loading, setLoading] = useState(true);

  // Questions personnalisées de l'offre
  const [customQuestions, setCustomQuestions] = useState([
    {
      id: "q1",
      question: "Quelle est votre expérience avec React.js ?",
      type: "text",
      required: true,
    },
    {
      id: "q2",
      question: "Avez-vous déjà travaillé en équipe agile ?",
      type: "radio",
      options: ["Oui", "Non", "Un peu"],
      required: true,
    },
  ]);

  useEffect(() => {
    // Simuler le chargement des données
    const loadData = async () => {
      setLoading(true);
      try {
        // Vérifier si l'utilisateur est connecté et est un étudiant
        if (!user) {
          toast({
            title: "Connexion requise",
            description: "Veuillez vous connecter pour postuler",
            variant: "destructive",
          });
          navigate(`/auth?redirect=/jobs/${jobId}/apply`);
          return;
        }

        if (primaryRole !== "student") {
          toast({
            title: "Action non autorisée",
            description: "Seuls les étudiants peuvent postuler aux offres",
            variant: "destructive",
          });
          navigate(`/jobs/${jobId}`);
          return;
        }

        // Offre réelle (les offres de démonstration ont un identifiant non UUID)
        if (isUuid(jobId)) {
          const { data: jobRow } = await db.from("job_postings")
            .select("id, title, location, contract_type, salary_min, salary_max, companies(name)")
            .eq("id", jobId).maybeSingle();
          if (jobRow) {
            setJob({
              id: jobRow.id,
              title: jobRow.title,
              company: jobRow.companies?.name ?? "",
              location: jobRow.location ?? "",
              contractType: jobRow.contract_type ?? "",
              salary: jobRow.salary_min ? `${Math.round(jobRow.salary_min / 1000)}-${Math.round((jobRow.salary_max ?? jobRow.salary_min) / 1000)}k FCFA` : "",
            });
            setCustomQuestions([]); // les questions personnalisées ne sont pas encore stockées avec l'offre
          }
        }

        // Profil réel de l'étudiant et son PorteCV
        const [{ data: student }, { data: prof }] = await Promise.all([
          db.from("students").select("id, portecv(id, title)").eq("user_id", user.id).maybeSingle(),
          db.from("profiles").select("first_name, last_name, phone").eq("id", user.id).maybeSingle(),
        ]);
        if (student) {
          const pcv = Array.isArray(student.portecv) ? student.portecv[0] : student.portecv;
          setStudentProfile((p) => ({
            ...p,
            id: student.id,
            name: [prof?.first_name, prof?.last_name].filter(Boolean).join(" ") || user.email || p.name,
            email: user.email ?? p.email,
            phone: prof?.phone ?? "",
            portecvId: pcv?.id ?? "",
            portecvTitle: pcv?.title ?? "Mon PorteCV",
            certifications: [],
          }));
        }

      } catch (error) {
        console.error("Erreur de chargement:", error);
        toast({
          title: "Erreur",
          description: "Impossible de charger les données",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user, jobId, navigate, toast, primaryRole]);

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation des questions obligatoires
    const missingAnswers = customQuestions
      .filter(q => q.required && !answers[q.id])
      .map(q => q.question);

    if (missingAnswers.length > 0) {
      toast({
        title: "Questions obligatoires",
        description: "Veuillez répondre à toutes les questions marquées d'un astérisque",
        variant: "destructive",
      });
      return;
    }

    if (!coverLetter.trim()) {
      toast({
        title: "Lettre de motivation requise",
        description: "Veuillez rédiger une lettre de motivation",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Offre réelle : enregistrement en base, puis e-mail au recruteur
      let applicationId: string | null = null;
      if (isUuid(jobId) && isUuid(studentProfile.id)) {
        const answersText = customQuestions
          .filter((q) => answers[q.id])
          .map((q) => `${q.question}\n→ ${answers[q.id]}`)
          .join("\n\n");
        const { data: application, error } = await db.from("job_applications").insert({
          job_id: jobId,
          student_id: studentProfile.id,
          portecv_id: attachCV && isUuid(studentProfile.portecvId) ? studentProfile.portecvId : null,
          cover_letter: answersText ? `${coverLetter.trim()}\n\n${answersText}` : coverLetter.trim(),
          status: "pending",
        }).select("id").single();
        if (error) {
          if (error.code === "23505") {
            toast({ title: "Déjà postulé", description: "Vous avez déjà envoyé une candidature pour cette offre." });
            setIsSubmitting(false);
            return;
          }
          throw error;
        }
        applicationId = application.id;
        supabase.functions.invoke("notify", { body: { type: "application_received", application_id: applicationId } }).catch(() => {});
      }

      toast({
        title: "Candidature envoyée ! 🎉",
        description: "Votre candidature a été transmise avec succès",
      });

      // Sauvegarder dans l'historique des candidatures (localStorage)
      const applications = JSON.parse(localStorage.getItem('applications') || '[]');
      applications.push({
        id: applicationId ?? `app-${Date.now()}`,
        jobId,
        jobTitle: job.title,
        company: job.company,
        appliedDate: new Date().toISOString(),
        status: 'pending'
      });
      localStorage.setItem('applications', JSON.stringify(applications));

      // Rediriger vers le tableau de bord des candidatures après 2 secondes
      setTimeout(() => navigate("/dashboard/applications"), 2000);

    } catch (error) {
      console.error("Erreur lors de l'envoi:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer votre candidature",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-muted/30 flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Chargement du formulaire...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="gradient-hero py-12">
        <div className="container mx-auto px-4">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 text-primary-foreground/80 hover:text-primary-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour à l'offre
          </button>

          <div className="text-center">
            <Badge className="bg-accent/20 text-accent-foreground border-0 mb-4">
              Postuler
            </Badge>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-2">
              {job.title}
            </h1>
            <p className="text-primary-foreground/90">{job.company}</p>
            
            <div className="flex items-center justify-center gap-3 mt-4 text-sm text-primary-foreground/80">
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" /> {job.location}
              </span>
              <span className="w-1 h-1 rounded-full bg-primary-foreground/40" />
              <span className="flex items-center gap-1">
                <Briefcase className="w-4 h-4" /> {job.contractType}
              </span>
              <span className="w-1 h-1 rounded-full bg-primary-foreground/40" />
              <span className="flex items-center gap-1">
                <DollarSign className="w-4 h-4" /> {job.salary}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Formulaire de candidature */}
      <section className="py-12 flex-1">
        <div className="container mx-auto px-4 max-w-3xl">
          <form onSubmit={handleSubmit}>
            {/* Profil étudiant */}
            <Card className="mb-6 border-0 shadow-lg rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5" />
                  <h2 className="font-display text-xl font-semibold">Votre profil</h2>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
                    <User className="w-8 h-8 text-accent" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-foreground">{studentProfile.name}</h3>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail className="w-4 h-4" /> {studentProfile.email}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="w-4 h-4" /> {studentProfile.phone}
                      </div>
                    </div>
                    
                    <div className="mt-4 p-3 bg-accent/5 rounded-xl border border-accent/20">
                      <p className="text-xs font-medium text-accent mb-2 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        PorteCV sélectionné
                      </p>
                      <RadioGroup 
                        value={selectedPorteCV} 
                        onValueChange={setSelectedPorteCV}
                        className="space-y-2"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="current" id="current" />
                          <Label htmlFor="current" className="flex-1">
                            <span className="font-medium">PorteCV actuel</span>
                            <span className="text-sm text-muted-foreground ml-2">
                              {studentProfile.portecvTitle}
                            </span>
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="new" id="new" />
                          <Label htmlFor="new" className="flex-1">
                            <span className="font-medium">Créer un nouveau PorteCV</span>
                          </Label>
                          <Button 
                            type="button" 
                            variant="outline" 
                            size="sm"
                            onClick={() => navigate("/student/portecv/create")}
                          >
                            Créer
                          </Button>
                        </div>
                      </RadioGroup>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Lettre de motivation */}
            <Card className="mb-6 border-0 shadow-lg rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5" />
                  <h2 className="font-display text-xl font-semibold">Lettre de motivation</h2>
                </div>
              </div>
              
              <div className="p-6">
                <Textarea
                  placeholder="Expliquez pourquoi vous êtes le candidat idéal pour ce poste..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  className="min-h-[200px] rounded-xl"
                  required
                />
                <p className="text-xs text-muted-foreground mt-2">
                  {coverLetter.length}/2000 caractères minimum
                </p>
              </div>
            </Card>

            {/* Questions personnalisées */}
            {customQuestions.length > 0 && (
              <Card className="mb-6 border-0 shadow-lg rounded-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-5 h-5" />
                    <h2 className="font-display text-xl font-semibold">Questions du recruteur</h2>
                  </div>
                </div>
                
                <div className="p-6 space-y-6">
                  {customQuestions.map((q) => (
                    <div key={q.id} className="space-y-2">
                      <Label className="text-sm font-medium">
                        {q.question}
                        {q.required && <span className="text-destructive ml-1">*</span>}
                      </Label>
                      
                      {q.type === "text" ? (
                        <Input
                          placeholder="Votre réponse..."
                          value={answers[q.id] || ""}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                          className="rounded-xl"
                          required={q.required}
                        />
                      ) : q.type === "radio" && q.options ? (
                        <RadioGroup 
                          value={answers[q.id] || ""} 
                          onValueChange={(v) => handleAnswerChange(q.id, v)}
                          className="flex gap-4"
                          required={q.required}
                        >
                          {q.options.map((opt) => (
                            <div key={opt} className="flex items-center space-x-2">
                              <RadioGroupItem value={opt} id={`${q.id}-${opt}`} />
                              <Label htmlFor={`${q.id}-${opt}`}>{opt}</Label>
                            </div>
                          ))}
                        </RadioGroup>
                      ) : null}
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Documents joints */}
            <Card className="mb-6 border-0 shadow-lg rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground px-6 py-4">
                <div className="flex items-center gap-3">
                  <Upload className="w-5 h-5" />
                  <h2 className="font-display text-xl font-semibold">Documents joints</h2>
                </div>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="attachCV" 
                    checked={attachCV}
                    onCheckedChange={(checked) => setAttachCV(checked as boolean)}
                  />
                  <Label htmlFor="attachCV" className="flex-1">
                    Joindre mon CV (PorteCV)
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="attachCertificates" 
                    checked={attachCertificates}
                    onCheckedChange={(checked) => setAttachCertificates(checked as boolean)}
                  />
                  <Label htmlFor="attachCertificates" className="flex-1">
                    Joindre mes certifications
                  </Label>
                </div>

                <div className="mt-4 p-3 bg-muted/30 rounded-xl">
                  <p className="text-sm font-medium mb-2">Certifications disponibles :</p>
                  <div className="space-y-1">
                    {studentProfile.certifications.map((cert, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle2 className="w-3 h-3 text-success" />
                        {cert.name} - {cert.school} ({cert.year})
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            {/* Boutons d'action */}
            <div className="flex gap-4">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="flex-1"
                onClick={() => navigate(-1)}
                disabled={isSubmitting}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                size="lg"
                className="flex-[2] bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Envoyer ma candidature
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ApplyJob;