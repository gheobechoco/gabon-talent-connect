import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { X, Plus, User, Camera, Sparkles, Upload, Award, Briefcase, MapPin, Mail, Phone } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";

interface Step1Props {
  data: {
    name: string;
    title: string;
    tagline: string;
    isFreelance: boolean;
    roles: string[];
    searchTypes: string[];
    projectsCount: number;
    skillsCount: number;
    description: string;
    photoUrl: string;
  };
  onChange: (field: string, value: unknown) => void;
}

const suggestedRoles = [
  "Assistant de Direction", "Chargé de Projet", "Community Manager",
  "Développeur Web", "Data Analyst", "Chef de Produit", "RH Junior",
  "Commercial", "Marketing Digital", "Comptable"
];

const suggestedSearchTypes = [
  "Stage", "Alternance", "CDI", "CDD", "Freelance", "Mission"
];

const Step1HeroIdentity = ({ data, onChange }: Step1Props) => {
  const [newRole, setNewRole] = useState("");
  const [newSearch, setNewSearch] = useState("");
  const [photoPreview, setPhotoPreview] = useState<string | null>(data.photoUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPhotoPreview(data.photoUrl || null);
  }, [data.photoUrl]);

  const addRole = (role: string) => {
    if (role && !data.roles.includes(role)) {
      onChange("roles", [...data.roles, role]);
    }
    setNewRole("");
  };

  const removeRole = (role: string) => {
    onChange("roles", data.roles.filter(r => r !== role));
  };

  const toggleSearchType = (type: string) => {
    if (data.searchTypes.includes(type)) {
      onChange("searchTypes", data.searchTypes.filter(t => t !== type));
    } else {
      onChange("searchTypes", [...data.searchTypes, type]);
    }
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Veuillez sélectionner une image (JPEG, PNG, etc.)');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("L'image ne doit pas dépasser 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPhotoPreview(result);
        onChange("photoUrl", result);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerPhotoUpload = () => {
    fileInputRef.current?.click();
  };

  const removePhoto = () => {
    setPhotoPreview(null);
    onChange("photoUrl", "");
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="flex items-center gap-3 pb-4 border-b">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-semibold">En-tête Premium</h3>
          <p className="text-sm text-muted-foreground">Créez une première impression mémorable</p>
        </div>
      </div>

      {/* Photo Upload */}
      <Card className="p-6 bg-gradient-to-br from-gray-900 to-gray-800 text-white relative overflow-hidden border-0">
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent backdrop-blur-[2px]" />
        <div className="relative z-10">
          <Label className="text-white/80 text-xs uppercase tracking-wider mb-4 block">
            Photo de profil
          </Label>
          <div className="flex items-start gap-6">
            <div className="relative shrink-0">
              <div 
                className="w-32 h-40 rounded-2xl bg-gradient-to-br from-[hsl(215,25%,25%)] to-[hsl(215,25%,20%)] p-1 shadow-2xl cursor-pointer transition-transform hover:scale-105"
                onClick={triggerPhotoUpload}
              >
                <div className="w-full h-full rounded-xl bg-gradient-to-br from-white/10 to-white/5 border-2 border-white/20 overflow-hidden shadow-inner flex items-center justify-center">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Photo" className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-white/40">
                      <Camera className="w-10 h-10 mb-2" />
                      <span className="text-[10px]">Ajouter photo</span>
                    </div>
                  )}
                </div>
              </div>

              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="absolute -top-2 -right-2 bg-white text-gray-900 rounded-lg px-2 py-1 shadow-lg"
              >
                <p className="text-xs font-bold text-primary">{data.projectsCount || 12}+</p>
                <p className="text-[7px] text-gray-600">Projets</p>
              </motion.div>

              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-accent text-white rounded-lg px-3 py-1 shadow-lg whitespace-nowrap"
              >
                <p className="text-xs font-bold">{data.skillsCount || 15}+</p>
                <p className="text-[7px] opacity-80 text-center">Compétences</p>
              </motion.div>

              {photoPreview && (
                <button
                  onClick={removePhoto}
                  className="absolute -top-1 -left-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-red-600 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <div className="flex-1 space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <Button 
                type="button" 
                variant="secondary"
                onClick={triggerPhotoUpload}
                className="w-full gap-2 bg-white/10 hover:bg-white/20 text-white border-white/20"
              >
                <Upload className="w-4 h-4" />
                {photoPreview ? "Changer la photo" : "Télécharger une photo"}
              </Button>
              <p className="text-xs text-white/50">
                Format carré recommandé • Photo professionnelle • Max 5 Mo
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Name - Full width with emphasis */}
      <Card className="p-5">
        <div className="space-y-2">
          <Label htmlFor="hero_name" className="text-base font-semibold flex items-center gap-2">
            <User className="w-4 h-4 text-primary" />
            Nom complet <span className="text-destructive">*</span>
          </Label>
          <Input
            id="hero_name"
            placeholder="SERGENT LAZARE PRINCE"
            value={data.name}
            onChange={(e) => onChange("name", e.target.value.toUpperCase())}
            className="text-lg font-bold bg-muted/50 h-12 uppercase tracking-wide"
          />
          <p className="text-xs text-muted-foreground">
            Votre nom sera affiché en majuscules pour plus d'impact
          </p>
        </div>
      </Card>

      {/* Title */}
      <Card className="p-5">
        <div className="space-y-2">
          <Label htmlFor="hero_title" className="text-base font-semibold">
            Titre professionnel <span className="text-destructive">*</span>
          </Label>
          <Input
            id="hero_title"
            placeholder="Étudiant en Communication"
            value={data.title}
            onChange={(e) => onChange("title", e.target.value)}
            maxLength={60}
          />
          <div className="text-xs text-muted-foreground text-right">{data.title.length}/60</div>
        </div>
      </Card>

      {/* Tagline */}
      <Card className="p-5">
        <div className="space-y-2">
          <Label htmlFor="hero_tagline" className="text-base font-semibold">
            Phare d'accroche <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <Textarea
              id="hero_tagline"
              placeholder="De l'idée au projet, du potentiel à l'opportunité"
              value={data.tagline}
              onChange={(e) => onChange("tagline", e.target.value)}
              maxLength={120}
              rows={2}
              className="bg-muted/50 resize-none pr-16"
            />
            <span className="absolute bottom-2 right-3 text-xs text-muted-foreground">
              {data.tagline.length}/120
            </span>
          </div>
        </div>
      </Card>

      {/* Description */}
      <Card className="p-5">
        <div className="space-y-2">
          <Label htmlFor="hero_description" className="text-base font-semibold">
            Présentation <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <Textarea
              id="hero_description"
              placeholder="Étudiant passionné et déterminé, je transforme mes compétences académiques en solutions concrètes avec une vision claire : contribuer à des projets innovants et développer mon expertise professionnelle."
              value={data.description}
              onChange={(e) => onChange("description", e.target.value)}
              maxLength={300}
              rows={4}
              className="bg-muted/50 resize-none pr-16"
            />
            <span className="absolute bottom-2 right-3 text-xs text-muted-foreground">
              {data.description.length}/300
            </span>
          </div>
        </div>
      </Card>

      {/* Stats badges */}
      <Card className="p-5">
        <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
          <Award className="w-4 h-4 text-primary" />
          Statistiques
        </h4>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="projectsCount" className="text-sm">
              Projets réalisés
            </Label>
            <Input
              id="projectsCount"
              type="number"
              min={0}
              value={data.projectsCount}
              onChange={(e) => onChange("projectsCount", parseInt(e.target.value) || 0)}
              className="bg-muted/50"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="skillsCount" className="text-sm">
              Compétences
            </Label>
            <Input
              id="skillsCount"
              type="number"
              min={0}
              value={data.skillsCount}
              onChange={(e) => onChange("skillsCount", parseInt(e.target.value) || 0)}
              className="bg-muted/50"
            />
          </div>
        </div>
      </Card>

      {/* Search Types - Toggle buttons */}
      <Card className="p-5">
        <h4 className="text-sm font-medium mb-3">Type de recherche</h4>
        <div className="flex flex-wrap gap-2">
          {suggestedSearchTypes.map((type) => (
            <Badge
              key={type}
              variant={data.searchTypes.includes(type) ? "default" : "outline"}
              className={`cursor-pointer px-4 py-2 text-sm transition-all ${
                data.searchTypes.includes(type) 
                  ? "bg-primary hover:bg-primary/90" 
                  : "hover:bg-primary/10 hover:border-primary"
              }`}
              onClick={() => toggleSearchType(type)}
            >
              {data.searchTypes.includes(type) && "✓ "}
              {type}
            </Badge>
          ))}
        </div>
      </Card>

      {/* Roles */}
      <Card className="p-5">
        <h4 className="text-sm font-medium mb-3">Rôles/Métiers recherchés</h4>
        
        {data.roles.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {data.roles.map((role) => (
              <Badge key={role} className="gap-1.5 bg-secondary text-secondary-foreground px-3 py-1.5">
                {role}
                <button onClick={() => removeRole(role)} className="ml-1 hover:text-destructive">
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        <div className="flex gap-2 mb-3">
          <Input
            placeholder="Ajouter un rôle personnalisé..."
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addRole(newRole))}
            className="bg-muted/50"
          />
          <Button type="button" variant="outline" onClick={() => addRole(newRole)}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {suggestedRoles
            .filter(r => !data.roles.includes(r))
            .slice(0, 6)
            .map((role) => (
              <Badge
                key={role}
                variant="outline"
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                onClick={() => addRole(role)}
              >
                <Plus className="w-3 h-3 mr-1" />
                {role}
              </Badge>
            ))}
        </div>
      </Card>

      {/* Freelance Toggle */}
      <Card className="p-5 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border border-green-200 dark:border-green-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <Label className="text-sm font-semibold text-green-800 dark:text-green-200">
                Disponible en Freelance
              </Label>
              <p className="text-xs text-green-600 dark:text-green-400">
                Afficher le badge "Disponible Freelance" sur votre profil
              </p>
            </div>
          </div>
          <Switch
            checked={data.isFreelance}
            onCheckedChange={(checked) => onChange("isFreelance", checked)}
            className="data-[state=checked]:bg-green-500"
          />
        </div>
      </Card>
    </div>
  );
};

export default Step1HeroIdentity;