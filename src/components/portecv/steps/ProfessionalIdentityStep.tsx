import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface ProfessionalIdentityStepProps {
  data: {
    professionalTitle: string;
    tagline: string;
    availability: string;
    availabilityDate: string;
  };
  onChange: (field: string, value: string) => void;
}

const availabilityOptions = [
  { value: "available", label: "Disponible immédiatement", icon: "✅" },
  { value: "soon", label: "Disponible sous 1 mois", icon: "⏳" },
  { value: "searching", label: "En recherche active", icon: "🔍" },
  { value: "internship", label: "Recherche stage uniquement", icon: "🎓" },
];

const ProfessionalIdentityStep = ({ data, onChange }: ProfessionalIdentityStepProps) => {
  return (
    <div className="space-y-6">
      {/* Professional title */}
      <div className="space-y-2">
        <Label htmlFor="professionalTitle">
          Titre professionnel <span className="text-destructive">*</span>
        </Label>
        <Input
          id="professionalTitle"
          placeholder="Ex: Étudiant en Informatique, Recherche stage en Marketing"
          value={data.professionalTitle}
          onChange={(e) => onChange("professionalTitle", e.target.value)}
          maxLength={80}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Décrivez votre profil en quelques mots</span>
          <span>{data.professionalTitle.length}/80</span>
        </div>
      </div>

      {/* Tagline */}
      <div className="space-y-2">
        <Label htmlFor="tagline">
          Phrase d'accroche <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="tagline"
          placeholder="Ex: Passionné par le développement web et l'innovation digitale, je cherche à mettre mes compétences au service d'une entreprise dynamique."
          value={data.tagline}
          onChange={(e) => onChange("tagline", e.target.value)}
          maxLength={200}
          rows={3}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Cette phrase apparaîtra en haut de votre PorteCV</span>
          <span>{data.tagline.length}/200</span>
        </div>
      </div>

      {/* Availability */}
      <div className="space-y-3">
        <Label>Disponibilité <span className="text-destructive">*</span></Label>
        <RadioGroup
          value={data.availability}
          onValueChange={(value) => onChange("availability", value)}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {availabilityOptions.map((option) => (
            <label
              key={option.value}
              className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                data.availability === option.value
                  ? "border-primary bg-primary/5"
                  : "border-muted hover:border-primary/50"
              }`}
            >
              <RadioGroupItem value={option.value} id={option.value} />
              <span className="text-xl">{option.icon}</span>
              <span className="text-sm font-medium">{option.label}</span>
            </label>
          ))}
        </RadioGroup>
      </div>

      {/* Availability date (conditional) */}
      {data.availability === "soon" && (
        <div className="space-y-2">
          <Label htmlFor="availabilityDate">Date de disponibilité</Label>
          <Input
            id="availabilityDate"
            type="date"
            value={data.availabilityDate}
            onChange={(e) => onChange("availabilityDate", e.target.value)}
          />
        </div>
      )}
    </div>
  );
};

export default ProfessionalIdentityStep;
