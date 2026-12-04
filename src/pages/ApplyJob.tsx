import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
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
import { useTx } from "@/contexts/LanguageContext";
import {
  ArrowLeft, 
  Send, 
  Briefcase, 
  MapPin, 
  Wallet,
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

// Profil vide par défaut : rempli avec les vraies données de l'étudiant au chargement (pas de faux profil affiché)
const mockStudentProfile = {
  id: "",
  name: "",
  email: "",
  phone: "",
  portecvId: "",
  portecvTitle: "",
  certifications: [] as Array<{ name: string; school: string; year: string }>,
};

const ApplyJob = () => {
  const navigate = useNavigate();
  const { jobId } = useParams();
  const { toast } = useToast();
  const tx = useTx();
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
        title: tx("Candidature envoyée", "Application sent"),
        description: tx("Le recruteur a reçu votre candidature. Suivez-la dans « Mes candidatures ».", "The recruiter has your application. Track it in “My applications”."),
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
        <div className="flex-1 flex items-center justify-center" role="status">
          <div className="text-center">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground mx-auto mb-3" aria-hidden="true" />
            <p className="text-sm text-muted-foreground">{tx("Chargement du formulaire…", "Loading the form…")}</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const hasPorteCV = isUuid(studentProfile.portecvId);

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />

      {/* En-tête de l'offre */}
      <section className="border-b bg-background">
        <div className="container mx-auto max-w-3xl px-4 py-6 md:py-8">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-2 mb-4 gap-2 min-h-11 sm:min-h-0">
            <ArrowLeft className="w-4 h-4" />
            {tx("Retour à l'offre", "Back to the job")}
          </Button>

          <p className="text-sm text-muted-foreground">{tx("Postuler", "Apply")}</p>
          <h1 className="font-sans text-2xl font-semibold text-foreground md:text-3xl">{job.title}</h1>
          {job.company && <p className="mt-1 text-muted-foreground">{job.company}</p>}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {job.location && (
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4" aria-hidden="true" /> {job.location}
              </span>
            )}
            {job.contractType && (
              <span className="flex items-center gap-1">
                <Briefcase className="w-4 h-4" aria-hidden="true" /> {job.contractType}
              </span>
            )}
            {job.salary && (
              <span className="flex items-center gap-1 tabular-nums">
                <Wallet className="w-4 h-4" aria-hidden="true" /> {job.salary}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Formulaire de candidature */}
      <section className="py-8 flex-1">
        <div className="container mx-auto px-4 max-w-3xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Profil étudiant */}
            <Card className="p-4 md:p-6">
              <h2 className="mb-4 flex items-center gap-2 font-sans text-lg font-semibold">
                <User className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
                {tx("Votre profil", "Your profile")}
              </h2>
              <p className="font-medium text-foreground">{studentProfile.name || user?.email}</p>
              <div className="mt-1 flex flex-col gap-1 text-sm text-muted-foreground sm:flex-row sm:gap-4">
                {studentProfile.email && (
                  <span className="flex min-w-0 items-center gap-2"><Mail className="w-4 h-4 shrink-0" aria-hidden="true" /> <span className="truncate">{studentProfile.email}</span></span>
                )}
                {studentProfile.phone && (
                  <span className="flex items-center gap-2"><Phone className="w-4 h-4 shrink-0" aria-hidden="true" /> {studentProfile.phone}</span>
                )}
              </div>

              <div className="mt-4 flex flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between">
                {hasPorteCV ? (
                  <p className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>
                      {tx("PorteCV envoyé avec la candidature :", "PorteCV sent with the application:")}{" "}
                      <span className="font-medium">{studentProfile.portecvTitle || tx("Mon PorteCV", "My PorteCV")}</span>
                    </span>
                  </p>
                ) : (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {tx("Vous n'avez pas encore de PorteCV. Les recruteurs répondent plus souvent aux profils complets.", "You don't have a PorteCV yet. Recruiters reply more often to complete profiles.")}
                  </p>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  onClick={() => navigate(hasPorteCV ? `/portecv/edit/${studentProfile.portecvId}` : "/student/portecv/select")}
                >
                  {hasPorteCV ? tx("Modifier", "Edit") : tx("Créer mon PorteCV", "Create my PorteCV")}
                </Button>
              </div>
            </Card>

            {/* Lettre de motivation */}
            <Card className="p-4 md:p-6">
              <Label htmlFor="cover-letter" className="mb-3 flex items-center gap-2 font-sans text-lg font-semibold">
                <FileText className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
                {tx("Lettre de motivation", "Cover letter")}
              </Label>
              <Textarea
                id="cover-letter"
                placeholder={tx("Expliquez en quelques lignes pourquoi ce poste vous correspond…", "Explain in a few lines why this job fits you…")}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                className="min-h-[200px]"
                maxLength={2000}
                required
              />
              <p className="mt-2 text-xs text-muted-foreground tabular-nums">
                {tx(`${coverLetter.length} / 2000 caractères`, `${coverLetter.length} / 2000 characters`)}
              </p>
            </Card>

            {/* Questions personnalisées */}
            {customQuestions.length > 0 && (
              <Card className="p-4 md:p-6">
                <h2 className="mb-4 font-sans text-lg font-semibold">{tx("Questions du recruteur", "Recruiter questions")}</h2>
                <div className="space-y-6">
                  {customQuestions.map((q) => (
                    <div key={q.id} className="space-y-2">
                      <Label htmlFor={q.type === "text" ? `q-${q.id}` : undefined} className="text-sm font-medium">
                        {q.question}
                        {q.required && <span className="text-destructive ml-1">*</span>}
                      </Label>

                      {q.type === "text" ? (
                        <Input
                          id={`q-${q.id}`}
                          placeholder={tx("Votre réponse", "Your answer")}
                          value={answers[q.id] || ""}
                          onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                          required={q.required}
                        />
                      ) : q.type === "radio" && q.options ? (
                        <RadioGroup
                          value={answers[q.id] || ""}
                          onValueChange={(v) => handleAnswerChange(q.id, v)}
                          className="flex flex-wrap gap-4"
                          required={q.required}
                        >
                          {q.options.map((opt) => (
                            <div key={opt} className="flex min-h-11 items-center space-x-2 sm:min-h-0">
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
            <Card className="p-4 md:p-6">
              <h2 className="mb-4 flex items-center gap-2 font-sans text-lg font-semibold">
                <Upload className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
                {tx("Documents joints", "Attachments")}
              </h2>
              <div className="space-y-3">
                <div className="flex min-h-11 items-center space-x-2 sm:min-h-0">
                  <Checkbox
                    id="attachCV"
                    checked={attachCV}
                    disabled={!hasPorteCV}
                    onCheckedChange={(checked) => setAttachCV(checked as boolean)}
                  />
                  <Label htmlFor="attachCV" className="flex-1">
                    {tx("Joindre mon PorteCV", "Attach my PorteCV")}
                  </Label>
                </div>

                {studentProfile.certifications.length > 0 && (
                  <>
                    <div className="flex min-h-11 items-center space-x-2 sm:min-h-0">
                      <Checkbox
                        id="attachCertificates"
                        checked={attachCertificates}
                        onCheckedChange={(checked) => setAttachCertificates(checked as boolean)}
                      />
                      <Label htmlFor="attachCertificates" className="flex-1">
                        {tx("Joindre mes certifications", "Attach my certifications")}
                      </Label>
                    </div>
                    <ul className="space-y-1 rounded-md border p-3">
                      {studentProfile.certifications.map((cert, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="w-3 h-3 text-success" aria-hidden="true" />
                          {cert.name} - {cert.school} ({cert.year})
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </Card>

            {/* Boutons d'action */}
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="min-h-11 sm:min-h-0"
                onClick={() => navigate(-1)}
                disabled={isSubmitting}
              >
                {tx("Annuler", "Cancel")}
              </Button>
              <Button
                type="submit"
                size="lg"
                className="gap-2"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {tx("Envoi…", "Sending…")}
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    {tx("Envoyer ma candidature", "Send application")}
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