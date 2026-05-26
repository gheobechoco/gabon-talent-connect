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
  Building2, TrendingUp, Upload, Download, Eye, Send, Mail,
  Briefcase, File, Image, Sheet
} from "lucide-react";
import { useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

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

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 60) return "text-blue-600";
    if (percentage >= 40) return "text-yellow-600";
    return "text-gray-500";
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return <FileText className="w-4 h-4 text-red-500" />;
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext || '')) return <Image className="w-4 h-4 text-blue-500" />;
    if (['xls', 'xlsx'].includes(ext || '')) return <Sheet className="w-4 h-4 text-green-500" />;
    if (['doc', 'docx'].includes(ext || '')) return <FileText className="w-4 h-4 text-blue-600" />;
    return <File className="w-4 h-4 text-gray-500" />;
  };

  const averageScore = domain.skills.length > 0
    ? Math.round(domain.skills.reduce((acc, s) => acc + s.percentage, 0) / domain.skills.length)
    : 0;

  const certifiedCount = domain.skills.filter(s => s.certification).length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white">
                {domain.icon}
              </div>
              <div>
                <DialogTitle className="text-xl font-bold">{domain.name}</DialogTitle>
                <p className="text-sm text-muted-foreground">
                  {domain.skills.length} compétences • Score moyen: {averageScore}%
                </p>
              </div>
            </div>
            {certifiedCount > 0 && (
              <Badge className="bg-green-100 text-green-700 border-green-300">
                <Award className="w-3 h-3 mr-1" />
                {certifiedCount} certifiée{certifiedCount > 1 ? "s" : ""}
              </Badge>
            )}
          </div>
        </DialogHeader>

        <Tabs defaultValue="competences" className="mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="competences" className="gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Compétences
            </TabsTrigger>
            <TabsTrigger value="preuves" className="gap-2">
              <FileText className="w-4 h-4" />
              Preuves
            </TabsTrigger>
            <TabsTrigger value="temoignages" className="gap-2">
              <MessageSquare className="w-4 h-4" />
              Témoignages
            </TabsTrigger>
          </TabsList>

          {/* Compétences Tab */}
          <TabsContent value="competences" className="space-y-4 mt-4">
            {domain.skills.map((skill, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold">{skill.name}</h4>
                      {skill.certification && (
                        <Badge className="bg-green-100 text-green-700 text-xs">
                          <Award className="w-3 h-3 mr-1" />
                          Certifié
                        </Badge>
                      )}
                    </div>
                    <Input
                      placeholder="Description de la compétence..."
                      value={skill.description}
                      onChange={(e) => updateSkill(index, "description", e.target.value)}
                      className="mb-3 text-sm"
                    />
                    <div className="flex items-center gap-3">
                      <Label className="text-xs text-muted-foreground min-w-[100px]">
                        Score calculé
                      </Label>
                      <Slider
                        value={[skill.percentage]}
                        onValueChange={([value]) => updateSkill(index, "percentage", value)}
                        max={100}
                        step={5}
                        className="flex-1"
                      />
                      <span className={`font-bold text-sm ${getScoreColor(skill.percentage)}`}>
                        {skill.percentage}%
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-3">
                      <input
                        type="checkbox"
                        checked={skill.certification}
                        onChange={(e) => updateSkill(index, "certification", e.target.checked)}
                        className="rounded"
                      />
                      <Label className="text-sm cursor-pointer">
                        Compétence certifiée
                      </Label>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeSkill(index)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}

            <div className="flex gap-2">
              <Input
                placeholder="Nom de la nouvelle compétence..."
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
              />
              <Button onClick={addSkill}>
                <Plus className="w-4 h-4 mr-1" />
                Ajouter
              </Button>
            </div>
          </TabsContent>

          {/* Preuves Tab */}
          <TabsContent value="preuves" className="space-y-4 mt-4">
            {domain.skills.map((skill, skillIndex) => (
              <Card key={skillIndex} className="p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  {skill.name}
                  <span className={`text-sm font-normal ${getScoreColor(skill.percentage)}`}>
                    {skill.percentage}%
                  </span>
                </h4>
                
                {/* Liste des preuves existantes */}
                {skill.evidence.length > 0 && (
                  <div className="space-y-2 mb-4">
                    {skill.evidence.map((ev, evIndex) => (
                      <div key={evIndex} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-2">
                          {ev.startsWith('📄') ? getFileIcon(ev) : <FileText className="w-4 h-4 text-blue-500" />}
                          <span className="text-sm truncate max-w-[200px]">{ev}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {ev.startsWith('📄') && (
                            <>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-7 w-7"
                                onClick={() => handlePreview(ev)}
                              >
                                <Eye className="w-3 h-3" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7">
                                <Download className="w-3 h-3" />
                              </Button>
                            </>
                          )}
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 text-destructive"
                            onClick={() => removeEvidence(skillIndex, evIndex)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Zone d'upload de fichiers */}
                <div className="border-2 border-dashed rounded-lg p-4 text-center mb-3">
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
                    variant="outline"
                    onClick={() => fileInputRefs.current[skillIndex]?.click()}
                    disabled={uploadingForSkill === skillIndex}
                    className="w-full"
                  >
                    {uploadingForSkill === skillIndex ? (
                      <>Upload en cours...</>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Téléverser un document
                      </>
                    )}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2">
                    PDF, DOC, Images, XLS • Max 10MB
                  </p>
                </div>

                {/* Saisie de preuve textuelle */}
                <div className="flex gap-2 mb-3">
                  <Input
                    placeholder="Formation, Stage, Projet..."
                    value={newEvidence[skillIndex] || ""}
                    onChange={(e) => setNewEvidence({ ...newEvidence, [skillIndex]: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addEvidence(skillIndex))}
                    className="text-sm"
                  />
                  <Button variant="outline" size="sm" onClick={() => addEvidence(skillIndex)}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                
                {/* Suggestions rapides */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {["Formation", "Stage", "Projet académique", "Certificat", "Recommandation"].map((suggestion) => (
                    <Badge
                      key={suggestion}
                      variant="outline"
                      className="cursor-pointer hover:bg-primary hover:text-primary-foreground text-xs"
                      onClick={() => {
                        if (!skill.evidence.includes(suggestion)) {
                          const updatedSkills = domain.skills.map((s, i) =>
                            i === skillIndex ? { ...s, evidence: [...s.evidence, suggestion] } : s
                          );
                          onUpdate({ ...domain, skills: updatedSkills });
                        }
                      }}
                    >
                      <Plus className="w-2 h-2 mr-1" />
                      {suggestion}
                    </Badge>
                  ))}
                </div>
              </Card>
            ))}
          </TabsContent>

          {/* Témoignages Tab */}
          <TabsContent value="temoignages" className="space-y-4 mt-4">
            {/* Témoignages existants */}
            {domain.testimonies.map((testimony, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Building2 className="w-4 h-4 text-muted-foreground" />
                      <span className="font-semibold">{testimony.company}</span>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-sm text-muted-foreground">{testimony.role}</span>
                    </div>
                    <p className="text-sm text-muted-foreground italic">"{testimony.text}"</p>
                    <p className="text-xs text-muted-foreground mt-2">— {testimony.author}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeTestimony(index)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}

            {/* Formulaire d'ajout manuel de témoignage */}
            <Card className="p-4 bg-muted/30 border-dashed">
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Ajouter un témoignage manuellement
              </h4>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <Input
                  placeholder="Nom du témoin"
                  value={newTestimony.author}
                  onChange={(e) => setNewTestimony({ ...newTestimony, author: e.target.value })}
                />
                <Input
                  placeholder="Entreprise"
                  value={newTestimony.company}
                  onChange={(e) => setNewTestimony({ ...newTestimony, company: e.target.value })}
                />
              </div>
              <Input
                placeholder="Poste du témoin"
                value={newTestimony.role}
                onChange={(e) => setNewTestimony({ ...newTestimony, role: e.target.value })}
                className="mb-3"
              />
              <Textarea
                placeholder="Témoignage..."
                value={newTestimony.text}
                onChange={(e) => setNewTestimony({ ...newTestimony, text: e.target.value })}
                rows={3}
                className="mb-3"
              />
              <Button onClick={addTestimony} className="w-full" variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Ajouter ce témoignage
              </Button>
            </Card>

            {/* Section demande de témoignage */}
            {!showRequestForm ? (
              <Button 
                className="w-full"
                onClick={() => setShowRequestForm(true)}
              >
                <Send className="w-4 h-4 mr-2" />
                Demander un témoignage
              </Button>
            ) : (
              <Card className="p-4 border-2 border-primary/20">
                <h4 className="font-medium mb-3 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Nouvelle demande de témoignage
                </h4>
                
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Nom du témoin *</Label>
                      <Input
                        placeholder="Ex: Pr. Jean MBOULE"
                        value={requestForm.name}
                        onChange={(e) => setRequestForm({ ...requestForm, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Email *</Label>
                      <Input
                        type="email"
                        placeholder="email@exemple.com"
                        value={requestForm.email}
                        onChange={(e) => setRequestForm({ ...requestForm, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Rôle/Qualité *</Label>
                      <Input
                        placeholder="Ex: Professeur, Employeur..."
                        value={requestForm.role}
                        onChange={(e) => setRequestForm({ ...requestForm, role: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Entreprise/École</Label>
                      <Input
                        placeholder="Ex: Université Omar Bongo"
                        value={requestForm.company}
                        onChange={(e) => setRequestForm({ ...requestForm, company: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Message personnalisé</Label>
                    <Textarea
                      placeholder="Bonjour, je sollicite votre témoignage concernant..."
                      value={requestForm.message}
                      onChange={(e) => setRequestForm({ ...requestForm, message: e.target.value })}
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      className="flex-1"
                      onClick={() => setShowRequestForm(false)}
                    >
                      Annuler
                    </Button>
                    <Button 
                      className="flex-1"
                      onClick={sendTestimonyRequest}
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Envoyer la demande
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        <div className="flex justify-between mt-6 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
          <Button onClick={onClose} className="gap-2">
            <TrendingUp className="w-4 h-4" />
            Partager ce domaine
          </Button>
        </div>
      </DialogContent>

      {/* Modal de prévisualisation */}
      {previewFile && (
        <Dialog open={!!previewFile} onOpenChange={() => setPreviewFile(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {getFileIcon(previewFile.name)}
                {previewFile.name}
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 overflow-auto max-h-[70vh]">
              {previewFile.type === 'pdf' ? (
                <iframe src={previewFile.url} className="w-full h-[70vh]" />
              ) : ['jpg', 'jpeg', 'png', 'gif'].includes(previewFile.type) ? (
                <img src={previewFile.url} alt={previewFile.name} className="max-w-full mx-auto" />
              ) : (
                <div className="text-center py-12">
                  <File className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="mb-4">Ce type de fichier ne peut pas être prévisualisé</p>
                  <Button asChild>
                    <a href={previewFile.url} download={previewFile.name}>
                      <Download className="w-4 h-4 mr-2" />
                      Télécharger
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