import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, GripVertical, Briefcase } from "lucide-react";

interface Experience {
  type: string;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
  skills: string[];
}

interface Project {
  name: string;
  description: string;
  technologies: string[];
  url: string;
}

interface ExperienceStepProps {
  data: {
    experiences: Experience[];
    projects: Project[];
  };
  onChange: (field: string, value: Experience[] | Project[]) => void;
}

const experienceTypes = [
  { value: "internship", label: "Stage" },
  { value: "job", label: "Emploi" },
  { value: "project", label: "Projet professionnel" },
  { value: "volunteer", label: "Bénévolat" },
];

const ExperienceStep = ({ data, onChange }: ExperienceStepProps) => {
  const [newTech, setNewTech] = useState("");

  const addExperience = () => {
    onChange("experiences", [
      ...data.experiences,
      {
        type: "internship",
        title: "",
        company: "",
        location: "",
        startDate: "",
        endDate: "",
        current: false,
        description: "",
        skills: [],
      },
    ]);
  };

  const updateExperience = (index: number, field: string, value: string | boolean | string[]) => {
    const updated = [...data.experiences];
    updated[index] = { ...updated[index], [field]: value };
    onChange("experiences", updated);
  };

  const removeExperience = (index: number) => {
    onChange("experiences", data.experiences.filter((_, i) => i !== index));
  };

  const addProject = () => {
    onChange("projects", [
      ...data.projects,
      { name: "", description: "", technologies: [], url: "" },
    ]);
  };

  const updateProject = (index: number, field: string, value: string | string[]) => {
    const updated = [...data.projects];
    updated[index] = { ...updated[index], [field]: value };
    onChange("projects", updated);
  };

  const removeProject = (index: number) => {
    onChange("projects", data.projects.filter((_, i) => i !== index));
  };

  const addTechToProject = (index: number, tech: string) => {
    if (tech && !data.projects[index].technologies.includes(tech)) {
      const updated = [...data.projects];
      updated[index].technologies = [...updated[index].technologies, tech];
      onChange("projects", updated);
      setNewTech("");
    }
  };

  return (
    <div className="space-y-8">
      {/* Experiences */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-base">Expériences professionnelles</Label>
            <p className="text-xs text-muted-foreground mt-1">
              Stages, emplois, projets professionnels
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addExperience}>
            <Plus className="w-4 h-4 mr-1" /> Ajouter
          </Button>
        </div>

        {data.experiences.length === 0 && (
          <div className="text-center py-8 bg-muted/30 rounded-lg border-2 border-dashed">
            <Briefcase className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground text-sm">
              Aucune expérience ajoutée
            </p>
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={addExperience}
              className="mt-2"
            >
              + Ajouter votre première expérience
            </Button>
          </div>
        )}

        {data.experiences.map((exp, index) => (
          <Card key={index} className="relative">
            <div className="absolute left-2 top-1/2 -translate-y-1/2 cursor-grab text-muted-foreground">
              <GripVertical className="w-4 h-4" />
            </div>
            <CardContent className="pt-6 pl-8 space-y-4">
              <div className="flex justify-between items-start">
                <select
                  className="h-8 px-2 rounded border border-input bg-background text-sm"
                  value={exp.type}
                  onChange={(e) => updateExperience(index, "type", e.target.value)}
                >
                  {experienceTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive"
                  onClick={() => removeExperience(index)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Poste / Titre</Label>
                  <Input
                    placeholder="Ex: Développeur stagiaire"
                    value={exp.title}
                    onChange={(e) => updateExperience(index, "title", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Entreprise / Organisation</Label>
                  <Input
                    placeholder="Nom de l'entreprise"
                    value={exp.company}
                    onChange={(e) => updateExperience(index, "company", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date de début</Label>
                  <Input
                    type="date"
                    value={exp.startDate}
                    onChange={(e) => updateExperience(index, "startDate", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Date de fin</Label>
                  <Input
                    type="date"
                    value={exp.endDate}
                    disabled={exp.current}
                    onChange={(e) => updateExperience(index, "endDate", e.target.value)}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  checked={exp.current}
                  onCheckedChange={(checked) => updateExperience(index, "current", checked)}
                />
                <Label className="text-sm">Poste actuel</Label>
              </div>

              <div className="space-y-2">
                <Label>Description des missions</Label>
                <Textarea
                  placeholder="Décrivez vos missions et réalisations..."
                  value={exp.description}
                  onChange={(e) => updateExperience(index, "description", e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Academic Projects */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-base">Projets académiques</Label>
            <p className="text-xs text-muted-foreground mt-1">
              Projets réalisés pendant vos études
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addProject}>
            <Plus className="w-4 h-4 mr-1" /> Ajouter
          </Button>
        </div>

        {data.projects.map((project, index) => (
          <Card key={index}>
            <CardContent className="pt-6 space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex-1 space-y-2">
                  <Label>Nom du projet</Label>
                  <Input
                    placeholder="Ex: Application de gestion de stock"
                    value={project.name}
                    onChange={(e) => updateProject(index, "name", e.target.value)}
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive ml-2"
                  onClick={() => removeProject(index)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  placeholder="Décrivez le projet, ses objectifs et vos contributions..."
                  value={project.description}
                  onChange={(e) => updateProject(index, "description", e.target.value)}
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label>Technologies utilisées</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Ajouter une technologie..."
                    value={newTech}
                    onChange={(e) => setNewTech(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTechToProject(index, newTech);
                      }
                    }}
                  />
                  <Button type="button" size="icon" onClick={() => addTechToProject(index, newTech)}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {project.technologies.map((tech, ti) => (
                    <Badge key={ti} variant="secondary" className="gap-1">
                      {tech}
                      <button
                        type="button"
                        onClick={() => {
                          const updated = [...data.projects];
                          updated[index].technologies = updated[index].technologies.filter((_, i) => i !== ti);
                          onChange("projects", updated);
                        }}
                        className="ml-1 hover:text-destructive"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Lien (GitHub, demo...)</Label>
                <Input
                  placeholder="https://..."
                  value={project.url}
                  onChange={(e) => updateProject(index, "url", e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ExperienceStep;
