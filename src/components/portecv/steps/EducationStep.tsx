import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface EducationStepProps {
  data: {
    school: string;
    educationLevel: string;
    diploma: string;
    specialization: string;
    educationStartDate: string;
    educationEndDate: string;
    currentlyStudying: boolean;
  };
  onChange: (field: string, value: string | boolean) => void;
}

const gabonSchools = [
  "Université Omar Bongo (UOB)",
  "Université des Sciences et Techniques de Masuku (USTM)",
  "Université des Sciences de la Santé (USS)",
  "Institut Africain d'Informatique (IAI)",
  "École Nationale des Eaux et Forêts (ENEF)",
  "École Normale Supérieure (ENS)",
  "Institut de Technologie (IPG)",
  "BGFI Business School",
  "ISG Gabon",
  "École de Commerce et de Gestion (ECG)",
  "Autre établissement"
];

const educationLevels = [
  { value: "bac", label: "BAC" },
  { value: "bac1", label: "BAC+1 (Licence 1)" },
  { value: "bac2", label: "BAC+2 (Licence 2)" },
  { value: "bac3", label: "BAC+3 (Licence)" },
  { value: "bac4", label: "BAC+4 (Master 1)" },
  { value: "bac5", label: "BAC+5 (Master)" },
  { value: "doctorat", label: "Doctorat" },
];

const EducationStep = ({ data, onChange }: EducationStepProps) => {
  return (
    <div className="space-y-6">
      {/* School selector */}
      <div className="space-y-2">
        <Label htmlFor="school">Établissement <span className="text-destructive">*</span></Label>
        <select
          id="school"
          className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
          value={data.school}
          onChange={(e) => onChange("school", e.target.value)}
        >
          <option value="">Recherchez votre école au Gabon...</option>
          {gabonSchools.map(school => (
            <option key={school} value={school}>{school}</option>
          ))}
        </select>
        <p className="text-xs text-muted-foreground">
          Votre école pourra certifier votre PorteCV
        </p>
      </div>

      {/* Education level */}
      <div className="space-y-2">
        <Label htmlFor="educationLevel">Niveau d'étude <span className="text-destructive">*</span></Label>
        <select
          id="educationLevel"
          className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
          value={data.educationLevel}
          onChange={(e) => onChange("educationLevel", e.target.value)}
        >
          <option value="">Sélectionnez votre niveau</option>
          {educationLevels.map(level => (
            <option key={level.value} value={level.value}>{level.label}</option>
          ))}
        </select>
      </div>

      {/* Diploma */}
      <div className="space-y-2">
        <Label htmlFor="diploma">Diplôme en cours <span className="text-destructive">*</span></Label>
        <Input
          id="diploma"
          placeholder="Ex: Licence en Informatique"
          value={data.diploma}
          onChange={(e) => onChange("diploma", e.target.value)}
        />
      </div>

      {/* Specialization */}
      <div className="space-y-2">
        <Label htmlFor="specialization">Spécialisation</Label>
        <Input
          id="specialization"
          placeholder="Ex: Développement Web, Data Science"
          value={data.specialization}
          onChange={(e) => onChange("specialization", e.target.value)}
        />
      </div>

      {/* Period */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="educationStartDate">Date de début <span className="text-destructive">*</span></Label>
          <Input
            id="educationStartDate"
            type="date"
            value={data.educationStartDate}
            onChange={(e) => onChange("educationStartDate", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="educationEndDate">Date de fin prévue</Label>
          <Input
            id="educationEndDate"
            type="date"
            value={data.educationEndDate}
            disabled={data.currentlyStudying}
            onChange={(e) => onChange("educationEndDate", e.target.value)}
          />
        </div>
      </div>

      {/* Currently studying toggle */}
      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
        <div>
          <Label htmlFor="currentlyStudying" className="cursor-pointer">En cours d'étude</Label>
          <p className="text-xs text-muted-foreground">Je suis actuellement inscrit dans cet établissement</p>
        </div>
        <Switch
          id="currentlyStudying"
          checked={data.currentlyStudying}
          onCheckedChange={(checked) => onChange("currentlyStudying", checked)}
        />
      </div>
    </div>
  );
};

export default EducationStep;
