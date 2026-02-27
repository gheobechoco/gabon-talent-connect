import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { X, Plus, User } from "lucide-react";
import { useState } from "react";

interface HeroStepProps {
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
  "Développeur Web", "Data Analyst", "Chef de Produit", "RH Junior"
];

const suggestedSearchTypes = [
  "Stage", "Alternance", "CDI", "CDD", "Freelance", "Mission"
];

const HeroStep = ({ data, onChange }: HeroStepProps) => {
  const [newRole, setNewRole] = useState("");
  const [newSearchType, setNewSearchType] = useState("");

  const addRole = (role: string) => {
    if (role && !data.roles.includes(role)) {
      onChange("roles", [...data.roles, role]);
    }
    setNewRole("");
  };

  const removeRole = (role: string) => {
    onChange("roles", data.roles.filter(r => r !== role));
  };

  const addSearchType = (type: string) => {
    if (type && !data.searchTypes.includes(type)) {
      onChange("searchTypes", [...data.searchTypes, type]);
    }
    setNewSearchType("");
  };

  const removeSearchType = (type: string) => {
    onChange("searchTypes", data.searchTypes.filter(t => t !== type));
  };

  return (
    <div className="space-y-6">
      {/* Photo Upload */}
      <div className="space-y-2">
        <Label>Photo de profil</Label>
        <div className="flex items-center gap-4">
          <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center overflow-hidden border-2 border-dashed border-muted-foreground/30">
            {data.photoUrl ? (
              <img src={data.photoUrl} alt="Photo" className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-muted-foreground" />
            )}
          </div>
          <div className="flex-1">
            <Input
              placeholder="URL de votre photo"
              value={data.photoUrl}
              onChange={(e) => onChange("photoUrl", e.target.value)}
            />
            <p className="text-xs text-muted-foreground mt-1">Format 4:5 recommandé • Max 2MB</p>
          </div>
        </div>
      </div>

      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="name">
          Nom complet <span className="text-destructive">*</span>
        </Label>
        <Input
          id="name"
          placeholder="Geoff MOUELET"
          value={data.name}
          onChange={(e) => onChange("name", e.target.value)}
        />
      </div>

      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">
          Titre professionnel <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          placeholder="Étudiant en Gestion & Futur Manager Polyvalent"
          value={data.title}
          onChange={(e) => onChange("title", e.target.value)}
          maxLength={60}
        />
        <div className="text-xs text-muted-foreground text-right">{data.title.length}/60</div>
      </div>

      {/* Tagline */}
      <div className="space-y-2">
        <Label htmlFor="tagline">
          Phrase d'accroche <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="tagline"
          placeholder="Transformer les défis en opportunités, une compétence à la fois"
          value={data.tagline}
          onChange={(e) => onChange("tagline", e.target.value)}
          maxLength={120}
          rows={2}
        />
        <div className="text-xs text-muted-foreground text-right">{data.tagline.length}/120</div>
      </div>

      {/* Freelance Toggle */}
      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
        <div>
          <Label className="text-sm font-medium">Disponible en Freelance</Label>
          <p className="text-xs text-muted-foreground">Afficher le badge freelance</p>
        </div>
        <Switch
          checked={data.isFreelance}
          onCheckedChange={(checked) => onChange("isFreelance", checked)}
        />
      </div>

      {/* Roles */}
      <div className="space-y-3">
        <Label>Rôles recherchés</Label>
        <div className="flex flex-wrap gap-2">
          {data.roles.map((role) => (
            <Badge key={role} variant="secondary" className="gap-1">
              {role}
              <button onClick={() => removeRole(role)} className="ml-1 hover:text-destructive">
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Ajouter un rôle..."
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addRole(newRole))}
          />
          <Button type="button" size="icon" variant="outline" onClick={() => addRole(newRole)}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-1">
          {suggestedRoles.filter(r => !data.roles.includes(r)).slice(0, 4).map((role) => (
            <Badge
              key={role}
              variant="outline"
              className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
              onClick={() => addRole(role)}
            >
              + {role}
            </Badge>
          ))}
        </div>
      </div>

      {/* Search Types */}
      <div className="space-y-3">
        <Label>Types de recherche</Label>
        <div className="flex flex-wrap gap-2">
          {data.searchTypes.map((type) => (
            <Badge key={type} className="gap-1 bg-accent text-accent-foreground">
              {type}
              <button onClick={() => removeSearchType(type)} className="ml-1 hover:text-destructive">
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          {suggestedSearchTypes.filter(t => !data.searchTypes.includes(t)).map((type) => (
            <Badge
              key={type}
              variant="outline"
              className="cursor-pointer hover:bg-accent hover:text-accent-foreground"
              onClick={() => addSearchType(type)}
            >
              + {type}
            </Badge>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="projectsCount">Nombre de projets</Label>
          <Input
            id="projectsCount"
            type="number"
            min={0}
            value={data.projectsCount}
            onChange={(e) => onChange("projectsCount", parseInt(e.target.value) || 0)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="skillsCount">Nombre de compétences</Label>
          <Input
            id="skillsCount"
            type="number"
            min={0}
            value={data.skillsCount}
            onChange={(e) => onChange("skillsCount", parseInt(e.target.value) || 0)}
          />
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description courte</Label>
        <Textarea
          id="description"
          placeholder="Étudiant gabonais passionné par la gestion de projets et le management..."
          value={data.description}
          onChange={(e) => onChange("description", e.target.value)}
          maxLength={300}
          rows={4}
        />
        <div className="text-xs text-muted-foreground text-right">{data.description.length}/300</div>
      </div>
    </div>
  );
};

export default HeroStep;
