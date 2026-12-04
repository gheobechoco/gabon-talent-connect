import { Flag } from "@/components/ui/flag";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Camera, Upload } from "lucide-react";

interface PersonalInfoStepProps {
  data: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    location: string;
    photoUrl: string;
  };
  onChange: (field: string, value: string) => void;
  profile?: { first_name?: string; last_name?: string; email?: string } | null;
}

const gabonCities = [
  "Libreville", "Port-Gentil", "Franceville", "Oyem", "Moanda",
  "Mouila", "Lambaréné", "Tchibanga", "Koulamoutou", "Makokou",
  "Bitam", "Gamba", "Ntoum", "Owendo"
];

const PersonalInfoStep = ({ data, onChange, profile }: PersonalInfoStepProps) => {
  return (
    <div className="space-y-6">
      {/* Photo upload */}
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-32 h-32 rounded-full bg-muted border-4 border-primary/20 flex items-center justify-center overflow-hidden">
            {data.photoUrl ? (
              <img src={data.photoUrl} alt="Photo" className="w-full h-full object-cover" />
            ) : (
              <Camera className="w-12 h-12 text-muted-foreground" />
            )}
          </div>
          <Button
            size="sm"
            variant="secondary"
            className="absolute -bottom-2 left-1/2 -translate-x-1/2"
          >
            <Upload className="w-4 h-4 mr-1" />
            Photo
          </Button>
        </div>
        <p className="text-xs text-muted-foreground text-center">
          Photo professionnelle recommandée (JPG, PNG, max 2MB)
        </p>
      </div>

      {/* Name fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">Prénom <span className="text-destructive">*</span></Label>
          <Input
            id="firstName"
            placeholder="Gheof"
            value={data.firstName || profile?.first_name || ""}
            onChange={(e) => onChange("firstName", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Nom <span className="text-destructive">*</span></Label>
          <Input
            id="lastName"
            placeholder="Mouelet"
            value={data.lastName || profile?.last_name || ""}
            onChange={(e) => onChange("lastName", e.target.value)}
          />
        </div>
      </div>

      {/* Email */}
      <div className="space-y-2">
        <Label htmlFor="email">Email académique <span className="text-destructive">*</span></Label>
        <Input
          id="email"
          type="email"
          placeholder="prenom.nom@ecole-gabon.ga"
          value={data.email || profile?.email || ""}
          onChange={(e) => onChange("email", e.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          Utilisez votre email universitaire pour faciliter la certification
        </p>
      </div>

      {/* Phone */}
      <div className="space-y-2">
        <Label htmlFor="phone">Téléphone / WhatsApp <span className="text-destructive">*</span></Label>
        <div className="flex gap-2">
          <div className="flex items-center gap-1.5 px-3 bg-muted rounded-md border text-sm font-medium">
            <Flag code="GA" />+241
          </div>
          <Input
            id="phone"
            placeholder="XX XX XX XX"
            value={data.phone}
            onChange={(e) => onChange("phone", e.target.value)}
            className="flex-1"
          />
        </div>
      </div>

      {/* Location */}
      <div className="space-y-2">
        <Label htmlFor="location">Ville au Gabon <span className="text-destructive">*</span></Label>
        <select
          id="location"
          className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
          value={data.location}
          onChange={(e) => onChange("location", e.target.value)}
        >
          <option value="">Sélectionnez votre ville</option>
          {gabonCities.map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default PersonalInfoStep;
