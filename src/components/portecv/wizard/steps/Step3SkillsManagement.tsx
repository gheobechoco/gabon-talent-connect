import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { X, Plus, Laptop, Wrench, Filter, ListChecks, Briefcase, ShoppingCart, Truck, TrendingUp, Scale, Monitor, ChevronRight } from "lucide-react";
import { useState } from "react";
import SkillDomainPopup from "../SkillDomainPopup";

interface DigitalSkill {
  name: string;
  description: string;
  percentage: number;
}

interface SkillDomain {
  id: string;
  name: string;
  icon: React.ReactNode;
  skills: Array<{
    name: string;
    description: string;
    percentage: number;
    evidence: string[];
    certification?: boolean;
  }>;
  testimonies: Array<{
    author: string;
    role: string;
    company: string;
    text: string;
  }>;
}

interface Step3Props {
  data: {
    digitalSkills: {
      officeSuite: DigitalSkill[];
      managementTools: DigitalSkill[];
    };
    professionalDomains?: SkillDomain[];
  };
  onChange: (field: string, value: unknown) => void;
}

const defaultDomains: SkillDomain[] = [
  { id: "commerce", name: "Commerce & Vente", icon: <ShoppingCart className="w-5 h-5" />, skills: [], testimonies: [] },
  { id: "logistique", name: "Logistique & Distribution", icon: <Truck className="w-5 h-5" />, skills: [], testimonies: [] },
  { id: "marketing", name: "Marketing & Communication", icon: <TrendingUp className="w-5 h-5" />, skills: [], testimonies: [] },
  { id: "informatique", name: "Informatique & Numérique", icon: <Monitor className="w-5 h-5" />, skills: [], testimonies: [] },
  { id: "droit", name: "Droit & Gestion", icon: <Scale className="w-5 h-5" />, skills: [], testimonies: [] },
];

const suggestedOfficeSkills = [
  { name: "Word", description: "Rédaction et mise en page professionnelle" },
  { name: "Excel", description: "Tableaux croisés, formules avancées" },
  { name: "PowerPoint", description: "Présentations dynamiques et impactantes" },
  { name: "Outlook", description: "Gestion emails et calendrier" },
  { name: "Teams", description: "Collaboration et visioconférence" },
  { name: "Access", description: "Bases de données relationnelles" },
];

const suggestedManagementTools = [
  { name: "Canva", description: "Création graphique et design" },
  { name: "Trello", description: "Gestion de projet agile" },
  { name: "Notion", description: "Documentation et organisation" },
  { name: "Google Workspace", description: "Suite collaborative" },
  { name: "Slack", description: "Communication d'équipe" },
  { name: "Asana", description: "Suivi de projet" },
  { name: "Figma", description: "Design UI/UX" },
  { name: "GitHub", description: "Versioning de code" },
];

const Step3SkillsManagement = ({ data, onChange }: Step3Props) => {
  const [selectedDomain, setSelectedDomain] = useState<SkillDomain | null>(null);
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillDesc, setNewSkillDesc] = useState("");
  const [newDomainName, setNewDomainName] = useState("");
  const [showAddDomain, setShowAddDomain] = useState(false);

  const professionalDomains = data.professionalDomains || defaultDomains;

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

  const addCustomSkill = () => {
    if (newSkillName) {
      addManagementTool({ name: newSkillName, description: newSkillDesc || "Compétence personnalisée" });
      setNewSkillName("");
      setNewSkillDesc("");
    }
  };

  const addCustomDomain = () => {
    if (newDomainName.trim()) {
      const newDomain: SkillDomain = {
        id: `custom-${Date.now()}`,
        name: newDomainName,
        icon: <Briefcase className="w-5 h-5" />,
        skills: [],
        testimonies: [],
      };
      onChange("professionalDomains", [...professionalDomains, newDomain]);
      setNewDomainName("");
      setShowAddDomain(false);
    }
  };

  const updateDomain = (updatedDomain: SkillDomain) => {
    const updated = professionalDomains.map(d => 
      d.id === updatedDomain.id ? updatedDomain : d
    );
    onChange("professionalDomains", updated);
    setSelectedDomain(updatedDomain);
  };

  const removeDomain = (domainId: string) => {
    onChange("professionalDomains", professionalDomains.filter(d => d.id !== domainId));
  };

  const getSkillColor = (percentage: number) => {
    if (percentage >= 80) return "from-green-500 to-emerald-500";
    if (percentage >= 60) return "from-blue-500 to-cyan-500";
    if (percentage >= 40) return "from-yellow-500 to-orange-500";
    return "from-gray-400 to-gray-500";
  };

  const getDomainScore = (domain: SkillDomain) => {
    if (domain.skills.length === 0) return 0;
    return Math.round(domain.skills.reduce((acc, s) => acc + s.percentage, 0) / domain.skills.length);
  };

  return (
    <div className="space-y-8">
      {/* Header with filter */}
      <div className="flex items-center justify-between pb-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
            <ListChecks className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="font-semibold">Compétences & Domaines</h3>
            <p className="text-sm text-muted-foreground">
              Gérez vos compétences avec preuves et témoignages
            </p>
          </div>
        </div>
      </div>

      {/* Professional Domains Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label className="text-base font-semibold">Domaines Professionnels</Label>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setShowAddDomain(!showAddDomain)}
            className="gap-1"
          >
            <Plus className="w-4 h-4" />
            Ajouter un domaine
          </Button>
        </div>

        {showAddDomain && (
          <Card className="p-4 bg-muted/30 border-dashed">
            <div className="flex gap-2">
              <Input
                placeholder="Nom du nouveau domaine..."
                value={newDomainName}
                onChange={(e) => setNewDomainName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustomDomain())}
              />
              <Button onClick={addCustomDomain}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-2 gap-3">
          {professionalDomains.map((domain) => (
            <Card
              key={domain.id}
              className="p-4 cursor-pointer hover:shadow-lg transition-all hover:border-primary group relative"
              onClick={() => setSelectedDomain(domain)}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white shadow-sm">
                  {domain.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{domain.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {domain.skills.length} compétences
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-primary">{getDomainScore(domain)}%</p>
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
              {domain.id.startsWith("custom-") && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => { e.stopPropagation(); removeDomain(domain.id); }}
                  className="absolute top-2 right-2 h-6 w-6 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100"
                >
                  <X className="w-3 h-3" />
                </Button>
              )}
            </Card>
          ))}
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Cliquez sur un domaine pour gérer ses compétences, preuves et témoignages
        </p>
      </div>

      {/* Office Suite */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Laptop className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold">Suite Office</h3>
          <Badge variant="outline" className="ml-auto">
            {data.digitalSkills.officeSuite.length} compétences
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {data.digitalSkills.officeSuite.map((skill, index) => (
            <Card key={index} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${getSkillColor(skill.percentage)} flex items-center justify-center text-white font-bold text-sm`}>
                    {skill.percentage}%
                  </div>
                  <div>
                    <p className="font-medium">{skill.name}</p>
                    <p className="text-xs text-muted-foreground">{skill.description}</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeOfficeSkill(index)} className="h-8 w-8">
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Niveau de maîtrise</span>
                  <span className="font-medium text-foreground">{skill.percentage}%</span>
                </div>
                <Slider
                  value={[skill.percentage]}
                  onValueChange={([value]) => updateOfficeSkill(index, "percentage", value)}
                  max={100}
                  step={5}
                  className="[&_[role=slider]]:bg-primary"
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
                className="cursor-pointer hover:bg-blue-100 hover:border-blue-300 dark:hover:bg-blue-900/30 transition-colors"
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
          <Wrench className="w-5 h-5 text-orange-600" />
          <h3 className="font-semibold">Outils & Logiciels</h3>
          <Badge variant="outline" className="ml-auto">
            {data.digitalSkills.managementTools.length} outils
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {data.digitalSkills.managementTools.map((tool, index) => (
            <Card key={index} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${getSkillColor(tool.percentage)} flex items-center justify-center text-white font-bold text-sm`}>
                    {tool.percentage}%
                  </div>
                  <div>
                    <p className="font-medium">{tool.name}</p>
                    <p className="text-xs text-muted-foreground">{tool.description}</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeManagementTool(index)} className="h-8 w-8">
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Niveau de maîtrise</span>
                  <span className="font-medium text-foreground">{tool.percentage}%</span>
                </div>
                <Slider
                  value={[tool.percentage]}
                  onValueChange={([value]) => updateManagementTool(index, "percentage", value)}
                  max={100}
                  step={5}
                  className="[&_[role=slider]]:bg-orange-500"
                />
              </div>
            </Card>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {suggestedManagementTools
            .filter(t => !data.digitalSkills.managementTools.find(mt => mt.name === t.name))
            .slice(0, 8)
            .map((tool) => (
              <Badge
                key={tool.name}
                variant="outline"
                className="cursor-pointer hover:bg-orange-100 hover:border-orange-300 dark:hover:bg-orange-900/30 transition-colors"
                onClick={() => addManagementTool(tool)}
              >
                <Plus className="w-3 h-3 mr-1" /> {tool.name}
              </Badge>
            ))}
        </div>
      </div>

      {/* Custom Skill */}
      <Card className="p-4 bg-muted/30 border-dashed">
        <Label className="text-sm font-medium mb-3 block">Ajouter une compétence personnalisée</Label>
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            placeholder="Nom de la compétence"
            value={newSkillName}
            onChange={(e) => setNewSkillName(e.target.value)}
            className="bg-background"
          />
          <Input
            placeholder="Description (optionnel)"
            value={newSkillDesc}
            onChange={(e) => setNewSkillDesc(e.target.value)}
            className="bg-background"
          />
          <Button onClick={addCustomSkill} disabled={!newSkillName}>
            <Plus className="w-4 h-4 mr-1" /> Ajouter
          </Button>
        </div>
      </Card>

      {/* Domain Popup */}
      {selectedDomain && (
        <SkillDomainPopup
          isOpen={!!selectedDomain}
          onClose={() => setSelectedDomain(null)}
          domain={selectedDomain}
          onUpdate={updateDomain}
        />
      )}
    </div>
  );
};

export default Step3SkillsManagement;
