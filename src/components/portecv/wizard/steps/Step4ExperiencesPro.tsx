import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { X, Plus, Briefcase, Trophy, TrendingUp, Building2 } from "lucide-react";
import { useState } from "react";

interface Experience {
  company: string;
  position: string;
  period: string;
  imageUrl: string;
  skills: Array<{ name: string; percentage: number }>;
  result: string;
  description: string;
}

interface Step4Props {
  data: {
    experiences: Experience[];
  };
  onChange: (field: string, value: unknown) => void;
}

const Step4ExperiencesPro = ({ data, onChange }: Step4Props) => {
  const [newExpSkill, setNewExpSkill] = useState<{ [key: number]: string }>({});

  const addExperience = () => {
    onChange("experiences", [...data.experiences, {
      company: "",
      position: "",
      period: "",
      imageUrl: "",
      skills: [],
      result: "",
      description: "",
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
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h3 className="font-semibold">Expériences Acquises</h3>
            <p className="text-sm text-muted-foreground">
              Stages, jobs, projets - montrez ce que vous savez faire
            </p>
          </div>
        </div>
        <Button onClick={addExperience} className="gap-2">
          <Plus className="w-4 h-4" />
          Ajouter
        </Button>
      </div>

      {/* Experiences list */}
      {data.experiences.length === 0 ? (
        <Card className="p-8 text-center bg-muted/30 border-dashed">
          <Briefcase className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
          <p className="font-medium">Aucune expérience ajoutée</p>
          <p className="text-sm text-muted-foreground mt-1 mb-4">
            Ajoutez vos stages, jobs étudiants, bénévolat ou projets
          </p>
          <Button onClick={addExperience} variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Ajouter ma première expérience
          </Button>
        </Card>
      ) : (
        <div className="space-y-6">
          {data.experiences.map((exp, expIndex) => (
            <Card key={expIndex} className="overflow-hidden">
              {/* Header with number */}
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3 text-white">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold">
                    {expIndex + 1}
                  </div>
                  <span className="font-medium">
                    {exp.position || exp.company || `Expérience ${expIndex + 1}`}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeExperience(expIndex)}
                  className="text-white hover:bg-white/20 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="p-5 space-y-5">
                {/* Main info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-muted-foreground" />
                      Entreprise / Organisation
                    </Label>
                    <Input
                      placeholder="Restaurant Chez Maman Gabonaise"
                      value={exp.company}
                      onChange={(e) => updateExperience(expIndex, "company", e.target.value)}
                      className="bg-muted/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-muted-foreground" />
                      Poste / Rôle
                    </Label>
                    <Input
                      placeholder="Serveur & Gestion de Salle"
                      value={exp.position}
                      onChange={(e) => updateExperience(expIndex, "position", e.target.value)}
                      className="bg-muted/50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm">Période</Label>
                    <Input
                      placeholder="Étés 2022-2023"
                      value={exp.period}
                      onChange={(e) => updateExperience(expIndex, "period", e.target.value)}
                      className="bg-muted/50"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-yellow-500" />
                      Badge de succès (résultat chiffré)
                    </Label>
                    <Input
                      placeholder="+15% de pourboires, 50 clients/jour..."
                      value={exp.result}
                      onChange={(e) => updateExperience(expIndex, "result", e.target.value)}
                      className="bg-muted/50"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm">Description (optionnel)</Label>
                  <Textarea
                    placeholder="Décrivez brièvement vos missions et responsabilités..."
                    value={exp.description}
                    onChange={(e) => updateExperience(expIndex, "description", e.target.value)}
                    rows={2}
                    className="bg-muted/50 resize-none"
                  />
                </div>

                {/* Skills for this experience */}
                <div className="space-y-3 pt-3 border-t">
                  <Label className="text-sm flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    Compétences développées
                  </Label>
                  
                  {exp.skills.length > 0 && (
                    <div className="space-y-2">
                      {exp.skills.map((skill, skillIndex) => (
                        <div key={skillIndex} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                          <div className="flex-1">
                            <div className="flex justify-between text-sm mb-2">
                              <span className="font-medium">{skill.name}</span>
                              <Badge variant="outline">{skill.percentage}%</Badge>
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
                            className="shrink-0"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Input
                      placeholder="Gestion de Flux Clients, Communication..."
                      value={newExpSkill[expIndex] || ""}
                      onChange={(e) => setNewExpSkill({ ...newExpSkill, [expIndex]: e.target.value })}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addExpSkill(expIndex))}
                      className="bg-muted/30"
                    />
                    <Button variant="outline" onClick={() => addExpSkill(expIndex)}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}

          {/* Add more button */}
          <Button 
            variant="outline" 
            onClick={addExperience}
            className="w-full border-dashed gap-2"
          >
            <Plus className="w-4 h-4" />
            Ajouter une autre expérience
          </Button>
        </div>
      )}
    </div>
  );
};

export default Step4ExperiencesPro;
