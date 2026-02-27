import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { Calendar, Mail, Bell, ExternalLink } from "lucide-react";

interface AppointmentStepProps {
  data: {
    appointment: {
      title: string;
      subtitle: string;
      notificationEmail: string;
      calendlyUrl: string;
      showNotifications: boolean;
    };
  };
  onChange: (field: string, value: unknown) => void;
}

const AppointmentStep = ({ data, onChange }: AppointmentStepProps) => {
  const updateAppointment = (field: string, value: unknown) => {
    onChange("appointment", { ...data.appointment, [field]: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Calendar className="w-5 h-5 text-primary" />
        <h3 className="text-lg font-semibold">Prise de Rendez-vous</h3>
      </div>

      <p className="text-muted-foreground">
        Permettez aux recruteurs de prendre rendez-vous directement depuis votre PorteCV
      </p>

      {/* CTA Section */}
      <Card className="p-5 space-y-4 border-primary/20 bg-primary/5">
        <h4 className="font-medium">Texte d'appel à l'action</h4>

        <div className="space-y-2">
          <Label htmlFor="appointmentTitle">
            Titre <span className="text-destructive">*</span>
          </Label>
          <Input
            id="appointmentTitle"
            placeholder="Prêt à Me Rencontrer ?"
            value={data.appointment.title}
            onChange={(e) => updateAppointment("title", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="appointmentSubtitle">Sous-titre</Label>
          <Input
            id="appointmentSubtitle"
            placeholder="Planifiez un entretien directement depuis mon portfolio"
            value={data.appointment.subtitle}
            onChange={(e) => updateAppointment("subtitle", e.target.value)}
          />
        </div>
      </Card>

      {/* Calendly Integration */}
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

      {/* Preview Card */}
      <Card className="p-6 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
        <div className="text-center space-y-3">
          <Calendar className="w-10 h-10 mx-auto opacity-80" />
          <h4 className="text-xl font-bold">
            {data.appointment.title || "Prêt à Me Rencontrer ?"}
          </h4>
          <p className="text-sm opacity-80">
            {data.appointment.subtitle || "Planifiez un entretien directement depuis mon portfolio"}
          </p>
          <div className="inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg text-sm">
            <Calendar className="w-4 h-4" />
            Réserver un créneau
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AppointmentStep;
