import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { MapPin, Phone, Mail, Calendar, MessageCircle, Linkedin } from "lucide-react";

interface Step6Props {
  data: {
    appointment: { title: string; subtitle: string; notificationEmail: string; calendlyUrl: string; showNotifications: boolean };
    footer: { description: string; email: string; phone: string; location: string; linkedinUrl: string; whatsappUrl: string; developerCredit: string };
  };
  onChange: (field: string, value: unknown) => void;
}

const Step6ContactFooter = ({ data, onChange }: Step6Props) => {
  const updateAppointment = (field: string, value: string) => onChange("appointment", { ...data.appointment, [field]: value });
  const updateFooter = (field: string, value: string) => onChange("footer", { ...data.footer, [field]: value });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b">
        <div className="w-10 h-10 rounded-xl bg-cyan-100 dark:bg-cyan-900/30 flex items-center justify-center">
          <Calendar className="w-5 h-5 text-cyan-600" />
        </div>
        <div>
          <h3 className="font-semibold">Contact & Rendez-vous</h3>
          <p className="text-sm text-muted-foreground">Permettez aux recruteurs de vous contacter</p>
        </div>
      </div>

      {/* Appointment */}
      <Card className="p-4 space-y-4">
        <h4 className="font-medium flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /> Prise de rendez-vous</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-xs">Lien Réserver un appel</Label>
            <Input placeholder="https://calendly.com/votre-nom" value={data.appointment.calendlyUrl} onChange={(e) => updateAppointment("calendlyUrl", e.target.value)} className="bg-muted/50" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Email de notification</Label>
            <Input placeholder="votre@email.com" value={data.appointment.notificationEmail} onChange={(e) => updateAppointment("notificationEmail", e.target.value)} className="bg-muted/50" />
          </div>
        </div>
      </Card>

      {/* Contact info */}
      <Card className="p-4 space-y-4">
        <h4 className="font-medium">Coordonnées</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label className="text-xs flex items-center gap-1"><Mail className="w-3 h-3" /> Email</Label>
            <Input placeholder="contact@email.com" value={data.footer.email} onChange={(e) => updateFooter("email", e.target.value)} className="bg-muted/50" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs flex items-center gap-1"><Phone className="w-3 h-3" /> Téléphone</Label>
            <Input placeholder="+241 077 XX XX XX" value={data.footer.phone} onChange={(e) => updateFooter("phone", e.target.value)} className="bg-muted/50" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs flex items-center gap-1"><MapPin className="w-3 h-3" /> Ville</Label>
            <Input placeholder="Port Gentil, GABON" value={data.footer.location} onChange={(e) => updateFooter("location", e.target.value)} className="bg-muted/50" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs flex items-center gap-1"><MessageCircle className="w-3 h-3" /> WhatsApp</Label>
            <Input placeholder="https://wa.me/241..." value={data.footer.whatsappUrl} onChange={(e) => updateFooter("whatsappUrl", e.target.value)} className="bg-muted/50" />
          </div>
        </div>
        <div className="space-y-1">
          <Label className="text-xs flex items-center gap-1"><Linkedin className="w-3 h-3" /> LinkedIn</Label>
          <Input placeholder="https://linkedin.com/in/..." value={data.footer.linkedinUrl} onChange={(e) => updateFooter("linkedinUrl", e.target.value)} className="bg-muted/50" />
        </div>
      </Card>
    </div>
  );
};

export default Step6ContactFooter;
