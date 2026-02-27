import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { X, Plus } from "lucide-react";

interface Skill {
  name: string;
  level: number;
}

interface Language {
  name: string;
  level: string;
}

interface SkillsStepProps {
  data: {
    skills: Skill[];
    languages: Language[];
    softSkills: string[];
  };
  onChange: (field: string, value: Skill[] | Language[] | string[]) => void;
}

const suggestedSkills = [
  "JavaScript", "Python", "Excel", "Word", "PowerPoint",
  "React", "Node.js", "SQL", "Photoshop", "Marketing Digital",
  "Comptabilité", "Gestion de projet", "Communication", "Data Analysis"
];

const languageOptions = [
  "Anglais", "Espagnol", "Chinois", "Arabe", "Allemand",
  "Portugais", "Fang", "Punu", "Nzebi", "Téké", "Myènè"
];

const languageLevels = ["Débutant", "Intermédiaire", "Avancé", "Courant", "Natif"];

const softSkillsOptions = [
  "Communication", "Leadership", "Travail d'équipe", "Résolution de problèmes",
  "Adaptabilité", "Créativité", "Organisation", "Gestion du temps"
];

const SkillsStep = ({ data, onChange }: SkillsStepProps) => {
  const [newSkill, setNewSkill] = useState("");
  const [newLanguage, setNewLanguage] = useState("");

  const addSkill = (skillName: string) => {
    if (skillName && !data.skills.some(s => s.name.toLowerCase() === skillName.toLowerCase())) {
      onChange("skills", [...data.skills, { name: skillName, level: 50 }]);
      setNewSkill("");
    }
  };

  const removeSkill = (index: number) => {
    onChange("skills", data.skills.filter((_, i) => i !== index));
  };

  const updateSkillLevel = (index: number, level: number) => {
    const updated = [...data.skills];
    updated[index].level = level;
    onChange("skills", updated);
  };

  const addLanguage = (langName: string) => {
    if (langName && !data.languages.some(l => l.name.toLowerCase() === langName.toLowerCase())) {
      onChange("languages", [...data.languages, { name: langName, level: "Intermédiaire" }]);
      setNewLanguage("");
    }
  };

  const removeLanguage = (index: number) => {
    onChange("languages", data.languages.filter((_, i) => i !== index));
  };

  const updateLanguageLevel = (index: number, level: string) => {
    const updated = [...data.languages];
    updated[index].level = level;
    onChange("languages", updated);
  };

  const toggleSoftSkill = (skill: string) => {
    if (data.softSkills.includes(skill)) {
      onChange("softSkills", data.softSkills.filter(s => s !== skill));
    } else {
      onChange("softSkills", [...data.softSkills, skill]);
    }
  };

  return (
    <div className="space-y-8">
      {/* Technical Skills */}
      <div className="space-y-4">
        <div>
          <Label>Compétences techniques <span className="text-destructive">*</span></Label>
          <p className="text-xs text-muted-foreground mt-1">
            Ajoutez vos compétences et indiquez votre niveau de maîtrise
          </p>
        </div>

        {/* Skill input */}
        <div className="flex gap-2">
          <Input
            placeholder="Ajouter une compétence..."
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill(newSkill))}
          />
          <Button type="button" onClick={() => addSkill(newSkill)} size="icon">
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Suggestions */}
        <div className="flex flex-wrap gap-2">
          {suggestedSkills
            .filter(s => !data.skills.some(ds => ds.name.toLowerCase() === s.toLowerCase()))
            .slice(0, 6)
            .map(skill => (
              <Badge
                key={skill}
                variant="outline"
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                onClick={() => addSkill(skill)}
              >
                + {skill}
              </Badge>
            ))}
        </div>

        {/* Skills list with levels */}
        <div className="space-y-3">
          {data.skills.map((skill, index) => (
            <div key={index} className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
              <Badge className="shrink-0">{skill.name}</Badge>
              <div className="flex-1">
                <Slider
                  value={[skill.level]}
                  onValueChange={([val]) => updateSkillLevel(index, val)}
                  max={100}
                  step={10}
                  className="w-full"
                />
              </div>
              <span className="text-xs text-muted-foreground w-12 text-right">{skill.level}%</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0 h-8 w-8"
                onClick={() => removeSkill(index)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Languages */}
      <div className="space-y-4">
        <div>
          <Label>Langues <span className="text-destructive">*</span></Label>
          <p className="text-xs text-muted-foreground mt-1">
            Français est ajouté par défaut
          </p>
        </div>

        {/* Default French */}
        {!data.languages.some(l => l.name === "Français") && (
          <Button
            type="button"
            variant="outline"
            onClick={() => onChange("languages", [{ name: "Français", level: "Natif" }, ...data.languages])}
            className="w-full"
          >
            + Ajouter Français (Natif)
          </Button>
        )}

        {/* Language selector */}
        <div className="flex gap-2">
          <select
            className="flex-1 h-10 px-3 rounded-md border border-input bg-background text-sm"
            value={newLanguage}
            onChange={(e) => setNewLanguage(e.target.value)}
          >
            <option value="">Ajouter une langue...</option>
            {languageOptions
              .filter(l => !data.languages.some(dl => dl.name === l))
              .map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
          </select>
          <Button type="button" onClick={() => addLanguage(newLanguage)} size="icon">
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Languages list */}
        <div className="space-y-2">
          {data.languages.map((lang, index) => (
            <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <span className="font-medium flex-1">{lang.name}</span>
              <select
                className="h-8 px-2 rounded border border-input bg-background text-sm"
                value={lang.level}
                onChange={(e) => updateLanguageLevel(index, e.target.value)}
              >
                {languageLevels.map(level => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => removeLanguage(index)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Soft Skills */}
      <div className="space-y-4">
        <Label>Compétences personnelles (Soft Skills)</Label>
        <div className="grid grid-cols-2 gap-2">
          {softSkillsOptions.map(skill => (
            <label
              key={skill}
              className={`flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                data.softSkills.includes(skill)
                  ? "border-primary bg-primary/5"
                  : "border-muted hover:border-primary/50"
              }`}
            >
              <input
                type="checkbox"
                checked={data.softSkills.includes(skill)}
                onChange={() => toggleSoftSkill(skill)}
                className="sr-only"
              />
              <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                data.softSkills.includes(skill) ? "bg-primary border-primary" : "border-muted-foreground"
              }`}>
                {data.softSkills.includes(skill) && (
                  <svg className="w-3 h-3 text-primary-foreground" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                  </svg>
                )}
              </div>
              <span className="text-sm">{skill}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SkillsStep;
