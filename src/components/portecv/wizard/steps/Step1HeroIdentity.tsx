import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, Plus, User, Camera, Sparkles, Upload } from "lucide-react";
import { useState, useRef } from "react";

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
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange("photoUrl", reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerPhotoUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-8">
      {/* Section Header */}
      <div className="flex items-center gap-3 pb-4 border-b">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold">En-tête Premium</h3>
          <p className="text-sm text-muted-foreground">La première impression compte !</p>
        </div>
      </div>

      {/* Photo Upload - Local file upload */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">Photo de profil</Label>
        <div className="flex items-center gap-6">
          <div className="relative group cursor-pointer" onClick={triggerPhotoUpload}>
            {/* Glass-like frame design inspired by reference image */}
            <div className="w-32 h-40 rounded-2xl bg-gradient-to-br from-[hsl(215,25%,20%)] to-[hsl(215,25%,15%)] p-1 shadow-xl">
              <div className="w-full h-full rounded-xl bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center overflow-hidden border-4 border-white/10 shadow-inner transition-all group-hover:border-primary/50">
                {data.photoUrl ? (
                  <img src={data.photoUrl} alt="Photo" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-12 h-12 text-muted-foreground" />
                )}
              </div>
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <Camera className="w-5 h-5 text-primary-foreground" />
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <div className="flex-1 space-y-2">
            <Button 
              type="button" 
              variant="outline" 
              onClick={triggerPhotoUpload}
              className="w-full gap-2"
            >
              <Upload className="w-4 h-4" />
              Télécharger une photo
            </Button>
            <p className="text-xs text-muted-foreground">
              Format carré recommandé • Photo professionnelle de qualité
            </p>
          </div>
        </div>
      </div>

      {/* Name - Full width with emphasis */}
      <div className="space-y-2">
        <Label htmlFor="name" className="text-base font-semibold">
          Nom complet <span className="text-destructive">*</span>
        </Label>
        <Input
          id="name"
          placeholder="SERGENT LAZARE PRINCE"
          value={data.name}
          onChange={(e) => onChange("name", e.target.value.toUpperCase())}
          className="text-lg font-bold bg-muted/50 h-12 uppercase tracking-wide"
        />
        <p className="text-xs text-muted-foreground">
          Votre nom sera affiché en majuscules pour plus d'impact
        </p>
      </div>

      {/* Tagline */}
      <div className="space-y-2">
        <Label htmlFor="tagline" className="text-base font-semibold">
          Slogan d'accroche <span className="text-destructive">*</span>
        </Label>
        <div className="relative">
          <Textarea
            id="tagline"
            placeholder="De l'idée au projet, du projet à la réalité..."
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

      {/* Status/Title */}
      <div className="space-y-2">
        <Label htmlFor="title" className="text-base font-semibold">
          Statut et Recherche <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          placeholder="Étudiant en Informatique / Recherche Stage"
          value={data.title}
          onChange={(e) => onChange("title", e.target.value)}
          maxLength={60}
          className="bg-muted/50"
        />
        <div className="text-xs text-muted-foreground flex justify-between">
          <span>Ex: Étudiant en Gestion / Futur Manager Polyvalent</span>
          <span>{data.title.length}/60</span>
        </div>
      </div>

      {/* Description personnelle */}
      <div className="space-y-2">
        <Label htmlFor="description" className="text-base font-semibold">
          Présentation personnelle <span className="text-destructive">*</span>
        </Label>
        <div className="relative">
          <Textarea
            id="description"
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
        <p className="text-xs text-muted-foreground">
          Décrivez-vous en quelques phrases inspirantes pour les recruteurs
        </p>
      </div>

      {/* Search Types - Toggle buttons */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">Type de recherche</Label>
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
      </div>

      {/* Freelance Toggle */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 rounded-xl border border-green-200 dark:border-green-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
            <span className="text-xl">💼</span>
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

      {/* Roles */}
      <div className="space-y-3">
        <Label className="text-base font-semibold">Rôles/Métiers recherchés</Label>
        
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

        <div className="flex gap-2">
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
      </div>

      {/* Stats - Only if needed */}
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
            Compétences maîtrisées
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
    </div>
  );
};

export default Step1HeroIdentity;
