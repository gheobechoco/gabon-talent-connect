import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import {
  X, Plus, CheckCircle2, Award, MessageSquare, FileText,
  Building2, Upload, Download, Eye, Send, Mail,
  Briefcase, File, Image, Sheet, Loader2
} from "lucide-react";
import { useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useTx } from "@/contexts/LanguageContext";

const suggestionChip =
  "inline-flex h-8 items-center gap-1 rounded-md border border-input bg-background px-2.5 text-xs transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Les preuves fichier sont stockées avec le préfixe « 📄 » : on l'enlève à l'affichage */
const evidenceLabel = (ev: string) => ev.replace(/^📄\s/, "");

interface Skill {
  name: string;
  description: string;
  percentage: number;
  evidence: string[];
  certification?: boolean;
}

interface Testimony {
  author: string;
  role: string;
  company: string;
  text: string;
}

interface SkillDomain {
  name: string;
  icon: React.ReactNode;
  skills: Skill[];
  testimonies: Testimony[];
}

interface SkillDomainPopupProps {
  isOpen: boolean;
  onClose: () => void;
  domain: SkillDomain;
  onUpdate: (domain: SkillDomain) => void;
}

const SkillDomainPopup = ({ isOpen, onClose, domain, onUpdate }: SkillDomainPopupProps) => {
  const { toast } = useToast();
  const tx = useTx();
  const [newSkillName, setNewSkillName] = useState("");
  const [newEvidence, setNewEvidence] = useState<{ [key: number]: string }>({});
  const [newTestimony, setNewTestimony] = useState<Testimony>({
    author: "",
    role: "",
    company: "",
    text: "",
  });
  
  // États pour l'upload de fichiers
  const [uploadingForSkill, setUploadingForSkill] = useState<number | null>(null);
  const [previewFile, setPreviewFile] = useState<{ name: string; url: string; type: string } | null>(null);
  const fileInputRefs = useRef<{ [key: number]: HTMLInputElement | null }>({});
  
  // États pour les demandes de témoignage
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestForm, setRequestForm] = useState({
    name: "",
    email: "",
    role: "",
    company: "",
    message: ""
  });

  const addSkill = () => {
    if (newSkillName.trim()) {
      const updatedDomain = {
        ...domain,
        skills: [...domain.skills, {
          name: newSkillName,
          description: "",
          percentage: 50,
          evidence: [],
          certification: false,
        }],
      };
      onUpdate(updatedDomain);
      setNewSkillName("");
    }
  };

  const updateSkill = (index: number, field: string, value: unknown) => {
    const updatedSkills = domain.skills.map((skill, i) =>
      i === index ? { ...skill, [field]: value } : skill
    );
    onUpdate({ ...domain, skills: updatedSkills });
  };

  const removeSkill = (index: number) => {
    onUpdate({ ...domain, skills: domain.skills.filter((_, i) => i !== index) });
  };

  // Gestion des preuves textuelles
  const addEvidence = (skillIndex: number) => {
    const evidence = newEvidence[skillIndex]?.trim();
    if (evidence) {
      const updatedSkills = domain.skills.map((skill, i) =>
        i === skillIndex ? { ...skill, evidence: [...skill.evidence, evidence] } : skill
      );
      onUpdate({ ...domain, skills: updatedSkills });
      setNewEvidence({ ...newEvidence, [skillIndex]: "" });
    }
  };

  const removeEvidence = (skillIndex: number, evidenceIndex: number) => {
    const updatedSkills = domain.skills.map((skill, i) =>
      i === skillIndex ? { ...skill, evidence: skill.evidence.filter((_, j) => j !== evidenceIndex) } : skill
    );
    onUpdate({ ...domain, skills: updatedSkills });
  };

  // Upload de fichiers
  const handleFileUpload = async (skillIndex: number, file: File) => {
    if (!file) return;

    // Vérifications
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast({
        title: "Fichier trop volumineux",
        description: "Taille maximum : 10MB",
        variant: "destructive"
      });
      return;
    }

    // Types de fichiers autorisés
    const allowedTypes = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'xls', 'xlsx', 'ppt', 'pptx'];
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    if (!fileExt || !allowedTypes.includes(fileExt)) {
      toast({
        title: "Type de fichier non autorisé",
        description: "Formats acceptés : PDF, DOC, DOCX, JPG, PNG, XLS, XLSX, PPT, PPTX",
        variant: "destructive"
      });
      return;
    }

    setUploadingForSkill(skillIndex);
    try {
      const fileName = `${Date.now()}_${file.name}`;
      const { error } = await supabase.storage
        .from('evidence')
        .upload(fileName, file);

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('evidence')
        .getPublicUrl(fileName);

      // Ajouter la preuve à la compétence
      const evidenceText = `📄 ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
      const updatedSkills = domain.skills.map((skill, i) =>
        i === skillIndex 
          ? { ...skill, evidence: [...skill.evidence, evidenceText] } 
          : skill
      );
      onUpdate({ ...domain, skills: updatedSkills });

      toast({
        title: "Fichier uploadé",
        description: "Votre preuve a été ajoutée",
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Erreur",
        description: "Impossible d'uploader le fichier",
        variant: "destructive"
      });
    } finally {
      setUploadingForSkill(null);
      if (fileInputRefs.current[skillIndex]) {
        fileInputRefs.current[skillIndex]!.value = '';
      }
    }
  };

  // Gestion des témoignages
  const addTestimony = () => {
    if (newTestimony.author.trim() && newTestimony.text.trim()) {
      onUpdate({ ...domain, testimonies: [...domain.testimonies, newTestimony] });
      setNewTestimony({ author: "", role: "", company: "", text: "" });
    }
  };

  const removeTestimony = (index: number) => {
    onUpdate({ ...domain, testimonies: domain.testimonies.filter((_, i) => i !== index) });
  };

  // Demande de témoignage — persiste en DB (testimony_requests)
  const sendTestimonyRequest = async () => {
    if (!requestForm.name || !requestForm.email || !requestForm.role) {
      toast({
        title: "Champs requis",
        description: "Veuillez remplir tous les champs obligatoires",
        variant: "destructive"
      });
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      const { data: student } = await supabase
        .from("students")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!student) throw new Error("Profil étudiant introuvable");

      const token = crypto.randomUUID();
      const { error } = await supabase.from("testimony_requests").insert({
        student_id: student.id,
        requester_name: requestForm.name,
        requester_email: requestForm.email,
        requester_role: requestForm.role,
        company: requestForm.company || null,
        message: requestForm.message || null,
        token,
        status: "pending",
      });
      if (error) throw error;

      toast({
        title: "Demande envoyée",
        description: "La demande de témoignage a été enregistrée.",
      });
      setShowRequestForm(false);
      setRequestForm({ name: "", email: "", role: "", company: "", message: "" });
    } catch (e: any) {
      toast({
        title: "Erreur",
        description: e.message || "Impossible d'envoyer la demande",
        variant: "destructive",
      });
    }
  };

  // Prévisualisation de fichier
  const handlePreview = (evidenceText: string) => {
    // Extraire le nom du fichier de la chaîne evidenceText
    const fileName = evidenceText.replace(/^📄\s/, '').split(' (')[0];
    
    // Ici vous devriez récupérer l'URL réelle du fichier depuis votre storage
    setPreviewFile({
      name: fileName,
      url: "#", // URL réelle à récupérer
      type: fileName.split('.').pop() || 'pdf'
    });
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return <FileText className="w-4 h-4 shrink-0 text-muted-foreground" />;
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext || '')) return <Image className="w-4 h-4 shrink-0 text-muted-foreground" />;
    if (['xls', 'xlsx'].includes(ext || '')) return <Sheet className="w-4 h-4 shrink-0 text-muted-foreground" />;
    if (['doc', 'docx'].includes(ext || '')) return <FileText className="w-4 h-4 shrink-0 text-muted-foreground" />;
    return <File className="w-4 h-4 shrink-0 text-muted-foreground" />;
  };

  const averageScore = domain.skills.length > 0
    ? Math.round(domain.skills.reduce((acc, s) => acc + s.percentage, 0) / domain.skills.length)
    : 0;

  const certifiedCount = domain.skills.filter(s => s.certification).length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="text-left">
          <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 shrink-0 rounded-md bg-primary/10 text-primary flex items-center justify-center [&_svg]:w-5 [&_svg]:h-5">
                {domain.icon ?? <Briefcase />}
              </div>
              <div className="min-w-0">
                <DialogTitle className="font-sans text-lg font-semibold">{domain.name}</DialogTitle>
                <p className="text-sm text-muted-foreground tabular-nums">
                  {domain.skills.length} {tx("compétences", "skills")} · {tx("moyenne", "average")} {averageScore} %
                </p>
              </div>
            </div>
            {certifiedCount > 0 && (
              <Badge variant="secondary" className="rounded-md gap-1 font-normal tabular-nums">
                <Award className="w-3.5 h-3.5" />
                {certifiedCount} {tx(certifiedCount > 1 ? "certifiées" : "certifiée", "certified")}
              </Badge>
            )}
          </div>
        </DialogHeader>

        <Tabs defaultValue="competences" className="mt-4">
          <TabsList className="grid w-full grid-cols-3 h-11">
            <TabsTrigger value="competences" className="gap-2 h-9">
              <CheckCircle2 className="w-4 h-4 hidden sm:block" />
              {tx("Compétences", "Skills")}
            </TabsTrigger>
            <TabsTrigger value="preuves" className="gap-2 h-9">
              <FileText className="w-4 h-4 hidden sm:block" />
              {tx("Preuves", "Evidence")}
            </TabsTrigger>
            <TabsTrigger value="temoignages" className="gap-2 h-9">
              <MessageSquare className="w-4 h-4 hidden sm:block" />
              {tx("Témoignages", "Testimonials")}
            </TabsTrigger>
          </TabsList>

          {/* Compétences Tab */}
          <TabsContent value="competences" className="space-y-3 mt-4">
            {domain.skills.length === 0 && (
              <p className="text-sm text-muted-foreground">
                {tx("Aucune compétence dans ce domaine. Ajoutez-en une ci-dessous.", "No skills in this field yet. Add one below.")}
              </p>
            )}
            {domain.skills.map((skill, index) => (
              <Card key={index} className="p-4 shadow-none">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-sans font-semibold">{skill.name}</h4>
                      {skill.certification && (
                        <Badge variant="secondary" className="rounded-md gap-1 text-xs font-normal">
                          <Award className="w-3.5 h-3.5" />
                          {tx("Certifiée", "Certified")}
                        </Badge>
                      )}
                    </div>
                    <Input
                      placeholder={tx("Description de la compétence", "Skill description")}
                      aria-label={tx(`Description de ${skill.name}`, `${skill.name} description`)}
                      value={skill.description}
                      onChange={(e) => updateSkill(index, "description", e.target.value)}
                      className="h-11 sm:h-10"
                    />
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground shrink-0">
                        {tx("Niveau", "Level")}
                      </span>
                      <Slider
                        value={[skill.percentage]}
                        onValueChange={([value]) => updateSkill(index, "percentage", value)}
                        max={100}
                        step={5}
                        aria-label={tx(`Niveau de ${skill.name}`, `${skill.name} level`)}
                        className="flex-1 py-2"
                      />
                      <span className="w-10 text-right font-medium text-sm tabular-nums">
                        {skill.percentage}%
                      </span>
                    </div>
                    <label className="flex items-center gap-3 min-h-11 sm:min-h-0 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={skill.certification}
                        onChange={(e) => updateSkill(index, "certification", e.target.checked)}
                        className="h-4 w-4 rounded border-input accent-primary"
                      />
                      <span className="text-sm font-medium">
                        {tx("Compétence certifiée", "Certified skill")}
                      </span>
                    </label>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeSkill(index)}
                    aria-label={tx(`Retirer ${skill.name}`, `Remove ${skill.name}`)}
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}

            <div className="flex gap-2">
              <Input
                placeholder={tx("Nom de la compétence", "Skill name")}
                aria-label={tx("Nom de la compétence", "Skill name")}
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                className="h-11 sm:h-10"
              />
              <Button type="button" onClick={addSkill} className="shrink-0 gap-1 max-sm:h-11">
                <Plus className="w-4 h-4" />
                {tx("Ajouter", "Add")}
              </Button>
            </div>
          </TabsContent>

          {/* Preuves Tab */}
          <TabsContent value="preuves" className="space-y-3 mt-4">
            {domain.skills.length === 0 && (
              <p className="text-sm text-muted-foreground">
                {tx("Ajoutez d'abord une compétence dans l'onglet Compétences.", "Add a skill first in the Skills tab.")}
              </p>
            )}
            {domain.skills.map((skill, skillIndex) => (
              <Card key={skillIndex} className="p-4 shadow-none">
                <h4 className="font-sans font-semibold mb-3 flex items-center gap-2">
                  {skill.name}
                  <span className="text-sm font-normal text-muted-foreground tabular-nums">
                    {skill.percentage}%
                  </span>
                </h4>

                {/* Liste des preuves existantes */}
                {skill.evidence.length > 0 && (
                  <ul className="space-y-2 mb-4">
                    {skill.evidence.map((ev, evIndex) => (
                      <li key={evIndex} className="flex items-center justify-between gap-2 p-2 bg-muted/50 rounded-md">
                        <div className="flex items-center gap-2 min-w-0">
                          {ev.startsWith('📄') ? getFileIcon(evidenceLabel(ev).split(' (')[0]) : <FileText className="w-4 h-4 shrink-0 text-muted-foreground" />}
                          <span className="text-sm truncate">{evidenceLabel(ev)}</span>
                        </div>
                        <div className="flex items-center shrink-0">
                          {ev.startsWith('📄') && (
                            <>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={tx("Voir le fichier", "View file")}
                                onClick={() => handlePreview(ev)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button type="button" variant="ghost" size="icon" aria-label={tx("Télécharger le fichier", "Download file")}>
                                <Download className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-destructive"
                            aria-label={tx("Retirer la preuve", "Remove evidence")}
                            onClick={() => removeEvidence(skillIndex, evIndex)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Zone d'upload de fichiers */}
                <div className="border border-dashed rounded-lg p-4 text-center mb-3">
                  <input
                    ref={el => fileInputRefs.current[skillIndex] = el}
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(skillIndex, file);
                    }}
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.ppt,.pptx"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRefs.current[skillIndex]?.click()}
                    disabled={uploadingForSkill === skillIndex}
                    className="w-full gap-2 max-sm:h-11"
                  >
                    {uploadingForSkill === skillIndex ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" />
                        {tx("Envoi en cours…", "Uploading…")}
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        {tx("Ajouter un fichier", "Add a file")}
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    {tx("PDF, Word, Excel, PowerPoint ou image, 10 Mo maximum", "PDF, Word, Excel, PowerPoint or image, 10 MB max")}
                  </p>
                </div>

                {/* Saisie de preuve textuelle */}
                <div className="flex gap-2 mb-3">
                  <Input
                    placeholder={tx("Formation, stage, projet…", "Course, internship, project…")}
                    aria-label={tx("Nouvelle preuve", "New evidence")}
                    value={newEvidence[skillIndex] || ""}
                    onChange={(e) => setNewEvidence({ ...newEvidence, [skillIndex]: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addEvidence(skillIndex))}
                    className="h-11 sm:h-10"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => addEvidence(skillIndex)}
                    aria-label={tx("Ajouter la preuve", "Add evidence")}
                    className="shrink-0 h-11 w-11 sm:h-10 sm:w-10"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {/* Suggestions rapides */}
                <div className="flex flex-wrap gap-2">
                  {["Formation", "Stage", "Projet académique", "Certificat", "Recommandation"].map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      className={suggestionChip}
                      onClick={() => {
                        if (!skill.evidence.includes(suggestion)) {
                          const updatedSkills = domain.skills.map((s, i) =>
                            i === skillIndex ? { ...s, evidence: [...s.evidence, suggestion] } : s
                          );
                          onUpdate({ ...domain, skills: updatedSkills });
                        }
                      }}
                    >
                      <Plus className="w-3 h-3" aria-hidden />
                      {suggestion}
                    </button>
                  ))}
                </div>
              </Card>
            ))}
          </TabsContent>

          {/* Témoignages Tab */}
          <TabsContent value="temoignages" className="space-y-3 mt-4">
            {/* Témoignages existants */}
            {domain.testimonies.map((testimony, index) => (
              <Card key={index} className="p-4 shadow-none">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-2">
                      <Building2 className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">{testimony.company}</span>
                      <span className="text-muted-foreground">·</span>
                      <span className="text-sm text-muted-foreground">{testimony.role}</span>
                    </div>
                    <p className="text-sm">« {testimony.text} »</p>
                    <p className="text-xs text-muted-foreground mt-2">{testimony.author}</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeTestimony(index)}
                    aria-label={tx(`Retirer le témoignage de ${testimony.author}`, `Remove testimonial from ${testimony.author}`)}
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}

            {/* Formulaire d'ajout manuel de témoignage */}
            <Card className="p-4 shadow-none border-dashed space-y-3">
              <h4 className="font-sans font-semibold">
                {tx("Ajouter un témoignage reçu", "Add a testimonial you received")}
              </h4>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  placeholder={tx("Nom de la personne", "Person's name")}
                  aria-label={tx("Nom de la personne", "Person's name")}
                  value={newTestimony.author}
                  onChange={(e) => setNewTestimony({ ...newTestimony, author: e.target.value })}
                  className="h-11 sm:h-10"
                />
                <Input
                  placeholder={tx("Entreprise", "Company")}
                  aria-label={tx("Entreprise", "Company")}
                  value={newTestimony.company}
                  onChange={(e) => setNewTestimony({ ...newTestimony, company: e.target.value })}
                  className="h-11 sm:h-10"
                />
              </div>
              <Input
                placeholder={tx("Poste de la personne", "Person's job title")}
                aria-label={tx("Poste de la personne", "Person's job title")}
                value={newTestimony.role}
                onChange={(e) => setNewTestimony({ ...newTestimony, role: e.target.value })}
                className="h-11 sm:h-10"
              />
              <Textarea
                placeholder={tx("Texte du témoignage", "Testimonial text")}
                aria-label={tx("Texte du témoignage", "Testimonial text")}
                value={newTestimony.text}
                onChange={(e) => setNewTestimony({ ...newTestimony, text: e.target.value })}
                rows={3}
              />
              <Button type="button" onClick={addTestimony} className="w-full gap-2 max-sm:h-11" variant="outline">
                <Plus className="w-4 h-4" />
                {tx("Ajouter le témoignage", "Add testimonial")}
              </Button>
            </Card>

            {/* Section demande de témoignage */}
            {!showRequestForm ? (
              <Button
                type="button"
                className="w-full gap-2 max-sm:h-11"
                onClick={() => setShowRequestForm(true)}
              >
                <Send className="w-4 h-4" />
                {tx("Demander un témoignage", "Request a testimonial")}
              </Button>
            ) : (
              <Card className="p-4 shadow-none">
                <h4 className="font-sans font-semibold mb-3 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  {tx("Demande de témoignage", "Testimonial request")}
                </h4>

                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="req_name" className="text-sm font-medium">{tx("Nom", "Name")} *</Label>
                      <Input
                        id="req_name"
                        placeholder="Ex: Pr. Jean MBOULE"
                        value={requestForm.name}
                        onChange={(e) => setRequestForm({ ...requestForm, name: e.target.value })}
                        className="h-11 sm:h-10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="req_email" className="text-sm font-medium">{tx("E-mail", "Email")} *</Label>
                      <Input
                        id="req_email"
                        type="email"
                        inputMode="email"
                        placeholder="email@exemple.com"
                        value={requestForm.email}
                        onChange={(e) => setRequestForm({ ...requestForm, email: e.target.value })}
                        className="h-11 sm:h-10"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="req_role" className="text-sm font-medium">{tx("Fonction", "Role")} *</Label>
                      <Input
                        id="req_role"
                        placeholder={tx("Ex: Professeur, employeur", "E.g. Teacher, employer")}
                        value={requestForm.role}
                        onChange={(e) => setRequestForm({ ...requestForm, role: e.target.value })}
                        className="h-11 sm:h-10"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="req_company" className="text-sm font-medium">{tx("Entreprise ou école", "Company or school")}</Label>
                      <Input
                        id="req_company"
                        placeholder="Ex: Université Omar Bongo"
                        value={requestForm.company}
                        onChange={(e) => setRequestForm({ ...requestForm, company: e.target.value })}
                        className="h-11 sm:h-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="req_message" className="text-sm font-medium">{tx("Message", "Message")}</Label>
                    <Textarea
                      id="req_message"
                      placeholder="Bonjour, je sollicite votre témoignage concernant..."
                      value={requestForm.message}
                      onChange={(e) => setRequestForm({ ...requestForm, message: e.target.value })}
                      rows={3}
                    />
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="sm:flex-1 max-sm:h-11"
                      onClick={() => setShowRequestForm(false)}
                    >
                      {tx("Annuler", "Cancel")}
                    </Button>
                    <Button
                      type="button"
                      className="sm:flex-1 gap-2 max-sm:h-11"
                      onClick={sendTestimonyRequest}
                    >
                      <Send className="w-4 h-4" />
                      {tx("Envoyer la demande", "Send request")}
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        <div className="flex justify-end mt-6 pt-4 border-t">
          <Button type="button" onClick={onClose} className="max-sm:h-11 max-sm:w-full">
            {tx("Terminer", "Done")}
          </Button>
        </div>
      </DialogContent>

      {/* Modal de prévisualisation */}
      {previewFile && (
        <Dialog open={!!previewFile} onOpenChange={() => setPreviewFile(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-sans font-semibold">
                {getFileIcon(previewFile.name)}
                {previewFile.name}
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 overflow-auto max-h-[70vh]">
              {previewFile.type === 'pdf' ? (
                <iframe src={previewFile.url} className="w-full h-[70vh]" title={previewFile.name} />
              ) : ['jpg', 'jpeg', 'png', 'gif'].includes(previewFile.type) ? (
                <img src={previewFile.url} alt={previewFile.name} className="max-w-full mx-auto" />
              ) : (
                <div className="text-center py-12">
                  <File className="w-5 h-5 mx-auto mb-3 text-muted-foreground" />
                  <p className="mb-4">{tx("Ce type de fichier ne peut pas être prévisualisé", "This file type can't be previewed")}</p>
                  <Button asChild>
                    <a href={previewFile.url} download={previewFile.name} className="gap-2">
                      <Download className="w-4 h-4" />
                      {tx("Télécharger", "Download")}
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </Dialog>
  );
};

export default SkillDomainPopup;
