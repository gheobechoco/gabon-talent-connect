import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { Calendar, Mail, Bell, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// Icône WhatsApp personnalisée (lucide-react n'a pas d'icône WhatsApp native)
const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

interface AppointmentStepProps {
  data: {
    appointment: {
      title: string;
      subtitle: string;
      notificationEmail: string;
      calendlyUrl: string;
      showNotifications: boolean;
      whatsappNumber?: string;
      whatsappMessage?: string;
    };
  };
  onChange: (field: string, value: unknown) => void;
}

const AppointmentStep = ({ data, onChange }: AppointmentStepProps) => {
  const updateAppointment = (field: string, value: unknown) => {
    onChange("appointment", { ...data.appointment, [field]: value });
  };

  // Formater le numéro pour WhatsApp (supprimer les espaces)
  const formatWhatsAppUrl = (phone: string, message: string) => {
    const cleanPhone = phone.replace(/\s+/g, "");
    const cleanMessage = encodeURIComponent(message);
    return `https://wa.me/${cleanPhone}?text=${cleanMessage}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Calendar className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-semibold">Contact & Rendez-vous</h3>
      </div>

      <p className="text-muted-foreground">
        Permettez aux recruteurs de vous contacter facilement
      </p>

      {/* CTA Section - Style cristal comme dans l'image */}
      <Card className="p-8 bg-gradient-to-br from-primary via-accent to-primary text-white relative overflow-hidden border-0">
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        
        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full w-fit">
            <Calendar className="w-4 h-4 text-white" />
            <span className="text-white text-sm font-medium">Disponible pour entretiens</span>
          </div>
          
          <h4 className="text-3xl font-bold">
            {data.appointment.title || "Prêt à Me Rencontrer ?"}
          </h4>
          
          <p className="text-white/80">
            {data.appointment.subtitle || "Planifiez un entretien directement depuis mon portfolio"}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            {/* Bouton Réserver un Appel - Calendly */}
            {data.appointment.calendlyUrl ? (
              <a href={data.appointment.calendlyUrl} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto">
                <Button 
                  className="w-full bg-white text-primary hover:bg-white/90 gap-3 px-8 py-6 h-auto text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  <Calendar className="w-5 h-5" />
                  Réserver un Appel
                </Button>
              </a>
            ) : (
              <Button 
                className="w-full sm:w-auto bg-white text-primary hover:bg-white/90 gap-3 px-8 py-6 h-auto text-lg rounded-xl shadow-lg opacity-50 cursor-not-allowed"
                disabled
              >
                <Calendar className="w-5 h-5" />
                Réserver un Appel
              </Button>
            )}
            
            {/* Bouton Message WhatsApp - Style Crystal */}
            {data.appointment.whatsappNumber ? (
              <a 
                href={formatWhatsAppUrl(
                  data.appointment.whatsappNumber, 
                  data.appointment.whatsappMessage || "Bonjour, je souhaite vous contacter suite à la consultation de votre PorteCV."
                )} 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-full sm:w-auto"
              >
                <Button 
                  variant="outline"
                  className="w-full bg-gradient-to-r from-accent/20 to-accent/5 backdrop-blur-sm border-2 border-white/30 text-white hover:from-accent/30 hover:to-accent/10 gap-3 px-8 py-6 h-auto text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
                >
                  <WhatsAppIcon className="w-5 h-5 text-green-400 group-hover:text-green-300 transition-colors" />
                  Message WhatsApp
                </Button>
              </a>
            ) : (
              <Button 
                variant="outline"
                className="w-full sm:w-auto bg-gradient-to-r from-accent/20 to-accent/5 backdrop-blur-sm border-2 border-white/30 text-white hover:from-accent/30 hover:to-accent/10 gap-3 px-8 py-6 h-auto text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 group"
              >
                <WhatsAppIcon className="w-5 h-5 text-green-400 group-hover:text-green-300 transition-colors" />
                Message WhatsApp
              </Button>
            )}
          </div>

          {/* Notifications */}
          {data.appointment.showNotifications && data.appointment.notificationEmail && (
            <div className="flex items-center justify-center gap-2 pt-4 text-white/80 text-sm">
              <Mail className="w-4 h-4" />
              <span>Notifications envoyées à </span>
              <span className="font-semibold text-white">{data.appointment.notificationEmail}</span>
            </div>
          )}
        </div>
      </Card>

      {/* Configuration Calendly */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <ExternalLink className="w-4 h-4 text-primary" />
          <h4 className="font-medium">Intégration Calendly</h4>
        </div>

        <div className="space-y-2">
          <Label htmlFor="calendlyUrl">
            Lien Calendly <span className="text-destructive">*</span>
          </Label>
          <Input
            id="calendlyUrl"
            placeholder="https://calendly.com/votre-nom/30min"
            value={data.appointment.calendlyUrl}
            onChange={(e) => updateAppointment("calendlyUrl", e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Créez un compte gratuit sur{" "}
            <a
              href="https://calendly.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              calendly.com
            </a>{" "}
            si vous n'en avez pas
          </p>
        </div>

        {data.appointment.calendlyUrl && (
          <div className="aspect-video rounded-lg overflow-hidden border bg-muted">
            <iframe
              src={data.appointment.calendlyUrl}
              className="w-full h-full"
              title="Calendly"
            />
          </div>
        )}
      </Card>

      {/* Configuration WhatsApp */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <WhatsAppIcon className="w-5 h-5 text-green-600" />
          <h4 className="font-medium">WhatsApp</h4>
        </div>

        <div className="space-y-2">
          <Label htmlFor="whatsappNumber">Numéro WhatsApp</Label>
          <Input
            id="whatsappNumber"
            placeholder="+241077657635"
            value={data.appointment.whatsappNumber || ""}
            onChange={(e) => updateAppointment("whatsappNumber", e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Format international : +241XXXXXXXX
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="whatsappMessage">Message par défaut (optionnel)</Label>
          <Input
            id="whatsappMessage"
            placeholder="Bonjour, je souhaite vous contacter suite à la consultation de votre PorteCV."
            value={data.appointment.whatsappMessage || ""}
            onChange={(e) => updateAppointment("whatsappMessage", e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Ce message sera pré-rempli dans WhatsApp
          </p>
        </div>
      </Card>

      {/* Notifications */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-primary" />
          <h4 className="font-medium">Notifications</h4>
        </div>

        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-3">
            <Switch
              checked={data.appointment.showNotifications}
              onCheckedChange={(checked) => updateAppointment("showNotifications", checked)}
            />
            <div>
              <Label className="text-sm font-medium">Activer les notifications</Label>
              <p className="text-xs text-muted-foreground">
                Recevoir un email à chaque nouveau rendez-vous
              </p>
            </div>
          </div>
        </div>

        {data.appointment.showNotifications && (
          <div className="space-y-2">
            <Label htmlFor="notificationEmail">
              <Mail className="w-4 h-4 inline mr-2" />
              Email de notification
            </Label>
            <Input
              id="notificationEmail"
              type="email"
              placeholder="votre@email.com"
              value={data.appointment.notificationEmail}
              onChange={(e) => updateAppointment("notificationEmail", e.target.value)}
            />
          </div>
        )}
      </Card>
    </div>
  );
};

export default AppointmentStep;