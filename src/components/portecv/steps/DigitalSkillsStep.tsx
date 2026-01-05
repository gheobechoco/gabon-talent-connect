import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { X, Plus, Laptop, Briefcase } from "lucide-react";
import { useState } from "react";

interface DigitalSkill {
  name: string;
  description: string;
  percentage: number;
}

interface Experience {
  company: string;
  position: string;
  period: string;
  imageUrl: string;
  skills: Array<{ name: string; percentage: number }>;
  result: string;
}

interface DigitalSkillsStepProps {
  data: {
    digitalSkills: {
      officeSuite: DigitalSkill[];
      managementTools: DigitalSkill[];
    };
    experiences: Experience[];
  };
  onChange: (field: string, value: unknown) => void;
}

const suggestedOfficeSkills = [
  { name: "Word", description: "Rédaction et mise en page professionnelle" },
  { name: "Excel", description: "Tableaux croisés, formules avancées" },
  { name: "PowerPoint", description: "Présentations dynamiques et impactantes" },
  { name: "Outlook", description: "Gestion emails et calendrier" },
  { name: "Teams", description: "Collaboration et visioconférence" },
];

const suggestedManagementTools = [
  { name: "Canva", description: "Création graphique et design" },
  { name: "Trello", description: "Gestion de projet agile" },
  { name: "Notion", description: "Documentation et organisation" },
  { name: "Google Workspace", description: "Suite collaborative" },
  { name: "Slack", description: "Communication d'équipe" },
];

const DigitalSkillsStep = ({ data, onChange }: DigitalSkillsStepProps) => {
  const [newExpSkill, setNewExpSkill] = useState<{ [key: number]: string }>({});

  const addOfficeSkill = (skill: { name: string; description: string }) => {
    if (!data.digitalSkills.officeSuite.find(s => s.name === skill.name)) {
      onChange("digitalSkills", {
        ...data.digitalSkills,
        officeSuite: [...data.digitalSkills.officeSuite, { ...skill, percentage: 70 }],
      });
    }
  };

  const updateOfficeSkill = (index: number, field: string, value: unknown) => {
    const updated = data.digitalSkills.officeSuite.map((skill, i) =>
      i === index ? { ...skill, [field]: value } : skill
    );
    onChange("digitalSkills", { ...data.digitalSkills, officeSuite: updated });
  };

  const removeOfficeSkill = (index: number) => {
    onChange("digitalSkills", {
      ...data.digitalSkills,
      officeSuite: data.digitalSkills.officeSuite.filter((_, i) => i !== index),
    });
  };

  const addManagementTool = (tool: { name: string; description: string }) => {
    if (!data.digitalSkills.managementTools.find(t => t.name === tool.name)) {
      onChange("digitalSkills", {
        ...data.digitalSkills,
        managementTools: [...data.digitalSkills.managementTools, { ...tool, percentage: 70 }],
      });
    }
  };

  const updateManagementTool = (index: number, field: string, value: unknown) => {
    const updated = data.digitalSkills.managementTools.map((tool, i) =>
      i === index ? { ...tool, [field]: value } : tool
    );
    onChange("digitalSkills", { ...data.digitalSkills, managementTools: updated });
  };

  const removeManagementTool = (index: number) => {
    onChange("digitalSkills", {
      ...data.digitalSkills,
      managementTools: data.digitalSkills.managementTools.filter((_, i) => i !== index),
    });
  };

  const addExperience = () => {
    onChange("experiences", [...data.experiences, {
      company: "",
      position: "",
      period: "",
      imageUrl: "",
      skills: [],
      result: "",
    }]);
  };

  const updateExperience = (index: number, field: string, value: unknown) => {
    const updated = data.experiences.map((exp, i) =>
      i === index ? { ...exp, [field]: value } : exp
    );
    onChange("experiences", updated);
  };

  const removeExperience = (index: number) => {
    onChange("experiences", data.experiences.filter((_, i) => i !== index));
  };

  const addExpSkill = (expIndex: number) => {
    const skillName = newExpSkill[expIndex];
    if (skillName) {
      const exp = data.experiences[expIndex];
      if (!exp.skills.find(s => s.name === skillName)) {
        updateExperience(expIndex, "skills", [...exp.skills, { name: skillName, percentage: 70 }]);
      }
      setNewExpSkill({ ...newExpSkill, [expIndex]: "" });
    }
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

  return (
    <div className="space-y-8">
      {/* Office Suite */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Laptop className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Suite Office</h3>
        </div>

        <div className="space-y-3">
          {data.digitalSkills.officeSuite.map((skill, index) => (
            <Card key={index} className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-medium">{skill.name}</p>
                  <p className="text-sm text-muted-foreground">{skill.description}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeOfficeSkill(index)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Niveau</span>
                  <span className="font-medium">{skill.percentage}%</span>
                </div>
                <Slider
                  value={[skill.percentage]}
                  onValueChange={([value]) => updateOfficeSkill(index, "percentage", value)}
                  max={100}
                  step={5}
                />
              </div>
            </Card>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {suggestedOfficeSkills
            .filter(s => !data.digitalSkills.officeSuite.find(os => os.name === s.name))
            .map((skill) => (
              <Badge
                key={skill.name}
                variant="outline"
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                onClick={() => addOfficeSkill(skill)}
              >
                <Plus className="w-3 h-3 mr-1" /> {skill.name}
              </Badge>
            ))}
        </div>
      </div>

      {/* Management Tools */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Laptop className="w-5 h-5 text-accent" />
          <h3 className="text-lg font-semibold">Outils de Gestion</h3>
        </div>

        <div className="space-y-3">
          {data.digitalSkills.managementTools.map((tool, index) => (
            <Card key={index} className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-medium">{tool.name}</p>
                  <p className="text-sm text-muted-foreground">{tool.description}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeManagementTool(index)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Niveau</span>
                  <span className="font-medium">{tool.percentage}%</span>
                </div>
                <Slider
                  value={[tool.percentage]}
                  onValueChange={([value]) => updateManagementTool(index, "percentage", value)}
                  max={100}
                  step={5}
                />
              </div>
            </Card>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {suggestedManagementTools
            .filter(t => !data.digitalSkills.managementTools.find(mt => mt.name === t.name))
            .map((tool) => (
              <Badge
                key={tool.name}
                variant="outline"
                className="cursor-pointer hover:bg-accent hover:text-accent-foreground"
                onClick={() => addManagementTool(tool)}
              >
                <Plus className="w-3 h-3 mr-1" /> {tool.name}
              </Badge>
            ))}
        </div>
      </div>

      {/* Experiences */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold">Expériences Professionnelles</h3>
          </div>
          <Button variant="outline" size="sm" onClick={addExperience}>
            <Plus className="w-4 h-4 mr-1" /> Ajouter
          </Button>
        </div>

        {data.experiences.length === 0 && (
          <Card className="p-6 text-center text-muted-foreground">
            <Briefcase className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>Aucune expérience ajoutée</p>
            <p className="text-sm">Ajoutez vos stages, jobs étudiants ou projets</p>
          </Card>
        )}

        {data.experiences.map((exp, expIndex) => (
          <Card key={expIndex} className="p-4 space-y-4">
            <div className="flex items-start justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Expérience {expIndex + 1}
              </span>
              <Button variant="ghost" size="icon" onClick={() => removeExperience(expIndex)}>
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Entreprise</Label>
                <Input
                  placeholder="Restaurant Chez Maman Gabonaise"
                  value={exp.company}
                  onChange={(e) => updateExperience(expIndex, "company", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Poste</Label>
                <Input
                  placeholder="Serveur & Gestion de Salle"
                  value={exp.position}
                  onChange={(e) => updateExperience(expIndex, "position", e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Période</Label>
                <Input
                  placeholder="Étés 2022-2023"
                  value={exp.period}
                  onChange={(e) => updateExperience(expIndex, "period", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Résultat chiffré</Label>
                <Input
                  placeholder="+15% de pourboires"
                  value={exp.result}
                  onChange={(e) => updateExperience(expIndex, "result", e.target.value)}
                />
              </div>
            </div>

            {/* Skills for this experience */}
            <div className="space-y-3">
              <Label>Compétences développées</Label>
              {exp.skills.map((skill, skillIndex) => (
                <div key={skillIndex} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex justify-between text-sm mb-1">
                      <span>{skill.name}</span>
                      <span>{skill.percentage}%</span>
                    </div>
                    <Slider
                      value={[skill.percentage]}
                      onValueChange={([value]) => updateExpSkill(expIndex, skillIndex, "percentage", value)}
                      max={100}
                      step={5}
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeExpSkill(expIndex, skillIndex)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              <div className="flex gap-2">
                <Input
                  placeholder="Gestion de Flux Clients"
                  value={newExpSkill[expIndex] || ""}
                  onChange={(e) => setNewExpSkill({ ...newExpSkill, [expIndex]: e.target.value })}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addExpSkill(expIndex))}
                />
                <Button variant="outline" size="icon" onClick={() => addExpSkill(expIndex)}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default DigitalSkillsStep;
