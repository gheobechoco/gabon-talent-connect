import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  MapPin, Phone, Mail, Calendar, MessageCircle,
  User, Bell, CheckCircle2, ExternalLink, Copy, HelpCircle
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useState } from "react";
import { useTx } from "@/contexts/LanguageContext";

interface Step6Props {
  data: {
    appointment: {
      title: string;
      subtitle: string;
      notificationEmail: string;
      calendlyUrl: string;
      showNotifications: boolean
    };
    footer: {
      description: string;
      email: string;
      phone: string;
      location: string;
      linkedinUrl: string;
      whatsappUrl: string;
      developerCredit: string;
      fullName?: string;
      initials?: string;
    };
  };
  onChange: (field: string, value: unknown) => void;
}

const Step6ContactFooter = ({ data, onChange }: Step6Props) => {
  const tx = useTx();
  const [copied, setCopied] = useState(false);

  const updateAppointment = (field: string, value: string | boolean) =>
    onChange("appointment", { ...data.appointment, [field]: value });

  const updateFooter = (field: string, value: string) =>
    onChange("footer", { ...data.footer, [field]: value });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getInitials = () => {
    if (data.footer.fullName) {
      return data.footer.fullName.split(' ').map(n => n[0]).join('').slice(0, 3).toUpperCase();
    }
    return data.footer.initials || "SLP";
  };

  const helpTip = (text: string) => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button type="button" aria-label={tx("Aide", "Help")} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground">
            <HelpCircle className="w-4 h-4" />
          </button>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">{text}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b">
        <div className="w-10 h-10 shrink-0 rounded-md bg-primary/10 flex items-center justify-center">
          <Calendar className="w-5 h-5 text-primary" />
        </div>
        <div className="min-w-0">
          <h3 className="font-sans font-semibold">{tx("Contact et rendez-vous", "Contact and meetings")}</h3>
          <p className="text-sm text-muted-foreground">
            {tx("Comment les recruteurs vous joignent", "How recruiters reach you")}
          </p>
        </div>
      </div>

      {/* Aperçu de la section Rendez-vous */}
      <Card className="p-4 sm:p-5 shadow-none bg-muted/40">
        <p className="text-xs text-muted-foreground mb-2">{tx("Aperçu", "Preview")}</p>
        <div className="space-y-3">
          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="w-3.5 h-3.5" />
            {tx("Disponible pour entretiens", "Available for interviews")}
          </p>
          <h4 className="font-sans text-lg font-semibold">
            {data.appointment.title || "Prêt à Me Rencontrer ?"}
          </h4>
          <p className="text-sm text-muted-foreground">
            {data.appointment.subtitle || "Planifiez un entretien directement depuis mon portfolio"}
          </p>

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <Button
              type="button"
              className="gap-2 max-sm:h-11"
              onClick={() => window.open(data.appointment.calendlyUrl || 'https://calendly.com', '_blank')}
            >
              <Calendar className="w-4 h-4" />
              {tx("Réserver un appel", "Book a call")}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="gap-2 bg-background max-sm:h-11"
              onClick={() => window.open(data.footer.whatsappUrl || 'https://wa.me', '_blank')}
            >
              <MessageCircle className="w-4 h-4" />
              {tx("Écrire sur WhatsApp", "Message on WhatsApp")}
            </Button>
          </div>

          {data.appointment.showNotifications && data.appointment.notificationEmail && (
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-3 text-sm text-muted-foreground border-t">
              <Bell className="w-4 h-4" />
              <span>{tx("Notifications envoyées à", "Notifications sent to")}</span>
              <span className="font-medium text-foreground break-all">{data.appointment.notificationEmail}</span>
            </p>
          )}
        </div>
      </Card>

      {/* Configuration du rendez-vous */}
      <Card className="p-4 sm:p-5 space-y-4 shadow-none">
        <h4 className="font-sans font-semibold">{tx("Rendez-vous", "Meetings")}</h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="appt_title" className="text-sm font-medium">{tx("Titre de la section", "Section title")}</Label>
            <Input id="appt_title" value="Prêt à Me Rencontrer ?" readOnly className="bg-muted cursor-not-allowed" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="appt_subtitle" className="text-sm font-medium">{tx("Sous-titre", "Subtitle")}</Label>
            <Input id="appt_subtitle" value="Planifiez un entretien directement depuis mon portfolio" readOnly className="bg-muted cursor-not-allowed" />
          </div>
          <p className="text-xs text-muted-foreground md:col-span-2 -mt-2">
            {tx("Ces deux textes sont fixes pour garder un PorteCV cohérent", "These two texts are fixed to keep your PorteCV consistent")}
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-1">
              <Label htmlFor="appt_calendly" className="text-sm font-medium">{tx("Lien Calendly", "Calendly link")}</Label>
              {helpTip(tx(
                "Collez l'URL publique de votre Calendly (ex. https://calendly.com/votre-nom). Les recruteurs pourront réserver un créneau.",
                "Paste your public Calendly URL (e.g. https://calendly.com/your-name). Recruiters can then book a slot."
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                id="appt_calendly"
                type="url"
                inputMode="url"
                placeholder="https://calendly.com/votre-nom"
                value={data.appointment.calendlyUrl}
                onChange={(e) => updateAppointment("calendlyUrl", e.target.value)}
                className="flex-1 h-11 sm:h-10"
              />
              {data.appointment.calendlyUrl && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={tx("Ouvrir le lien Calendly", "Open Calendly link")}
                  onClick={() => window.open(data.appointment.calendlyUrl, '_blank')}
                  className="shrink-0 h-11 w-11 sm:h-10 sm:w-10"
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
          <div className="space-y-2 md:pt-2">
            <Label htmlFor="appt_email" className="text-sm font-medium">{tx("E-mail de notification", "Notification email")}</Label>
            <div className="flex gap-2">
              <Input
                id="appt_email"
                type="email"
                inputMode="email"
                placeholder="votre@email.com"
                value={data.appointment.notificationEmail}
                onChange={(e) => updateAppointment("notificationEmail", e.target.value)}
                className="flex-1 h-11 sm:h-10"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={copied ? tx("Copié", "Copied") : tx("Copier l'e-mail", "Copy email")}
                onClick={() => copyToClipboard(data.appointment.notificationEmail)}
                className="shrink-0 h-11 w-11 sm:h-10 sm:w-10"
              >
                {copied ? <CheckCircle2 className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 min-h-11 px-3 rounded-md border">
          <Switch
            id="appt_notifications"
            checked={data.appointment.showNotifications}
            onCheckedChange={(checked) => updateAppointment("showNotifications", checked)}
          />
          <Label htmlFor="appt_notifications" className="text-sm font-medium cursor-pointer">
            {tx("Recevoir les notifications par e-mail", "Get email notifications")}
          </Label>
        </div>
      </Card>

      {/* Aperçu du pied de page */}
      <Card className="p-4 sm:p-5 shadow-none bg-muted/40">
        <p className="text-xs text-muted-foreground mb-3">{tx("Aperçu du pied de page", "Footer preview")}</p>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 shrink-0 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
            {getInitials()}
          </div>
          <p className="font-sans font-semibold min-w-0 truncate">{data.footer.fullName || "Sergent Lazare Prince"}</p>
        </div>
        <p className="text-sm text-muted-foreground mt-3">
          {data.footer.description || tx("Votre description apparaîtra ici", "Your description will appear here")}
        </p>
        <ul className="mt-4 pt-3 border-t grid gap-2 sm:grid-cols-3 text-sm">
          <li className="flex items-center gap-2 min-w-0">
            <Mail className="w-4 h-4 shrink-0 text-muted-foreground" />
            <span className="truncate">{data.footer.email || "contact@example.com"}</span>
          </li>
          <li className="flex items-center gap-2 min-w-0">
            <Phone className="w-4 h-4 shrink-0 text-muted-foreground" />
            <span className="truncate tabular-nums">{data.footer.phone || "+241 077657635"}</span>
          </li>
          <li className="flex items-center gap-2 min-w-0">
            <MapPin className="w-4 h-4 shrink-0 text-muted-foreground" />
            <span className="truncate">{data.footer.location || "Port Gentil, GABON"}</span>
          </li>
        </ul>
        <p className="mt-3 pt-3 border-t text-xs text-muted-foreground">
          © {new Date().getFullYear()} {data.footer.fullName || "Sergent Lazare Prince"} · {tx("Développé par", "Built by")} {data.footer.developerCredit || "Geoff MOUELET"}
        </p>
      </Card>

      {/* Formulaire d'édition du footer */}
      <Card className="p-4 sm:p-5 space-y-4 shadow-none">
        <h4 className="font-sans font-semibold flex items-center gap-2">
          <User className="w-4 h-4 text-muted-foreground" />
          {tx("Pied de page", "Footer")}
        </h4>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="footer_fullName" className="text-sm font-medium">{tx("Nom complet (pour les initiales)", "Full name (for initials)")}</Label>
            <Input
              id="footer_fullName"
              placeholder="Sergent Lazare Prince"
              value={data.footer.fullName || ''}
              onChange={(e) => updateFooter("fullName", e.target.value)}
              className="h-11 sm:h-10"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="footer_description" className="text-sm font-medium">{tx("Description personnelle", "Short bio")}</Label>
            <Textarea
              id="footer_description"
              placeholder={tx(
                "Étudiante en gestion à Port-Gentil, je cherche un stage en logistique.",
                "Management student in Port-Gentil, looking for a logistics internship."
              )}
              value={data.footer.description}
              onChange={(e) => updateFooter("description", e.target.value)}
              rows={2}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="footer_email" className="text-sm font-medium">{tx("E-mail", "Email")}</Label>
              <Input
                id="footer_email"
                type="email"
                inputMode="email"
                placeholder="contact@example.com"
                value={data.footer.email}
                onChange={(e) => updateFooter("email", e.target.value)}
                className="h-11 sm:h-10"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="footer_phone" className="text-sm font-medium">{tx("Téléphone", "Phone")}</Label>
              <Input
                id="footer_phone"
                type="tel"
                inputMode="tel"
                placeholder="+241 077657635"
                value={data.footer.phone}
                onChange={(e) => updateFooter("phone", e.target.value)}
                className="h-11 sm:h-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="footer_location" className="text-sm font-medium">{tx("Ville", "City")}</Label>
            <Input
              id="footer_location"
              placeholder="Port Gentil, GABON"
              value={data.footer.location}
              onChange={(e) => updateFooter("location", e.target.value)}
              className="h-11 sm:h-10"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="footer_whatsapp" className="text-sm font-medium">{tx("Lien WhatsApp", "WhatsApp link")}</Label>
            <Input
              id="footer_whatsapp"
              type="url"
              inputMode="url"
              placeholder="https://wa.me/241..."
              value={data.footer.whatsappUrl}
              onChange={(e) => updateFooter("whatsappUrl", e.target.value)}
              className="h-11 sm:h-10"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="footer_credit" className="text-sm font-medium">{tx("Crédit développeur", "Developer credit")}</Label>
            <Input id="footer_credit" value="Geoff MOUELET" readOnly className="bg-muted cursor-not-allowed" />
            <p className="text-xs text-muted-foreground">{tx("Champ réservé, non modifiable", "Reserved field, read-only")}</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Step6ContactFooter;
