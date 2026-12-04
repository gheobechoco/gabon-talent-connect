import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { X, Plus, Laptop, Wrench, ListChecks, Briefcase, ShoppingCart, Truck, TrendingUp, Scale, Monitor, ChevronRight } from "lucide-react";
import { useState } from "react";
import SkillDomainPopup from "../SkillDomainPopup";
import { useTx } from "@/contexts/LanguageContext";

const suggestionChip =
  "inline-flex h-9 items-center gap-1.5 rounded-md border border-input bg-background px-3 text-sm transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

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
  const tx = useTx();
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

  const getDomainScore = (domain: SkillDomain) => {
    if (domain.skills.length === 0) return 0;
    return Math.round(domain.skills.reduce((acc, s) => acc + s.percentage, 0) / domain.skills.length);
  };

  const renderSkillCard = (
    skill: DigitalSkill,
    index: number,
    onRemove: (i: number) => void,
    onUpdate: (i: number, field: string, value: unknown) => void,
  ) => (
    <Card key={index} className="p-4 shadow-none">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <p className="font-medium">{skill.name}</p>
          <p className="text-xs text-muted-foreground">{skill.description}</p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => onRemove(index)}
          aria-label={tx(`Retirer ${skill.name}`, `Remove ${skill.name}`)}
          className="shrink-0 text-muted-foreground hover:text-destructive"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
      <div className="space-y-3">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{tx("Niveau de maîtrise", "Proficiency")}</span>
          <span className="font-medium text-foreground tabular-nums">{skill.percentage}%</span>
        </div>
        <Slider
          value={[skill.percentage]}
          onValueChange={([value]) => onUpdate(index, "percentage", value)}
          max={100}
          step={5}
          aria-label={tx(`Niveau de ${skill.name}`, `${skill.name} level`)}
          className="py-2"
        />
      </div>
    </Card>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b">
        <div className="w-10 h-10 shrink-0 rounded-md bg-primary/10 flex items-center justify-center">
          <ListChecks className="w-5 h-5 text-primary" />
        </div>
        <div className="min-w-0">
          <h3 className="font-sans font-semibold">{tx("Compétences et domaines", "Skills and fields")}</h3>
          <p className="text-sm text-muted-foreground">
            {tx("Vos compétences, avec preuves et témoignages", "Your skills, with evidence and testimonials")}
          </p>
        </div>
      </div>

      {/* Professional Domains */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-sans font-semibold">{tx("Domaines professionnels", "Professional fields")}</h4>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowAddDomain(!showAddDomain)}
            aria-expanded={showAddDomain}
            className="gap-1"
          >
            <Plus className="w-4 h-4" />
            {tx("Ajouter un domaine", "Add a field")}
          </Button>
        </div>

        {showAddDomain && (
          <Card className="p-4 shadow-none border-dashed">
            <div className="flex gap-2">
              <Input
                placeholder={tx("Nom du domaine", "Field name")}
                aria-label={tx("Nom du domaine", "Field name")}
                value={newDomainName}
                onChange={(e) => setNewDomainName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustomDomain())}
                className="h-11 sm:h-10"
              />
              <Button type="button" onClick={addCustomDomain} className="shrink-0 max-sm:h-11">
                {tx("Ajouter", "Add")}
              </Button>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {professionalDomains.map((domain) => (
            <div
              key={domain.id}
              className="flex items-center rounded-lg border bg-card transition-colors hover:border-primary"
            >
              <button
                type="button"
                onClick={() => setSelectedDomain(domain)}
                className="flex flex-1 min-w-0 min-h-14 items-center gap-3 p-3 text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="w-9 h-9 shrink-0 rounded-md bg-primary/10 text-primary flex items-center justify-center [&_svg]:w-[18px] [&_svg]:h-[18px]">
                  {domain.icon ?? <Briefcase />}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-medium text-sm truncate">{domain.name}</span>
                  <span className="block text-xs text-muted-foreground tabular-nums">
                    {domain.skills.length} {tx("compétences", "skills")}
                    {domain.skills.length > 0 && ` · ${getDomainScore(domain)} %`}
                  </span>
                </span>
                <ChevronRight className="w-4 h-4 shrink-0 text-muted-foreground" />
              </button>
              {domain.id.startsWith("custom-") && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeDomain(domain.id)}
                  aria-label={tx(`Supprimer ${domain.name}`, `Delete ${domain.name}`)}
                  className="mr-1 shrink-0 text-muted-foreground hover:text-destructive"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>
          ))}
        </div>

        <p className="text-xs text-muted-foreground">
          {tx("Ouvrez un domaine pour gérer ses compétences, preuves et témoignages", "Open a field to manage its skills, evidence and testimonials")}
        </p>
      </div>

      {/* Office Suite */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Laptop className="w-5 h-5 text-muted-foreground" />
          <h4 className="font-sans font-semibold">{tx("Suite Office", "Office suite")}</h4>
          <Badge variant="outline" className="ml-auto tabular-nums">
            {data.digitalSkills.officeSuite.length} {tx("compétences", "skills")}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {data.digitalSkills.officeSuite.map((skill, index) =>
            renderSkillCard(skill, index, removeOfficeSkill, updateOfficeSkill)
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {suggestedOfficeSkills
            .filter(s => !data.digitalSkills.officeSuite.find(os => os.name === s.name))
            .map((skill) => (
              <button
                key={skill.name}
                type="button"
                className={suggestionChip}
                onClick={() => addOfficeSkill(skill)}
              >
                <Plus className="w-3.5 h-3.5" aria-hidden /> {skill.name}
              </button>
            ))}
        </div>
      </div>

      {/* Management Tools */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Wrench className="w-5 h-5 text-muted-foreground" />
          <h4 className="font-sans font-semibold">{tx("Outils et logiciels", "Tools and software")}</h4>
          <Badge variant="outline" className="ml-auto tabular-nums">
            {data.digitalSkills.managementTools.length} {tx("outils", "tools")}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {data.digitalSkills.managementTools.map((tool, index) =>
            renderSkillCard(tool, index, removeManagementTool, updateManagementTool)
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {suggestedManagementTools
            .filter(t => !data.digitalSkills.managementTools.find(mt => mt.name === t.name))
            .slice(0, 8)
            .map((tool) => (
              <button
                key={tool.name}
                type="button"
                className={suggestionChip}
                onClick={() => addManagementTool(tool)}
              >
                <Plus className="w-3.5 h-3.5" aria-hidden /> {tool.name}
              </button>
            ))}
        </div>
      </div>

      {/* Custom Skill */}
      <Card className="p-4 shadow-none border-dashed">
        <p className="text-sm font-medium mb-3">{tx("Ajouter une autre compétence", "Add another skill")}</p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            placeholder={tx("Nom de la compétence", "Skill name")}
            aria-label={tx("Nom de la compétence", "Skill name")}
            value={newSkillName}
            onChange={(e) => setNewSkillName(e.target.value)}
            className="h-11 sm:h-10"
          />
          <Input
            placeholder={tx("Description (facultatif)", "Description (optional)")}
            aria-label={tx("Description", "Description")}
            value={newSkillDesc}
            onChange={(e) => setNewSkillDesc(e.target.value)}
            className="h-11 sm:h-10"
          />
          <Button type="button" onClick={addCustomSkill} disabled={!newSkillName} className="gap-1 max-sm:h-11">
            <Plus className="w-4 h-4" /> {tx("Ajouter", "Add")}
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
