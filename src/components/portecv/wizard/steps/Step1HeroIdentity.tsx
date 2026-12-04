import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { X, Plus, Camera, IdCard, Upload, Check, Trash2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useTx } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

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

const chipClass = (active: boolean) =>
  cn(
    "inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    active
      ? "border-primary bg-primary text-primary-foreground"
      : "border-input bg-background hover:border-primary hover:bg-primary/5"
  );

const Step1HeroIdentity = ({ data, onChange }: Step1Props) => {
  const tx = useTx();
  const [newRole, setNewRole] = useState("");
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
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-center gap-3 pb-4 border-b">
        <div className="w-10 h-10 shrink-0 rounded-md bg-primary/10 flex items-center justify-center">
          <IdCard className="w-5 h-5 text-primary" />
        </div>
        <div className="min-w-0">
          <h3 className="font-sans font-semibold">{tx("Votre identité", "Your identity")}</h3>
          <p className="text-sm text-muted-foreground">
            {tx("Nom, titre et photo affichés en haut de votre PorteCV", "Name, title and photo shown at the top of your PorteCV")}
          </p>
        </div>
      </div>

      {/* Photo Upload */}
      <Card className="p-4 sm:p-5 shadow-none">
        <Label className="text-sm font-medium mb-3 block">
          {tx("Photo de profil", "Profile photo")}
        </Label>
        <div className="flex items-start gap-4">
          <button
            type="button"
            onClick={triggerPhotoUpload}
            aria-label={photoPreview ? tx("Changer la photo", "Change photo") : tx("Ajouter une photo", "Add a photo")}
            className="w-24 h-32 shrink-0 rounded-lg border bg-muted overflow-hidden flex items-center justify-center hover:border-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {photoPreview ? (
              <img src={photoPreview} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="flex flex-col items-center justify-center gap-1 text-muted-foreground">
                <Camera className="w-5 h-5" />
                <span className="text-xs">{tx("Ajouter", "Add")}</span>
              </span>
            )}
          </button>

          <div className="flex-1 min-w-0 space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              onClick={triggerPhotoUpload}
              className="w-full gap-2 h-11 sm:h-9"
            >
              <Upload className="w-4 h-4" />
              {photoPreview ? tx("Changer la photo", "Change photo") : tx("Ajouter une photo", "Add a photo")}
            </Button>
            {photoPreview && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={removePhoto}
                className="w-full gap-2 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="w-4 h-4" />
                {tx("Retirer la photo", "Remove photo")}
              </Button>
            )}
            <p className="text-xs text-muted-foreground">
              {tx("Photo professionnelle, format portrait, 5 Mo maximum", "Professional photo, portrait format, 5 MB max")}
            </p>
          </div>
        </div>
      </Card>

      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="hero_name" className="text-sm font-medium">
          {tx("Nom complet", "Full name")} <span className="text-destructive">*</span>
        </Label>
        <Input
          id="hero_name"
          placeholder="SERGENT LAZARE PRINCE"
          value={data.name}
          onChange={(e) => onChange("name", e.target.value.toUpperCase())}
          className="h-11 sm:h-10 font-semibold uppercase"
        />
        <p className="text-xs text-muted-foreground">
          {tx("Votre nom s'affiche en majuscules", "Your name is shown in capitals")}
        </p>
      </div>

      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="hero_title" className="text-sm font-medium">
          {tx("Titre professionnel", "Professional title")} <span className="text-destructive">*</span>
        </Label>
        <Input
          id="hero_title"
          placeholder="Étudiant en Communication"
          value={data.title}
          onChange={(e) => onChange("title", e.target.value)}
          maxLength={60}
          className="h-11 sm:h-10"
        />
        <div className="text-xs text-muted-foreground text-right tabular-nums">{data.title.length}/60</div>
      </div>

      {/* Tagline */}
      <div className="space-y-2">
        <Label htmlFor="hero_tagline" className="text-sm font-medium">
          {tx("Phrase d'accroche", "Tagline")} <span className="text-destructive">*</span>
        </Label>
        <div className="relative">
          <Textarea
            id="hero_tagline"
            placeholder="De l'idée au projet, du potentiel à l'opportunité"
            value={data.tagline}
            onChange={(e) => onChange("tagline", e.target.value)}
            maxLength={120}
            rows={2}
            className="resize-none pr-16"
          />
          <span className="absolute bottom-2 right-3 text-xs text-muted-foreground tabular-nums">
            {data.tagline.length}/120
          </span>
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="hero_description" className="text-sm font-medium">
          {tx("Présentation", "About you")} <span className="text-destructive">*</span>
        </Label>
        <div className="relative">
          <Textarea
            id="hero_description"
            placeholder={tx(
              "Étudiant en 3e année à Libreville, je cherche un stage de 6 mois en communication. J'ai déjà géré les réseaux sociaux d'une association étudiante.",
              "Third-year student in Libreville, looking for a 6-month internship in communication. I already ran the social media of a student association."
            )}
            value={data.description}
            onChange={(e) => onChange("description", e.target.value)}
            maxLength={300}
            rows={4}
            className="resize-none pr-16"
          />
          <span className="absolute bottom-2 right-3 text-xs text-muted-foreground tabular-nums">
            {data.description.length}/300
          </span>
        </div>
      </div>

      {/* Stats */}
      <Card className="p-4 sm:p-5 shadow-none">
        <h4 className="font-sans text-sm font-semibold mb-3">{tx("Chiffres clés", "Key figures")}</h4>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="projectsCount" className="text-sm font-medium">
              {tx("Projets réalisés", "Projects completed")}
            </Label>
            <Input
              id="projectsCount"
              type="number"
              inputMode="numeric"
              min={0}
              value={data.projectsCount}
              onChange={(e) => onChange("projectsCount", parseInt(e.target.value) || 0)}
              className="h-11 sm:h-10 tabular-nums"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="skillsCount" className="text-sm font-medium">
              {tx("Compétences", "Skills")}
            </Label>
            <Input
              id="skillsCount"
              type="number"
              inputMode="numeric"
              min={0}
              value={data.skillsCount}
              onChange={(e) => onChange("skillsCount", parseInt(e.target.value) || 0)}
              className="h-11 sm:h-10 tabular-nums"
            />
          </div>
        </div>
      </Card>

      {/* Search Types */}
      <Card className="p-4 sm:p-5 shadow-none">
        <h4 className="font-sans text-sm font-semibold mb-3">{tx("Type de recherche", "Looking for")}</h4>
        <div className="flex flex-wrap gap-2">
          {suggestedSearchTypes.map((type) => {
            const active = data.searchTypes.includes(type);
            return (
              <button
                key={type}
                type="button"
                aria-pressed={active}
                className={chipClass(active)}
                onClick={() => toggleSearchType(type)}
              >
                {active && <Check className="w-4 h-4" aria-hidden />}
                {type}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Roles */}
      <Card className="p-4 sm:p-5 shadow-none">
        <h4 className="font-sans text-sm font-semibold mb-3">{tx("Métiers recherchés", "Target roles")}</h4>

        {data.roles.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {data.roles.map((role) => (
              <Badge key={role} variant="secondary" className="gap-1 rounded-md py-1 pl-3 pr-1 text-sm font-medium">
                {role}
                <button
                  type="button"
                  onClick={() => removeRole(role)}
                  aria-label={tx(`Retirer ${role}`, `Remove ${role}`)}
                  className="inline-flex h-6 w-6 items-center justify-center rounded hover:text-destructive"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        <div className="flex gap-2 mb-3">
          <Input
            placeholder={tx("Ajouter un métier", "Add a role")}
            aria-label={tx("Ajouter un métier", "Add a role")}
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addRole(newRole))}
            className="h-11 sm:h-10"
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => addRole(newRole)}
            aria-label={tx("Ajouter le métier", "Add role")}
            className="h-11 w-11 shrink-0 sm:h-10 sm:w-10"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {suggestedRoles
            .filter(r => !data.roles.includes(r))
            .slice(0, 6)
            .map((role) => (
              <button
                key={role}
                type="button"
                className={chipClass(false)}
                onClick={() => addRole(role)}
              >
                <Plus className="w-3.5 h-3.5" aria-hidden />
                {role}
              </button>
            ))}
        </div>
      </Card>

      {/* Freelance Toggle */}
      <Card className="p-4 sm:p-5 shadow-none">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <Label htmlFor="hero_freelance" className="text-sm font-medium">
              {tx("Disponible en freelance", "Available for freelance")}
            </Label>
            <p className="text-xs text-muted-foreground">
              {tx("Affiche le badge « Disponible freelance » sur votre profil", "Shows the “Available for freelance” badge on your profile")}
            </p>
          </div>
          <Switch
            id="hero_freelance"
            checked={data.isFreelance}
            onCheckedChange={(checked) => onChange("isFreelance", checked)}
          />
        </div>
      </Card>
    </div>
  );
};

export default Step1HeroIdentity;
