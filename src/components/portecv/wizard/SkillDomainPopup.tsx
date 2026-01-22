import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { X, Plus, CheckCircle2, Award, MessageSquare, FileText, Building2, TrendingUp } from "lucide-react";
import { useState } from "react";

interface Skill {
  name: string;
  description: string;
  percentage: number;
  evidence: string[];
  certification?: boolean;
}

interface Testimony {
  author: string;
  role: string;
  company: string;
  text: string;
}

interface SkillDomain {
  name: string;
  icon: React.ReactNode;
  skills: Skill[];
  testimonies: Testimony[];
}

interface SkillDomainPopupProps {
  isOpen: boolean;
  onClose: () => void;
  domain: SkillDomain;
  onUpdate: (domain: SkillDomain) => void;
}

const SkillDomainPopup = ({ isOpen, onClose, domain, onUpdate }: SkillDomainPopupProps) => {
  const [newSkillName, setNewSkillName] = useState("");
  const [newEvidence, setNewEvidence] = useState<{ [key: number]: string }>({});
  const [newTestimony, setNewTestimony] = useState<Testimony>({
    author: "",
    role: "",
    company: "",
    text: "",
  });

  const addSkill = () => {
    if (newSkillName.trim()) {
      const updatedDomain = {
        ...domain,
        skills: [...domain.skills, {
          name: newSkillName,
          description: "",
          percentage: 50,
          evidence: [],
          certification: false,
        }],
      };
      onUpdate(updatedDomain);
      setNewSkillName("");
    }
  };

  const updateSkill = (index: number, field: string, value: unknown) => {
    const updatedSkills = domain.skills.map((skill, i) =>
      i === index ? { ...skill, [field]: value } : skill
    );
    onUpdate({ ...domain, skills: updatedSkills });
  };

  const removeSkill = (index: number) => {
    onUpdate({ ...domain, skills: domain.skills.filter((_, i) => i !== index) });
  };

  const addEvidence = (skillIndex: number) => {
    const evidence = newEvidence[skillIndex]?.trim();
    if (evidence) {
      const updatedSkills = domain.skills.map((skill, i) =>
        i === skillIndex ? { ...skill, evidence: [...skill.evidence, evidence] } : skill
      );
      onUpdate({ ...domain, skills: updatedSkills });
      setNewEvidence({ ...newEvidence, [skillIndex]: "" });
    }
  };

  const removeEvidence = (skillIndex: number, evidenceIndex: number) => {
    const updatedSkills = domain.skills.map((skill, i) =>
      i === skillIndex ? { ...skill, evidence: skill.evidence.filter((_, j) => j !== evidenceIndex) } : skill
    );
    onUpdate({ ...domain, skills: updatedSkills });
  };

  const addTestimony = () => {
    if (newTestimony.author.trim() && newTestimony.text.trim()) {
      onUpdate({ ...domain, testimonies: [...domain.testimonies, newTestimony] });
      setNewTestimony({ author: "", role: "", company: "", text: "" });
    }
  };

  const removeTestimony = (index: number) => {
    onUpdate({ ...domain, testimonies: domain.testimonies.filter((_, i) => i !== index) });
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 60) return "text-blue-600";
    if (percentage >= 40) return "text-yellow-600";
    return "text-gray-500";
  };

  const averageScore = domain.skills.length > 0
    ? Math.round(domain.skills.reduce((acc, s) => acc + s.percentage, 0) / domain.skills.length)
    : 0;

  const certifiedCount = domain.skills.filter(s => s.certification).length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white">
                {domain.icon}
              </div>
              <div>
                <DialogTitle className="text-xl font-bold">{domain.name}</DialogTitle>
                <p className="text-sm text-muted-foreground">
                  {domain.skills.length} compétences • Score moyen: {averageScore}%
                </p>
              </div>
            </div>
            {certifiedCount > 0 && (
              <Badge className="bg-green-100 text-green-700 border-green-300">
                <Award className="w-3 h-3 mr-1" />
                {certifiedCount} certifiée{certifiedCount > 1 ? "s" : ""}
              </Badge>
            )}
          </div>
        </DialogHeader>

        <Tabs defaultValue="competences" className="mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="competences" className="gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Compétences
            </TabsTrigger>
            <TabsTrigger value="preuves" className="gap-2">
              <FileText className="w-4 h-4" />
              Preuves
            </TabsTrigger>
            <TabsTrigger value="temoignages" className="gap-2">
              <MessageSquare className="w-4 h-4" />
              Témoignages
            </TabsTrigger>
          </TabsList>

          {/* Compétences Tab */}
          <TabsContent value="competences" className="space-y-4 mt-4">
            {domain.skills.map((skill, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold">{skill.name}</h4>
                      {skill.certification && (
                        <Badge className="bg-green-100 text-green-700 text-xs">
                          <Award className="w-3 h-3 mr-1" />
                          Certifié
                        </Badge>
                      )}
                    </div>
                    <Input
                      placeholder="Description de la compétence..."
                      value={skill.description}
                      onChange={(e) => updateSkill(index, "description", e.target.value)}
                      className="mb-3 text-sm"
                    />
                    <div className="flex items-center gap-3">
                      <Label className="text-xs text-muted-foreground min-w-[100px]">
                        Score calculé
                      </Label>
                      <Slider
                        value={[skill.percentage]}
                        onValueChange={([value]) => updateSkill(index, "percentage", value)}
                        max={100}
                        step={5}
                        className="flex-1"
                      />
                      <span className={`font-bold text-sm ${getScoreColor(skill.percentage)}`}>
                        {skill.percentage}%
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-3">
                      <input
                        type="checkbox"
                        checked={skill.certification}
                        onChange={(e) => updateSkill(index, "certification", e.target.checked)}
                        className="rounded"
                      />
                      <Label className="text-sm cursor-pointer">
                        Compétence certifiée
                      </Label>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeSkill(index)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}

            <div className="flex gap-2">
              <Input
                placeholder="Nom de la nouvelle compétence..."
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
              />
              <Button onClick={addSkill}>
                <Plus className="w-4 h-4 mr-1" />
                Ajouter
              </Button>
            </div>
          </TabsContent>

          {/* Preuves Tab */}
          <TabsContent value="preuves" className="space-y-4 mt-4">
            {domain.skills.map((skill, skillIndex) => (
              <Card key={skillIndex} className="p-4">
                <h4 className="font-semibold mb-3 flex items-center gap-2">
                  {skill.name}
                  <span className={`text-sm font-normal ${getScoreColor(skill.percentage)}`}>
                    {skill.percentage}%
                  </span>
                </h4>
                
                {skill.evidence.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {skill.evidence.map((ev, evIndex) => (
                      <Badge key={evIndex} variant="secondary" className="gap-1.5 py-1.5">
                        <CheckCircle2 className="w-3 h-3 text-green-600" />
                        {ev}
                        <button
                          onClick={() => removeEvidence(skillIndex, evIndex)}
                          className="ml-1 hover:text-destructive"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  <Input
                    placeholder="Formation, Stage, Projet..."
                    value={newEvidence[skillIndex] || ""}
                    onChange={(e) => setNewEvidence({ ...newEvidence, [skillIndex]: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addEvidence(skillIndex))}
                    className="text-sm"
                  />
                  <Button variant="outline" size="sm" onClick={() => addEvidence(skillIndex)}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {["Formation", "Stage", "1 projet", "2 projets", "Certifié"].map((suggestion) => (
                    <Badge
                      key={suggestion}
                      variant="outline"
                      className="cursor-pointer hover:bg-primary hover:text-primary-foreground text-xs"
                      onClick={() => {
                        if (!skill.evidence.includes(suggestion)) {
                          const updatedSkills = domain.skills.map((s, i) =>
                            i === skillIndex ? { ...s, evidence: [...s.evidence, suggestion] } : s
                          );
                          onUpdate({ ...domain, skills: updatedSkills });
                        }
                      }}
                    >
                      <Plus className="w-2 h-2 mr-1" />
                      {suggestion}
                    </Badge>
                  ))}
                </div>
              </Card>
            ))}
          </TabsContent>

          {/* Témoignages Tab */}
          <TabsContent value="temoignages" className="space-y-4 mt-4">
            {domain.testimonies.map((testimony, index) => (
              <Card key={index} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Building2 className="w-4 h-4 text-muted-foreground" />
                      <span className="font-semibold">{testimony.company}</span>
                      <span className="text-muted-foreground">•</span>
                      <span className="text-sm text-muted-foreground">{testimony.role}</span>
                    </div>
                    <p className="text-sm text-muted-foreground italic">"{testimony.text}"</p>
                    <p className="text-xs text-muted-foreground mt-2">— {testimony.author}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeTestimony(index)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}

            <Card className="p-4 bg-muted/30 border-dashed">
              <h4 className="font-medium mb-3 flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Ajouter un témoignage
              </h4>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <Input
                  placeholder="Nom du témoin"
                  value={newTestimony.author}
                  onChange={(e) => setNewTestimony({ ...newTestimony, author: e.target.value })}
                />
                <Input
                  placeholder="Entreprise"
                  value={newTestimony.company}
                  onChange={(e) => setNewTestimony({ ...newTestimony, company: e.target.value })}
                />
              </div>
              <Input
                placeholder="Poste du témoin"
                value={newTestimony.role}
                onChange={(e) => setNewTestimony({ ...newTestimony, role: e.target.value })}
                className="mb-3"
              />
              <Textarea
                placeholder="Témoignage..."
                value={newTestimony.text}
                onChange={(e) => setNewTestimony({ ...newTestimony, text: e.target.value })}
                rows={3}
                className="mb-3"
              />
              <Button onClick={addTestimony} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Ajouter le témoignage
              </Button>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-between mt-6 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
          <Button onClick={onClose} className="gap-2">
            <TrendingUp className="w-4 h-4" />
            Partager ce domaine
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SkillDomainPopup;
