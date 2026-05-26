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
  X, Plus, Briefcase, Trophy, TrendingUp, Building2, 
  MapPin, Calendar, CheckCircle2, Image, Link2, ChevronRight,
  ChevronLeft, Upload, Eye, Star, Award, GraduationCap,
  FolderCheck, Code, Database, Globe, Smartphone, Trash2,
  RefreshCw, Download
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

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

    return (
      <Card className="relative overflow-hidden h-48 mb-4 group">
        {/* Image de fond */}
        {imagePreview ? (
          <img 
            src={imagePreview} 
            alt={tempExperience.company || "Prévisualisation"}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : tempExperience.imageUrl ? (
          <img 
            src={tempExperience.imageUrl} 
            alt={tempExperience.company}
            className="absolute inset-0 w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-purple-600" />
        )}
        
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
        
        {/* Contenu */}
        <div className="relative h-full p-4 flex flex-col justify-end text-white">
          <div className="flex items-center gap-2 mb-1">
            <Badge className="bg-blue-500/90 text-white border-none text-xs">
              {tempExperience.position || "Poste"}
            </Badge>
            {tempExperience.result && (
              <Badge className="bg-green-500/90 text-white border-none text-xs">
                Résultat
              </Badge>
            )}
          </div>
          
          <h4 className="font-bold text-lg">{tempExperience.company || "Entreprise"}</h4>
          
          <div className="flex items-center gap-3 mt-1 text-xs text-white/80">
            {tempExperience.period && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" /> {tempExperience.period}
              </span>
            )}
            {tempExperience.location && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {tempExperience.location}
              </span>
            )}
          </div>

          {selectedSkills.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {selectedSkills.slice(0, 3).map((skill, i) => (
                <span key={i} className="text-[10px] bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-full">
                  {skill}
                </span>
              ))}
              {selectedSkills.length > 3 && (
                <span className="text-[10px] bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-full">
                  +{selectedSkills.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bouton supprimer l'image (si en édition) */}
        {imagePreview && editingIndex !== null && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRemoveImage}
            className="absolute top-2 right-2 bg-black/50 text-white hover:bg-black/70 rounded-full"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </Card>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h3 className="font-semibold">Expériences Professionnelles</h3>
            <p className="text-sm text-muted-foreground">
              Stages, emplois, projets - ajoutez une image de fond
            </p>
          </div>
        </div>
        <Button onClick={addExperience} className="gap-2" disabled={editingIndex !== null}>
          <Plus className="w-4 h-4" />
          Ajouter
        </Button>
      </div>

      {/* Liste des expériences existantes */}
      {data.experiences.length > 0 && editingIndex === null && (
        <div className="space-y-4">
          {data.experiences.map((exp, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="relative overflow-hidden group cursor-pointer hover:shadow-lg transition-all"
                onClick={() => startEditExperience(index)}>
                {/* Image de fond */}
                {exp.imageUrl ? (
                  <img 
                    src={exp.imageUrl} 
                    alt={exp.company}
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-purple-600" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/30" />
                
                <div className="relative p-5 text-white">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-bold text-lg">{exp.position}</h4>
                      <p className="text-sm text-white/80">{exp.company}</p>
                    </div>
                    <Badge className="bg-primary/90 text-white border-none">
                      {exp.period}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-white/70 mb-3">
                    {exp.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {exp.location}
                      </span>
                    )}
                  </div>

                  {exp.result && (
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-500/90 rounded-lg mb-3">
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="text-sm font-medium">{exp.result}</span>
                    </div>
                  )}

                  {exp.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {exp.skills.slice(0, 4).map((skill, i) => (
                        <span key={i} className="text-[10px] bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full">
                          {skill.name} • {skill.percentage}%
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Bouton supprimer */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeExperience(index);
                    }}
                    className="absolute top-2 right-2 text-white hover:bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Formulaire d'édition/ajout */}
      {editingIndex !== null && (
        <Card className="p-6 border-2 border-primary/30">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-lg flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary" />
              {editingIndex < data.experiences.length ? "Modifier l'expérience" : "Nouvelle expérience"}
            </h4>
            <Button variant="ghost" size="icon" onClick={cancelEdit}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          {/* Stepper */}
          <div className="flex items-center justify-between mb-6">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                  ${step > s ? 'bg-green-500 text-white' : 
                    step === s ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}
                >
                  {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
                </div>
                {s < 3 && (
                  <div className={`flex-1 h-1 mx-2 rounded ${
                    step > s ? 'bg-green-500' : 'bg-muted'
                  }`} />
                )}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {/* Étape 1: Informations de base */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Entreprise *</Label>
                    <Input
                      placeholder="Ex: CECA Gabon"
                      value={tempExperience.company || ''}
                      onChange={(e) => setTempExperience({ 
                        ...tempExperience, 
                        company: e.target.value 
                      })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Poste *</Label>
                    <Input
                      placeholder="Ex: Assistant Logistique"
                      value={tempExperience.position || ''}
                      onChange={(e) => setTempExperience({ 
                        ...tempExperience, 
                        position: e.target.value 
                      })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Période</Label>
                    <Input
                      placeholder="Ex: 2023-2024"
                      value={tempExperience.period || ''}
                      onChange={(e) => setTempExperience({ 
                        ...tempExperience, 
                        period: e.target.value 
                      })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Localisation</Label>
                    <Input
                      placeholder="Ex: Libreville"
                      value={tempExperience.location || ''}
                      onChange={(e) => setTempExperience({ 
                        ...tempExperience, 
                        location: e.target.value 
                      })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Résultat obtenu (optionnel)</Label>
                  <Input
                    placeholder="Ex: +20% d'efficacité, 50 clients/jour..."
                    value={tempExperience.result || ''}
                    onChange={(e) => setTempExperience({ 
                      ...tempExperience, 
                      result: e.target.value 
                    })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    placeholder="Décrivez vos missions et responsabilités..."
                    value={tempExperience.description || ''}
                    onChange={(e) => setTempExperience({ 
                      ...tempExperience, 
                      description: e.target.value 
                    })}
                    rows={3}
                  />
                </div>

                {/* Section Image avec choix URL ou Fichier */}
                <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
                  <Label className="text-sm font-medium">Image de fond</Label>
                  
                  <div className="flex gap-2 mb-3">
                    <Button
                      type="button"
                      variant={uploadMethod === "url" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setUploadMethod("url")}
                      className="flex-1"
                    >
                      <Link2 className="w-4 h-4 mr-2" />
                      URL
                    </Button>
                    <Button
                      type="button"
                      variant={uploadMethod === "file" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setUploadMethod("file")}
                      className="flex-1"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Télécharger
                    </Button>
                  </div>

                  {uploadMethod === "url" ? (
                    <div className="flex gap-2">
                      <Input
                        placeholder="https://exemple.com/image.jpg"
                        value={tempExperience.imageUrl || ''}
                        onChange={(e) => handleUrlChange(e.target.value)}
                        className="flex-1"
                      />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div 
                        className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm font-medium">Cliquez pour sélectionner une image</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          PNG, JPG, JPEG (Max 5 Mo)
                        </p>
                      </div>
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
                    onClick={() => setStep(2)} 
                    disabled={!tempExperience.company || !tempExperience.position}
                    className="gap-2"
                  >
                    Suivant <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Étape 2: Compétences associées */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <p className="text-sm text-muted-foreground mb-4">
                  Sélectionnez les compétences mises en œuvre dans cette expérience
                </p>

                <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
                  {skillsList.map((skill, i) => (
                    <div
                      key={i}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all
                        ${selectedSkills.includes(skill.name) 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border hover:border-primary/30'}`}
                      onClick={() => toggleSkill(skill.name)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{skill.name}</span>
                            {skill.domain && (
                              <Badge variant="outline" className="text-[10px]">
                                {skill.domain}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs text-muted-foreground">Niveau de base:</span>
                            <div className="w-24 h-1.5 bg-secondary rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-primary rounded-full"
                                style={{ width: `${skill.percentage}%` }}
                              />
                            </div>
                            <span className="text-xs font-medium">{skill.percentage}%</span>
                          </div>
                        </div>
                        {selectedSkills.includes(skill.name) && (
                          <CheckCircle2 className="w-5 h-5 text-primary" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3 pt-4">
                  <Button variant="outline" onClick={() => setStep(1)} className="gap-2">
                    <ChevronLeft className="w-4 h-4" /> Retour
                  </Button>
                  <Button 
                    onClick={() => setStep(3)} 
                    className="flex-1 gap-2"
                    disabled={selectedSkills.length === 0}
                  >
                    Vérifier et finaliser <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Étape 3: Récapitulatif */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <h5 className="font-medium mb-3">Récapitulatif de l'expérience</h5>
                
                {renderPreview()}

                <div className="space-y-2 p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm"><span className="font-medium">Entreprise:</span> {tempExperience.company}</p>
                  <p className="text-sm"><span className="font-medium">Poste:</span> {tempExperience.position}</p>
                  {tempExperience.period && (
                    <p className="text-sm"><span className="font-medium">Période:</span> {tempExperience.period}</p>
                  )}
                  {tempExperience.location && (
                    <p className="text-sm"><span className="font-medium">Localisation:</span> {tempExperience.location}</p>
                  )}
                  {tempExperience.result && (
                    <p className="text-sm"><span className="font-medium">Résultat:</span> {tempExperience.result}</p>
                  )}
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Compétences associées ({selectedSkills.length}) :</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedSkills.map((skill, i) => (
                      <Badge key={i} variant="secondary" className="px-3 py-1">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button variant="outline" onClick={() => setStep(2)} className="gap-2">
                    <ChevronLeft className="w-4 h-4" /> Modifier
                  </Button>
                  <Button 
                    onClick={saveExperience} 
                    className="flex-1 bg-primary hover:bg-primary/90 gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {editingIndex < data.experiences.length ? "Mettre à jour" : "Ajouter l'expérience"}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      )}

      {/* Message si aucune expérience */}
      {data.experiences.length === 0 && editingIndex === null && (
        <Card className="p-8 text-center bg-muted/30 border-dashed">
          <Briefcase className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
          <p className="font-medium">Aucune expérience ajoutée</p>
          <p className="text-sm text-muted-foreground mt-1 mb-4">
            Ajoutez vos stages, emplois ou projets avec une image de fond
          </p>
          <Button onClick={addExperience} variant="outline" className="gap-2">
            <Plus className="w-4 h-4" />
            Ajouter ma première expérience
          </Button>
        </Card>
      )}
    </div>
  );
};

export default Step4ExperiencesPro;