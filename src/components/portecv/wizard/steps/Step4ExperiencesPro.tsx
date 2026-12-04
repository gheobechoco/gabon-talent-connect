import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import {
  X, Plus, Briefcase, MapPin, Calendar, CheckCircle2, Link2,
  ChevronRight, ChevronLeft, Upload, Trash2, Check, Pencil
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTx } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

interface Experience {
  company: string;
  position: string;
  period: string;
  location?: string;
  imageUrl?: string;
  imageFile?: File; // Pour stocker le fichier uploadé
  skills: Array<{ 
    name: string; 
    percentage: number;
    skillId?: string;
  }>;
  result?: string;
  description: string;
}

interface Step4Props {
  data: {
    experiences: Experience[];
  };
  onChange: (field: string, value: unknown) => void;
  availableSkills?: Array<{ 
    name: string; 
    percentage: number;
    id?: string;
    domain?: string;
  }>;
}

const Step4ExperiencesPro = ({ data, onChange, availableSkills = [] }: Step4Props) => {
  const tx = useTx();
  const [newExpSkill, setNewExpSkill] = useState<{ [key: number]: string }>({});
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [step, setStep] = useState(1);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [tempExperience, setTempExperience] = useState<Partial<Experience>>({});
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadMethod, setUploadMethod] = useState<"url" | "file">("url");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialiser les compétences disponibles si aucune n'est fournie
  const defaultSkills = [
    { name: "Gestion de stock", percentage: 70, domain: "Logistique" },
    { name: "Excel", percentage: 65, domain: "Bureautique" },
    { name: "Communication", percentage: 80, domain: "Soft Skills" },
    { name: "Service client", percentage: 75, domain: "Relation client" },
    { name: "Gestion d'équipe", percentage: 60, domain: "Management" },
    { name: "Comptabilité", percentage: 55, domain: "Finance" },
  ];

  const skillsList = availableSkills.length > 0 ? availableSkills : defaultSkills;

  // Gérer l'upload de fichier
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Vérifier le type de fichier
      if (!file.type.startsWith('image/')) {
        toast.error('Veuillez sélectionner une image (JPEG, PNG, etc.)');
        return;
      }

      // Vérifier la taille (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("L'image ne doit pas dépasser 5MB");
        return;
      }

      // Créer une URL pour la prévisualisation
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
      
      // Mettre à jour l'expérience temporaire
      setTempExperience({ 
        ...tempExperience, 
        imageFile: file,
        imageUrl: previewUrl // Pour la prévisualisation
      });
    }
  };

  // Gérer l'upload par URL
  const handleUrlChange = (url: string) => {
    setTempExperience({ ...tempExperience, imageUrl: url, imageFile: undefined });
    setImagePreview(url);
  };

  // Supprimer l'image
  const handleRemoveImage = () => {
    setImagePreview(null);
    setTempExperience({ ...tempExperience, imageUrl: undefined, imageFile: undefined });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Nettoyer les URLs objet quand le composant est démonté
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const addExperience = () => {
    setEditingIndex(data.experiences.length);
    setStep(1);
    setTempExperience({});
    setSelectedSkills([]);
    setImagePreview(null);
    setUploadMethod("url");
  };

  const startEditExperience = (index: number) => {
    const exp = data.experiences[index];
    setEditingIndex(index);
    setTempExperience(exp);
    setSelectedSkills(exp.skills.map(s => s.name));
    setImagePreview(exp.imageUrl || null);
    setStep(1);
    setUploadMethod(exp.imageFile ? "file" : "url");
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setStep(1);
    setTempExperience({});
    setSelectedSkills([]);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const saveExperience = () => {
    if (!tempExperience.company || !tempExperience.position) return;

    const newExperience = {
      company: tempExperience.company || "",
      position: tempExperience.position || "",
      period: tempExperience.period || "",
      location: tempExperience.location || "",
      imageUrl: tempExperience.imageUrl,
      imageFile: tempExperience.imageFile,
      result: tempExperience.result || "",
      description: tempExperience.description || "",
      skills: selectedSkills.map(skillName => {
        const existingSkill = skillsList.find(s => s.name === skillName);
        return {
          name: skillName,
          percentage: existingSkill?.percentage || 70,
        };
      }),
    };

    if (editingIndex !== null && editingIndex < data.experiences.length) {
      // Mise à jour
      const updated = data.experiences.map((exp, i) =>
        i === editingIndex ? newExperience : exp
      );
      onChange("experiences", updated);
    } else {
      // Ajout
      onChange("experiences", [...data.experiences, newExperience]);
    }

    cancelEdit();
  };

  const removeExperience = (index: number) => {
    onChange("experiences", data.experiences.filter((_, i) => i !== index));
  };

  const addExpSkill = (expIndex: number) => {
    const skillName = newExpSkill[expIndex];
    if (skillName) {
      const exp = data.experiences[expIndex];
      if (!exp.skills.find(s => s.name === skillName)) {
        updateExperience(expIndex, "skills", [
          ...exp.skills, 
          { name: skillName, percentage: 70 }
        ]);
      }
      setNewExpSkill({ ...newExpSkill, [expIndex]: "" });
    }
  };

  const updateExperience = (index: number, field: string, value: unknown) => {
    const updated = data.experiences.map((exp, i) =>
      i === index ? { ...exp, [field]: value } : exp
    );
    onChange("experiences", updated);
  };

  const updateExpSkill = (expIndex: number, skillIndex: number, field: string, value: unknown) => {
    const exp = data.experiences[expIndex];
    const updatedSkills = exp.skills.map((skill, i) =>
      i === skillIndex ? { ...skill, [field]: value } : skill
    );
    updateExperience(expIndex, "skills", updatedSkills);
  };

  const removeExpSkill = (expIndex: number, skillIndex: number) => {
    const exp = data.experiences[expIndex];
    updateExperience(expIndex, "skills", exp.skills.filter((_, i) => i !== skillIndex));
  };

  const toggleSkill = (skillName: string) => {
    setSelectedSkills(prev =>
      prev.includes(skillName)
        ? prev.filter(s => s !== skillName)
        : [...prev, skillName]
    );
  };

  // Prévisualisation de la carte
  const renderPreview = () => {
    if (!tempExperience.company && !tempExperience.position && !imagePreview) return null;
    const previewSrc = imagePreview || tempExperience.imageUrl;

    return (
      <Card className="overflow-hidden shadow-none">
        {previewSrc && (
          <div className="relative h-32 bg-muted">
            <img
              src={previewSrc}
              alt={tempExperience.company || tx("Aperçu", "Preview")}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
            {/* Bouton supprimer l'image (si en édition) */}
            {imagePreview && editingIndex !== null && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleRemoveImage}
                aria-label={tx("Retirer l'image", "Remove image")}
                className="absolute top-2 right-2 bg-background"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        )}

        <div className="p-4 space-y-1">
          <p className="font-sans font-semibold">{tempExperience.position || tx("Poste", "Position")}</p>
          <p className="text-sm text-muted-foreground">{tempExperience.company || tx("Entreprise", "Company")}</p>

          {(tempExperience.period || tempExperience.location) && (
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted-foreground">
              {tempExperience.period && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {tempExperience.period}
                </span>
              )}
              {tempExperience.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {tempExperience.location}
                </span>
              )}
            </div>
          )}

          {selectedSkills.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-2">
              {selectedSkills.slice(0, 3).map((skill, i) => (
                <Badge key={i} variant="secondary" className="rounded-md font-normal">
                  {skill}
                </Badge>
              ))}
              {selectedSkills.length > 3 && (
                <Badge variant="secondary" className="rounded-md font-normal tabular-nums">
                  +{selectedSkills.length - 3}
                </Badge>
              )}
            </div>
          )}
        </div>
      </Card>
    );
  };

  const stepLabels = [
    tx("Informations", "Details"),
    tx("Compétences", "Skills"),
    tx("Vérification", "Review"),
  ];

  const stepMotion = {
    initial: { opacity: 0, x: 12 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -12 },
    transition: { type: "spring" as const, stiffness: 400, damping: 35 },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 pb-4 border-b">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 shrink-0 rounded-md bg-primary/10 flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <h3 className="font-sans font-semibold">{tx("Expériences professionnelles", "Work experience")}</h3>
            <p className="text-sm text-muted-foreground">
              {tx("Stages, emplois et projets", "Internships, jobs and projects")}
            </p>
          </div>
        </div>
        {data.experiences.length > 0 && (
          <Button type="button" onClick={addExperience} className="gap-2 shrink-0" disabled={editingIndex !== null}>
            <Plus className="w-4 h-4" />
            {tx("Ajouter", "Add")}
          </Button>
        )}
      </div>

      {/* Liste des expériences existantes */}
      {data.experiences.length > 0 && editingIndex === null && (
        <div className="space-y-3">
          {data.experiences.map((exp, index) => (
            <Card key={index} className="flex items-stretch overflow-hidden shadow-none transition-colors hover:border-primary">
              <button
                type="button"
                onClick={() => startEditExperience(index)}
                aria-label={tx(`Modifier ${exp.position}`, `Edit ${exp.position}`)}
                className="flex flex-1 min-w-0 gap-3 p-3 sm:p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
              >
                <span className="w-14 h-14 shrink-0 rounded-md bg-muted overflow-hidden flex items-center justify-center">
                  {exp.imageUrl ? (
                    <img
                      src={exp.imageUrl}
                      alt=""
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  ) : (
                    <Briefcase className="w-5 h-5 text-muted-foreground" />
                  )}
                </span>
                <span className="flex-1 min-w-0 space-y-1">
                  <span className="block font-sans font-semibold truncate">{exp.position}</span>
                  <span className="block text-sm text-muted-foreground truncate">{exp.company}</span>
                  {(exp.period || exp.location) && (
                    <span className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      {exp.period && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> {exp.period}
                        </span>
                      )}
                      {exp.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {exp.location}
                        </span>
                      )}
                    </span>
                  )}
                  {exp.result && (
                    <span className="flex items-center gap-1.5 text-sm">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-primary" />
                      <span className="truncate">{exp.result}</span>
                    </span>
                  )}
                  {exp.skills.length > 0 && (
                    <span className="flex flex-wrap gap-1 pt-1">
                      {exp.skills.slice(0, 4).map((skill, i) => (
                        <Badge key={i} variant="secondary" className="rounded-md font-normal tabular-nums">
                          {skill.name} · {skill.percentage}%
                        </Badge>
                      ))}
                    </span>
                  )}
                </span>
              </button>

              <div className="flex flex-col items-center gap-1 p-1 sm:p-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => startEditExperience(index)}
                  aria-label={tx("Modifier", "Edit")}
                  className="text-muted-foreground"
                >
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeExperience(index)}
                  aria-label={tx("Supprimer l'expérience", "Delete experience")}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Formulaire d'édition/ajout */}
      {editingIndex !== null && (
        <Card className="p-4 sm:p-5 shadow-none">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h4 className="font-sans font-semibold">
              {editingIndex < data.experiences.length ? tx("Modifier l'expérience", "Edit experience") : tx("Nouvelle expérience", "New experience")}
            </h4>
            <Button type="button" variant="ghost" size="icon" onClick={cancelEdit} aria-label={tx("Fermer", "Close")}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Stepper */}
          <ol className="flex items-center gap-2 mb-6" aria-label={tx("Étapes", "Steps")}>
            {stepLabels.map((label, i) => {
              const s = i + 1;
              const done = step > s;
              const current = step === s;
              return (
                <li key={s} className="flex flex-1 min-w-0 items-center gap-2" aria-current={current ? "step" : undefined}>
                  <span
                    className={cn(
                      "w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-xs font-medium tabular-nums",
                      done || current ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {done ? <Check className="w-3.5 h-3.5" /> : s}
                  </span>
                  <span className={cn("hidden sm:block text-xs truncate", current ? "font-medium" : "text-muted-foreground")}>
                    {label}
                  </span>
                  {s < 3 && <span className={cn("flex-1 h-px", done ? "bg-primary" : "bg-border")} />}
                </li>
              );
            })}
          </ol>

          <AnimatePresence mode="wait" initial={false}>
            {/* Étape 1: Informations de base */}
            {step === 1 && (
              <motion.div key="step1" {...stepMotion} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="exp_company" className="text-sm font-medium">{tx("Entreprise", "Company")} *</Label>
                    <Input
                      id="exp_company"
                      placeholder="Ex: CECA Gabon"
                      value={tempExperience.company || ''}
                      onChange={(e) => setTempExperience({
                        ...tempExperience,
                        company: e.target.value
                      })}
                      className="h-11 sm:h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="exp_position" className="text-sm font-medium">{tx("Poste", "Position")} *</Label>
                    <Input
                      id="exp_position"
                      placeholder="Ex: Assistant Logistique"
                      value={tempExperience.position || ''}
                      onChange={(e) => setTempExperience({
                        ...tempExperience,
                        position: e.target.value
                      })}
                      className="h-11 sm:h-10"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="exp_period" className="text-sm font-medium">{tx("Période", "Period")}</Label>
                    <Input
                      id="exp_period"
                      placeholder="Ex: 2023-2024"
                      value={tempExperience.period || ''}
                      onChange={(e) => setTempExperience({
                        ...tempExperience,
                        period: e.target.value
                      })}
                      className="h-11 sm:h-10"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="exp_location" className="text-sm font-medium">{tx("Lieu", "Location")}</Label>
                    <Input
                      id="exp_location"
                      placeholder="Ex: Libreville"
                      value={tempExperience.location || ''}
                      onChange={(e) => setTempExperience({
                        ...tempExperience,
                        location: e.target.value
                      })}
                      className="h-11 sm:h-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="exp_result" className="text-sm font-medium">{tx("Résultat obtenu (facultatif)", "Result achieved (optional)")}</Label>
                  <Input
                    id="exp_result"
                    placeholder="Ex: +20% d'efficacité, 50 clients/jour..."
                    value={tempExperience.result || ''}
                    onChange={(e) => setTempExperience({
                      ...tempExperience,
                      result: e.target.value
                    })}
                    className="h-11 sm:h-10"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="exp_description" className="text-sm font-medium">{tx("Description", "Description")}</Label>
                  <Textarea
                    id="exp_description"
                    placeholder={tx("Vos missions et responsabilités", "Your tasks and responsibilities")}
                    value={tempExperience.description || ''}
                    onChange={(e) => setTempExperience({
                      ...tempExperience,
                      description: e.target.value
                    })}
                    rows={3}
                  />
                </div>

                {/* Section Image avec choix URL ou Fichier */}
                <div className="space-y-3 p-4 rounded-lg border">
                  <p className="text-sm font-medium">{tx("Image (facultatif)", "Image (optional)")}</p>

                  <div className="grid grid-cols-2 gap-2" role="group" aria-label={tx("Source de l'image", "Image source")}>
                    <Button
                      type="button"
                      variant={uploadMethod === "url" ? "secondary" : "outline"}
                      onClick={() => setUploadMethod("url")}
                      aria-pressed={uploadMethod === "url"}
                      className={cn("gap-2 max-sm:h-11", uploadMethod === "url" && "border border-primary")}
                    >
                      <Link2 className="w-4 h-4" />
                      {tx("Lien", "Link")}
                    </Button>
                    <Button
                      type="button"
                      variant={uploadMethod === "file" ? "secondary" : "outline"}
                      onClick={() => setUploadMethod("file")}
                      aria-pressed={uploadMethod === "file"}
                      className={cn("gap-2 max-sm:h-11", uploadMethod === "file" && "border border-primary")}
                    >
                      <Upload className="w-4 h-4" />
                      {tx("Fichier", "File")}
                    </Button>
                  </div>

                  {uploadMethod === "url" ? (
                    <Input
                      type="url"
                      inputMode="url"
                      placeholder="https://exemple.com/image.jpg"
                      aria-label={tx("Lien de l'image", "Image link")}
                      value={tempExperience.imageUrl || ''}
                      onChange={(e) => handleUrlChange(e.target.value)}
                      className="h-11 sm:h-10"
                    />
                  ) : (
                    <div className="space-y-2">
                      <button
                        type="button"
                        className="w-full border border-dashed rounded-lg p-5 text-center hover:bg-muted/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                        <span className="block text-sm font-medium">{tx("Choisir une image", "Choose an image")}</span>
                        <span className="block text-xs text-muted-foreground mt-1">
                          {tx("PNG ou JPG, 5 Mo maximum", "PNG or JPG, 5 MB max")}
                        </span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        onChange={handleFileUpload}
                        accept="image/png,image/jpeg,image/jpg,image/gif"
                      />
                    </div>
                  )}
                </div>

                {/* Prévisualisation */}
                {renderPreview()}

                <div className="flex justify-end">
                  <Button
                    type="button"
                    onClick={() => setStep(2)}
                    disabled={!tempExperience.company || !tempExperience.position}
                    className="gap-2 max-sm:h-11 max-sm:w-full"
                  >
                    {tx("Continuer", "Continue")} <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Étape 2: Compétences associées */}
            {step === 2 && (
              <motion.div key="step2" {...stepMotion} className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {tx("Choisissez les compétences utilisées dans cette expérience", "Pick the skills you used in this experience")}
                </p>

                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {skillsList.map((skill, i) => {
                    const selected = selectedSkills.includes(skill.name);
                    return (
                      <button
                        key={i}
                        type="button"
                        aria-pressed={selected}
                        className={cn(
                          "w-full p-3 rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          selected ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                        )}
                        onClick={() => toggleSkill(skill.name)}
                      >
                        <span className="flex items-center justify-between gap-3">
                          <span className="flex-1 min-w-0">
                            <span className="flex flex-wrap items-center gap-2">
                              <span className="font-medium">{skill.name}</span>
                              {skill.domain && (
                                <Badge variant="outline" className="rounded-md text-[11px] font-normal">
                                  {skill.domain}
                                </Badge>
                              )}
                            </span>
                            <span className="flex items-center gap-2 mt-2">
                              <span className="text-xs text-muted-foreground">{tx("Niveau", "Level")}</span>
                              <span className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
                                <span
                                  className="block h-full bg-primary rounded-full"
                                  style={{ width: `${skill.percentage}%` }}
                                />
                              </span>
                              <span className="text-xs font-medium tabular-nums">{skill.percentage}%</span>
                            </span>
                          </span>
                          <span
                            className={cn(
                              "w-5 h-5 shrink-0 rounded border flex items-center justify-center",
                              selected ? "border-primary bg-primary text-primary-foreground" : "border-input"
                            )}
                            aria-hidden
                          >
                            {selected && <Check className="w-3.5 h-3.5" />}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setStep(1)} className="gap-2 max-sm:h-11">
                    <ChevronLeft className="w-4 h-4" /> {tx("Retour", "Back")}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setStep(3)}
                    className="flex-1 gap-2 max-sm:h-11"
                    disabled={selectedSkills.length === 0}
                  >
                    {tx("Vérifier", "Review")} <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Étape 3: Récapitulatif */}
            {step === 3 && (
              <motion.div key="step3" {...stepMotion} className="space-y-4">
                <h5 className="font-sans font-semibold">{tx("Récapitulatif", "Summary")}</h5>

                {renderPreview()}

                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 p-4 rounded-lg border text-sm">
                  <dt className="text-muted-foreground">{tx("Entreprise", "Company")}</dt>
                  <dd className="min-w-0 break-words">{tempExperience.company}</dd>
                  <dt className="text-muted-foreground">{tx("Poste", "Position")}</dt>
                  <dd className="min-w-0 break-words">{tempExperience.position}</dd>
                  {tempExperience.period && (
                    <>
                      <dt className="text-muted-foreground">{tx("Période", "Period")}</dt>
                      <dd className="min-w-0 break-words">{tempExperience.period}</dd>
                    </>
                  )}
                  {tempExperience.location && (
                    <>
                      <dt className="text-muted-foreground">{tx("Lieu", "Location")}</dt>
                      <dd className="min-w-0 break-words">{tempExperience.location}</dd>
                    </>
                  )}
                  {tempExperience.result && (
                    <>
                      <dt className="text-muted-foreground">{tx("Résultat", "Result")}</dt>
                      <dd className="min-w-0 break-words">{tempExperience.result}</dd>
                    </>
                  )}
                </dl>

                <div>
                  <p className="text-sm font-medium mb-2 tabular-nums">
                    {tx("Compétences associées", "Linked skills")} ({selectedSkills.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selectedSkills.map((skill, i) => (
                      <Badge key={i} variant="secondary" className="rounded-md px-2.5 py-1 font-normal">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => setStep(2)} className="gap-2 max-sm:h-11">
                    <ChevronLeft className="w-4 h-4" /> {tx("Retour", "Back")}
                  </Button>
                  <Button
                    type="button"
                    onClick={saveExperience}
                    className="flex-1 gap-2 max-sm:h-11"
                  >
                    <Check className="w-4 h-4" />
                    {editingIndex < data.experiences.length ? tx("Enregistrer", "Save") : tx("Ajouter l'expérience", "Add experience")}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      )}

      {/* Message si aucune expérience */}
      {data.experiences.length === 0 && editingIndex === null && (
        <Card className="p-6 text-center shadow-none border-dashed">
          <Briefcase className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
          <p className="font-medium">{tx("Aucune expérience ajoutée", "No experience yet")}</p>
          <p className="text-sm text-muted-foreground mt-1 mb-4">
            {tx("Ajoutez vos stages, emplois ou projets", "Add your internships, jobs or projects")}
          </p>
          <Button type="button" onClick={addExperience} className="gap-2 max-sm:h-11">
            <Plus className="w-4 h-4" />
            {tx("Ajouter une expérience", "Add experience")}
          </Button>
        </Card>
      )}
    </div>
  );
};

export default Step4ExperiencesPro;
