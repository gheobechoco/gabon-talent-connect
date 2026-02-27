import React from "react";
import { useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Mail, Phone, MapPin, Linkedin, Github, Twitter } from "lucide-react";
import { PortfolioData } from "@/types/portfolio";

interface FooterStepProps {
  onNext: () => void;
  onPrev: () => void;
}

export const FooterStep: React.FC<FooterStepProps> = ({ onNext, onPrev }) => {
  const { control, watch, setValue } = useFormContext<PortfolioData>();

  const footer = watch("footer");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Pied de Page & Contact</h2>
        <p className="text-gray-600">
          Complétez vos informations de contact et liens sociaux
        </p>
      </div>

      {/* DESCRIPTION */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          📝 Description Personnelle
        </h3>
        <Textarea
          placeholder="Ex: Étudiant passionné transformant mes compétences en solutions concrètes pour créer de la valeur..."
          value={footer?.description || ""}
          onChange={(e) => setValue("footer.description", e.target.value)}
          rows={4}
          className="resize-none"
        />
        <p className="text-xs text-gray-500 mt-2">
          Résumez votre personnalité et vos ambitions en quelques lignes
        </p>
      </Card>

      {/* CONTACT INFORMATION */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          📞 Informations de Contact
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <Mail className="w-4 h-4" /> Email
            </label>
            <Input
              type="email"
              placeholder="contact@example.com"
              value={footer?.email || ""}
              onChange={(e) => setValue("footer.email", e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <Phone className="w-4 h-4" /> Téléphone
            </label>
            <Input
              type="tel"
              placeholder="+241 077657635"
              value={footer?.phone || ""}
              onChange={(e) => setValue("footer.phone", e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <MapPin className="w-4 h-4" /> Localisation
            </label>
            <Input
              placeholder="Port Gentil, GABON"
              value={footer?.location || ""}
              onChange={(e) => setValue("footer.location", e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* SOCIAL LINKS */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          🔗 Liens Sociaux
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <Linkedin className="w-4 h-4" /> LinkedIn
            </label>
            <Input
              placeholder="https://linkedin.com/in/..."
              value={footer?.linkedinUrl || ""}
              onChange={(e) => setValue("footer.linkedinUrl", e.target.value)}
              type="url"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <Github className="w-4 h-4" /> GitHub
            </label>
            <Input
              placeholder="https://github.com/..."
              value={footer?.githubUrl || ""}
              onChange={(e) => setValue("footer.githubUrl", e.target.value)}
              type="url"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <Twitter className="w-4 h-4" /> Twitter
            </label>
            <Input
              placeholder="https://twitter.com/..."
              value={footer?.twitterUrl || ""}
              onChange={(e) => setValue("footer.twitterUrl", e.target.value)}
              type="url"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              💬 WhatsApp
            </label>
            <Input
              placeholder="https://wa.me/..."
              value={footer?.whatsappUrl || ""}
              onChange={(e) => setValue("footer.whatsappUrl", e.target.value)}
              type="url"
            />
          </div>
        </div>
      </Card>

      {/* DEVELOPER CREDIT */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          ⚙️ Crédits Développeur
        </h3>
        <Input
          placeholder="Ex: Développé par Geoff MOUELET"
          value={footer?.developerCredit || ""}
          onChange={(e) => setValue("footer.developerCredit", e.target.value)}
        />
        <p className="text-xs text-gray-500 mt-2">
          Laissez un crédit si votre portfolio a été créé par quelqu'un d'autre
        </p>
      </Card>

      {/* PREVIEW */}
      <Card className="p-6 bg-gray-900 text-white">
        <h3 className="text-lg font-semibold mb-4">Aperçu Footer</h3>
        <div className="space-y-4 text-sm">
          <p>{footer?.description || "Votre description s'affichera ici..."}</p>
          <div className="flex items-center gap-4 text-xs">
            {footer?.email && (
              <span className="flex items-center gap-1">
                <Mail className="w-3 h-3" /> {footer.email}
              </span>
            )}
            {footer?.phone && (
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3" /> {footer.phone}
              </span>
            )}
            {footer?.location && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {footer.location}
              </span>
            )}
          </div>
          <div className="flex gap-4 text-xs">
            {footer?.linkedinUrl && <a href={footer.linkedinUrl} className="hover:underline">LinkedIn</a>}
            {footer?.githubUrl && <a href={footer.githubUrl} className="hover:underline">GitHub</a>}
            {footer?.twitterUrl && <a href={footer.twitterUrl} className="hover:underline">Twitter</a>}
            {footer?.whatsappUrl && <a href={footer.whatsappUrl} className="hover:underline">WhatsApp</a>}
          </div>
          <p className="pt-2 border-t border-gray-700 text-xs opacity-70">
            {footer?.developerCredit || "Développé par Gabon Talent Connect"}
          </p>
        </div>
      </Card>

      {/* NAVIGATION */}
      <div className="flex gap-4 pt-4">
        <Button variant="outline" onClick={onPrev}>
          ← Précédent
        </Button>
        <Button onClick={onNext} className="flex-1">
          Suivant →
        </Button>
      </div>
    </div>
  );
};

export default FooterStep;
