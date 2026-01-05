import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Mail, Phone, MapPin, Linkedin, MessageCircle, Code } from "lucide-react";

interface FooterStepProps {
  data: {
    footer: {
      description: string;
      email: string;
      phone: string;
      location: string;
      linkedinUrl: string;
      whatsappUrl: string;
      developerCredit: string;
    };
  };
  onChange: (field: string, value: unknown) => void;
}

const FooterStep = ({ data, onChange }: FooterStepProps) => {
  const updateFooter = (field: string, value: string) => {
    onChange("footer", { ...data.footer, [field]: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Code className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-semibold">Pied de Page & Contact</h3>
      </div>

      <p className="text-muted-foreground">
        Configurez les informations de contact visibles en bas de votre PorteCV
      </p>

      {/* Description */}
      <Card className="p-5 space-y-4">
        <h4 className="font-medium">Description personnelle</h4>

        <div className="space-y-2">
          <Label htmlFor="footerDescription">Bio courte</Label>
          <Textarea
            id="footerDescription"
            placeholder="Étudiant passionné transformant mes compétences académiques en solutions concrètes pour les entreprises gabonaises."
            value={data.footer.description}
            onChange={(e) => updateFooter("description", e.target.value)}
            rows={3}
            maxLength={200}
          />
          <div className="text-xs text-muted-foreground text-right">
            {data.footer.description.length}/200
          </div>
        </div>
      </Card>

      {/* Contact Info */}
      <Card className="p-5 space-y-4">
        <h4 className="font-medium">Coordonnées</h4>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="footerEmail">
              <Mail className="w-4 h-4 inline mr-2" />
              Email <span className="text-destructive">*</span>
            </Label>
            <Input
              id="footerEmail"
              type="email"
              placeholder="contact@example.com"
              value={data.footer.email}
              onChange={(e) => updateFooter("email", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="footerPhone">
              <Phone className="w-4 h-4 inline mr-2" />
              Téléphone <span className="text-destructive">*</span>
            </Label>
            <Input
              id="footerPhone"
              type="tel"
              placeholder="+241 077 65 76 35"
              value={data.footer.phone}
              onChange={(e) => updateFooter("phone", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="footerLocation">
              <MapPin className="w-4 h-4 inline mr-2" />
              Localisation
            </Label>
            <Input
              id="footerLocation"
              placeholder="Port-Gentil, GABON"
              value={data.footer.location}
              onChange={(e) => updateFooter("location", e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* Social Links */}
      <Card className="p-5 space-y-4">
        <h4 className="font-medium">Réseaux sociaux</h4>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="linkedinUrl">
              <Linkedin className="w-4 h-4 inline mr-2" />
              Profil LinkedIn
            </Label>
            <Input
              id="linkedinUrl"
              placeholder="https://linkedin.com/in/votre-profil"
              value={data.footer.linkedinUrl}
              onChange={(e) => updateFooter("linkedinUrl", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="whatsappUrl">
              <MessageCircle className="w-4 h-4 inline mr-2" />
              Lien WhatsApp
            </Label>
            <Input
              id="whatsappUrl"
              placeholder="https://wa.me/241077657635"
              value={data.footer.whatsappUrl}
              onChange={(e) => updateFooter("whatsappUrl", e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Format: https://wa.me/NUMEROSANSSPACES
            </p>
          </div>
        </div>
      </Card>

      {/* Developer Credit */}
      <Card className="p-5 space-y-4">
        <h4 className="font-medium">Crédits</h4>

        <div className="space-y-2">
          <Label htmlFor="developerCredit">Texte de crédit</Label>
          <Input
            id="developerCredit"
            placeholder="Développé par Geoff MOUELET"
            value={data.footer.developerCredit}
            onChange={(e) => updateFooter("developerCredit", e.target.value)}
          />
        </div>
      </Card>

      {/* Preview */}
      <Card className="p-6 bg-card border-t-4 border-primary">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {data.footer.description || "Votre description personnelle..."}
          </p>

          <div className="flex flex-wrap gap-4 text-sm">
            {data.footer.email && (
              <span className="flex items-center gap-1">
                <Mail className="w-4 h-4 text-primary" />
                {data.footer.email}
              </span>
            )}
            {data.footer.phone && (
              <span className="flex items-center gap-1">
                <Phone className="w-4 h-4 text-primary" />
                {data.footer.phone}
              </span>
            )}
            {data.footer.location && (
              <span className="flex items-center gap-1">
                <MapPin className="w-4 h-4 text-primary" />
                {data.footer.location}
              </span>
            )}
          </div>

          <div className="flex gap-3">
            {data.footer.linkedinUrl && (
              <a
                href={data.footer.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-muted rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            {data.footer.whatsappUrl && (
              <a
                href={data.footer.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 bg-muted rounded-full hover:bg-green-500 hover:text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            )}
          </div>

          {data.footer.developerCredit && (
            <p className="text-xs text-muted-foreground pt-4 border-t">
              {data.footer.developerCredit}
            </p>
          )}
        </div>
      </Card>
    </div>
  );
};

export default FooterStep;
