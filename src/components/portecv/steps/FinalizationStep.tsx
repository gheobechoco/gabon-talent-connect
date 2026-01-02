import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Check } from "lucide-react";

interface FinalizationStepProps {
  data: {
    theme: string;
    visibility: string;
    contactPreference: string;
    enableVideo: boolean;
    videoUrl: string;
  };
  onChange: (field: string, value: string | boolean) => void;
}

const themes = [
  { id: "classic", name: "Classique", color: "bg-primary", description: "Professionnel et élégant" },
  { id: "modern", name: "Moderne", color: "bg-emerald-600", description: "Frais et dynamique" },
  { id: "minimal", name: "Minimaliste", color: "bg-gray-800", description: "Simple et épuré" },
  { id: "african", name: "Afrique", color: "bg-amber-600", description: "Couleurs chaudes" },
];

const visibilityOptions = [
  { 
    value: "public", 
    icon: "🌍", 
    label: "Public", 
    description: "Visible par tous les recruteurs de la plateforme" 
  },
  { 
    value: "school_only", 
    icon: "🏫", 
    label: "École uniquement", 
    description: "Seulement votre école et les recruteurs approuvés" 
  },
  { 
    value: "private_link", 
    icon: "🔗", 
    label: "Lien privé", 
    description: "Uniquement avec le lien que vous partagez" 
  },
];

const contactOptions = [
  { 
    value: "calendly", 
    icon: "📅", 
    label: "Calendly", 
    description: "Les recruteurs prennent rendez-vous directement" 
  },
  { 
    value: "contact_form", 
    icon: "📝", 
    label: "Formulaire de contact", 
    description: "Les recruteurs vous envoient un message" 
  },
  { 
    value: "email_only", 
    icon: "✉️", 
    label: "Email seulement", 
    description: "Les recruteurs voient votre email" 
  },
];

const FinalizationStep = ({ data, onChange }: FinalizationStepProps) => {
  return (
    <div className="space-y-8">
      {/* Theme Selector */}
      <div className="space-y-4">
        <div>
          <Label className="text-base">Thème visuel <span className="text-destructive">*</span></Label>
          <p className="text-xs text-muted-foreground mt-1">
            Choisissez l'apparence de votre PorteCV
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {themes.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => onChange("theme", theme.id)}
              className={`relative p-4 rounded-xl border-2 transition-all text-left ${
                data.theme === theme.id
                  ? "border-primary bg-primary/5"
                  : "border-muted hover:border-primary/50"
              }`}
            >
              {data.theme === theme.id && (
                <div className="absolute top-2 right-2 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <Check className="w-3 h-3 text-primary-foreground" />
                </div>
              )}
              <div className={`w-full h-16 rounded-lg ${theme.color} mb-3`} />
              <p className="font-medium text-sm">{theme.name}</p>
              <p className="text-xs text-muted-foreground">{theme.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Visibility Settings */}
      <div className="space-y-4">
        <div>
          <Label className="text-base">Visibilité <span className="text-destructive">*</span></Label>
          <p className="text-xs text-muted-foreground mt-1">
            Qui peut voir votre PorteCV ?
          </p>
        </div>

        <RadioGroup
          value={data.visibility}
          onValueChange={(value) => onChange("visibility", value)}
          className="space-y-3"
        >
          {visibilityOptions.map((option) => (
            <label
              key={option.value}
              className={`flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                data.visibility === option.value
                  ? "border-primary bg-primary/5"
                  : "border-muted hover:border-primary/50"
              }`}
            >
              <RadioGroupItem value={option.value} className="mt-1" />
              <span className="text-2xl">{option.icon}</span>
              <div>
                <p className="font-medium">{option.label}</p>
                <p className="text-sm text-muted-foreground">{option.description}</p>
              </div>
            </label>
          ))}
        </RadioGroup>
      </div>

      {/* Contact Preferences */}
      <div className="space-y-4">
        <div>
          <Label className="text-base">Préférences de contact <span className="text-destructive">*</span></Label>
          <p className="text-xs text-muted-foreground mt-1">
            Comment les recruteurs peuvent-ils vous contacter ?
          </p>
        </div>

        <RadioGroup
          value={data.contactPreference}
          onValueChange={(value) => onChange("contactPreference", value)}
          className="space-y-3"
        >
          {contactOptions.map((option) => (
            <label
              key={option.value}
              className={`flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                data.contactPreference === option.value
                  ? "border-primary bg-primary/5"
                  : "border-muted hover:border-primary/50"
              }`}
            >
              <RadioGroupItem value={option.value} className="mt-1" />
              <span className="text-2xl">{option.icon}</span>
              <div>
                <p className="font-medium">{option.label}</p>
                <p className="text-sm text-muted-foreground">{option.description}</p>
              </div>
            </label>
          ))}
        </RadioGroup>
      </div>

      {/* Video Presentation */}
      <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="enableVideo" className="text-base cursor-pointer">
              🎥 Présentation vidéo
            </Label>
            <p className="text-xs text-muted-foreground mt-1">
              Ajoutez une vidéo de présentation de 2-3 minutes
            </p>
          </div>
          <Switch
            id="enableVideo"
            checked={data.enableVideo}
            onCheckedChange={(checked) => onChange("enableVideo", checked)}
          />
        </div>

        {data.enableVideo && (
          <div className="space-y-2">
            <Label htmlFor="videoUrl">Lien de la vidéo (YouTube/Vimeo)</Label>
            <Input
              id="videoUrl"
              placeholder="https://youtu.be/..."
              value={data.videoUrl}
              onChange={(e) => onChange("videoUrl", e.target.value)}
            />
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-xl p-6 border border-primary/20">
        <h3 className="font-semibold text-lg mb-2">🎉 Votre PorteCV est prêt !</h3>
        <p className="text-sm text-muted-foreground mb-4">
          En publiant, votre profil sera visible selon vos paramètres de visibilité.
          Vous pourrez demander une certification par votre école.
        </p>
        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1 bg-primary/20 rounded-full text-xs font-medium">
            ✅ Certification éligible
          </span>
          <span className="px-3 py-1 bg-accent/20 rounded-full text-xs font-medium">
            ⭐ PorteCV Premium
          </span>
        </div>
      </div>
    </div>
  );
};

export default FinalizationStep;
