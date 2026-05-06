import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
  MapPin, Phone, Mail, Calendar, MessageCircle, Linkedin,
  User, Globe, Clock, Bell, CheckCircle2, ArrowRight,
  Share2, Download, ExternalLink, Copy, Sparkles,
  ChevronRight, Play, Star, Film, Languages, HelpCircle
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useState } from "react";
import { motion } from "framer-motion";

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
          <Calendar className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-semibold">Contact & Rendez-vous</h3>
          <p className="text-sm text-muted-foreground">
            Permettez aux recruteurs de vous contacter facilement
          </p>
        </div>
      </div>

      {/* Section Rendez-vous - Design exact comme dans l'image */}
      <Card className="p-6 bg-gradient-to-br from-primary via-accent to-primary text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        
        <div className="relative z-10 space-y-4">
          <Badge className="bg-white/20 text-white border-white/30 text-xs w-fit gap-2">
            <Clock className="w-3 h-3" />
            Disponible pour entretiens
          </Badge>
          
          <h4 className="text-2xl font-bold">
            {data.appointment.title || "Prêt à Me Rencontrer ?"}
          </h4>
          
          <p className="text-white/80 text-sm">
            {data.appointment.subtitle || "Planifiez un entretien directement depuis mon portfolio"}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            {/* Bouton Réserver un Appel - avec icône calendrier */}
            <Button 
              size="lg"
              className="bg-white text-primary hover:bg-white/90 gap-2 shadow-lg"
              onClick={() => window.open(data.appointment.calendlyUrl || 'https://calendly.com', '_blank')}
            >
              <Calendar className="w-4 h-4" />
              Réserver un Appel
            </Button>
            
            {/* Bouton Message WhatsApp - avec icône WhatsApp */}
            <Button 
              size="lg"
              variant="outline"
              className="bg-white/10 border-white/30 text-white hover:bg-white/20 gap-2"
              onClick={() => window.open(data.footer.whatsappUrl || 'https://wa.me', '_blank')}
            >
              <MessageCircle className="w-4 h-4" />
              Message WhatsApp
            </Button>
          </div>

          {/* Notifications - avec email exact */}
          {data.appointment.showNotifications && data.appointment.notificationEmail && (
            <div className="flex items-center gap-2 pt-4 text-white/70 text-sm border-t border-white/20">
              <Bell className="w-4 h-4" />
              <span>Notifications envoyées à </span>
              <span className="font-semibold text-white">{data.appointment.notificationEmail}</span>
            </div>
          )}
        </div>
      </Card>

      {/* Configuration du rendez-vous */}
      <Card className="p-5 space-y-4">
        <h4 className="font-semibold flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary" />
          Configuration du rendez-vous
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-sm flex items-center gap-2">
              Titre de la section
              <TooltipProvider><Tooltip>
                <TooltipTrigger asChild><HelpCircle className="w-3.5 h-3.5 text-muted-foreground cursor-help" /></TooltipTrigger>
                <TooltipContent>Texte fixe non modifiable, garant de la cohérence du PorteCV.</TooltipContent>
              </Tooltip></TooltipProvider>
            </Label>
            <Input value="Prêt à Me Rencontrer ?" readOnly className="bg-muted cursor-not-allowed" />
          </div>
          <div className="space-y-2">
            <Label className="text-sm flex items-center gap-2">
              Sous-titre
              <TooltipProvider><Tooltip>
                <TooltipTrigger asChild><HelpCircle className="w-3.5 h-3.5 text-muted-foreground cursor-help" /></TooltipTrigger>
                <TooltipContent>Texte fixe non modifiable.</TooltipContent>
              </Tooltip></TooltipProvider>
            </Label>
            <Input value="Planifiez un entretien directement depuis mon portfolio" readOnly className="bg-muted cursor-not-allowed" />
          </div>
          <div className="space-y-2">
            <Label className="text-sm flex items-center gap-2">
              Lien Calendly
              <TooltipProvider><Tooltip>
                <TooltipTrigger asChild><HelpCircle className="w-3.5 h-3.5 text-muted-foreground cursor-help" /></TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  Collez l'URL publique de votre Calendly (ex. https://calendly.com/votre-nom). Les recruteurs pourront réserver un créneau.
                </TooltipContent>
              </Tooltip></TooltipProvider>
            </Label>
            <div className="flex gap-2">
              <Input
                placeholder="https://calendly.com/votre-nom"
                value={data.appointment.calendlyUrl}
                onChange={(e) => updateAppointment("calendlyUrl", e.target.value)}
                className="flex-1"
              />
              {data.appointment.calendlyUrl && (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => window.open(data.appointment.calendlyUrl, '_blank')}
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-sm">Email de notification</Label>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="votre@email.com"
                value={data.appointment.notificationEmail}
                onChange={(e) => updateAppointment("notificationEmail", e.target.value)}
                className="flex-1"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => copyToClipboard(data.appointment.notificationEmail)}
              >
                {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
          <Switch
            checked={data.appointment.showNotifications}
            onCheckedChange={(checked) => updateAppointment("showNotifications", checked)}
          />
          <Label className="text-sm cursor-pointer">Afficher les notifications par email</Label>
        </div>
      </Card>

      {/* Footer - Design exact comme dans l'image */}
      <Card className="p-6 bg-gradient-to-br from-gray-900 to-gray-800 text-white">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Colonne Identité */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-lg font-bold shadow-lg">
                {getInitials()}
              </div>
              <div>
                <p className="text-sm text-white/60">SLP</p>
                <p className="font-semibold">{data.footer.fullName || "Sergent Lazare Prince"}</p>
              </div>
            </div>
            
            <p className="text-sm text-white/70 leading-relaxed">
              {data.footer.description || "Étudiant passionné transformant mes compétences en opportunités professionnelles."}
            </p>
          </div>

          {/* Colonne Navigation */}
          <div className="space-y-4">
            <h5 className="text-sm font-semibold uppercase tracking-wider text-white/60">Navigation</h5>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 text-white/70 hover:text-white transition-colors cursor-pointer group">
                <span className="w-1 h-1 rounded-full bg-primary group-hover:w-2 transition-all" />
                Présentation
              </li>
              <li className="flex items-center gap-2 text-white/70 hover:text-white transition-colors cursor-pointer group">
                <span className="w-1 h-1 rounded-full bg-primary group-hover:w-2 transition-all" />
                Compétences
              </li>
              <li className="flex items-center gap-2 text-white/70 hover:text-white transition-colors cursor-pointer group">
                <span className="w-1 h-1 rounded-full bg-primary group-hover:w-2 transition-all" />
                Documents
              </li>
              <li className="flex items-center gap-2 text-white/70 hover:text-white transition-colors cursor-pointer group">
                <span className="w-1 h-1 rounded-full bg-primary group-hover:w-2 transition-all" />
                Rendez-vous
              </li>
            </ul>
          </div>

          {/* Colonne Liens Rapides */}
          <div className="space-y-4">
            <h5 className="text-sm font-semibold uppercase tracking-wider text-white/60">Liens Rapides</h5>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 text-white/70 hover:text-white transition-colors cursor-pointer group">
                <span className="w-1 h-1 rounded-full bg-accent group-hover:w-2 transition-all" />
                Présentation vidéo
              </li>
              <li className="flex items-center gap-2 text-white/70 hover:text-white transition-colors cursor-pointer group">
                <span className="w-1 h-1 rounded-full bg-accent group-hover:w-2 transition-all" />
                Compétences linguistiques
              </li>
              <li className="flex items-center gap-2 text-white/70 hover:text-white transition-colors cursor-pointer group">
                <span className="w-1 h-1 rounded-full bg-accent group-hover:w-2 transition-all" />
                Mes compétences
              </li>
              <li className="flex items-center gap-2 text-white/70 hover:text-white transition-colors cursor-pointer group">
                <span className="w-1 h-1 rounded-full bg-accent group-hover:w-2 transition-all" />
                Prendre Rendez-vous
              </li>
            </ul>
          </div>
        </div>

        {/* Contact Details - Exactement comme dans l'image */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 pt-6 border-t border-white/10">
          <div className="space-y-2">
            <p className="text-xs text-white/40 uppercase tracking-wider flex items-center gap-2">
              <Mail className="w-3 h-3" /> Contact
            </p>
            <div className="text-sm text-white/80">
              <span className="text-white/40">E-mail</span>
              <p className="text-white font-medium">{data.footer.email || "contact@example.com"}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <p className="text-xs text-white/40 uppercase tracking-wider flex items-center gap-2">
              <Phone className="w-3 h-3" /> Téléphone
            </p>
            <div className="text-sm text-white/80">
              <span className="text-white/40">Téléphone</span>
              <p className="text-white font-medium">{data.footer.phone || "+241 077657635"}</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <p className="text-xs text-white/40 uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-3 h-3" /> Localisation
            </p>
            <div className="text-sm text-white/80">
              <span className="text-white/40">Localisation</span>
              <p className="text-white font-medium">{data.footer.location || "Port Gentil, GABON"}</p>
            </div>
          </div>
        </div>

        {/* Social Links - Icône WhatsApp uniquement */}
        <div className="flex gap-3 mt-6">
          {data.footer.whatsappUrl && (
            <a href={data.footer.whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="icon" className="rounded-full bg-white/10 border-white/20 text-white hover:bg-white/20 hover:text-white">
                <MessageCircle className="w-4 h-4" />
              </Button>
            </a>
          )}
        </div>

        {/* Copyright - Exactement comme dans l'image */}
        <div className="mt-6 pt-4 text-center border-t border-white/10">
          <p className="text-xs text-white/40">
            © {new Date().getFullYear()} {data.footer.fullName || "Sergent Lazare Prince"}. Tous droits réservés.
          </p>
          <p className="text-xs text-white/40 mt-1">
            Développé par <span className="text-primary">{data.footer.developerCredit || "Geoff MOUELET"}</span>
          </p>
        </div>
      </Card>

      {/* Formulaire d'édition du footer */}
      <Card className="p-5 space-y-4">
        <h4 className="font-semibold flex items-center gap-2">
          <User className="w-4 h-4 text-primary" />
          Informations du footer
        </h4>

        <div className="space-y-3">
          <div>
            <Label className="text-sm">Nom complet pour les initiales</Label>
            <Input
              placeholder="Sergent Lazare Prince"
              value={data.footer.fullName || ''}
              onChange={(e) => updateFooter("fullName", e.target.value)}
            />
          </div>

          <div>
            <Label className="text-sm">Description personnelle</Label>
            <Textarea
              placeholder="Étudiant passionné transformant mes compétences en opportunités professionnelles."
              value={data.footer.description}
              onChange={(e) => updateFooter("description", e.target.value)}
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-sm">Email</Label>
              <Input
                placeholder="contact@example.com"
                value={data.footer.email}
                onChange={(e) => updateFooter("email", e.target.value)}
              />
            </div>
            <div>
              <Label className="text-sm">Téléphone</Label>
              <Input
                placeholder="+241 077657635"
                value={data.footer.phone}
                onChange={(e) => updateFooter("phone", e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label className="text-sm">Localisation</Label>
            <Input
              placeholder="Port Gentil, GABON"
              value={data.footer.location}
              onChange={(e) => updateFooter("location", e.target.value)}
            />
          </div>

          <div>
            <Label className="text-sm">WhatsApp URL</Label>
            <Input
              placeholder="https://wa.me/241..."
              value={data.footer.whatsappUrl}
              onChange={(e) => updateFooter("whatsappUrl", e.target.value)}
            />
          </div>

          <div>
            <Label className="text-sm flex items-center gap-2">
              Crédit développeur
              <TooltipProvider><Tooltip>
                <TooltipTrigger asChild><HelpCircle className="w-3.5 h-3.5 text-muted-foreground cursor-help" /></TooltipTrigger>
                <TooltipContent>Champ réservé non modifiable.</TooltipContent>
              </Tooltip></TooltipProvider>
            </Label>
            <Input value="Geoff MOUELET" readOnly className="bg-muted cursor-not-allowed" />
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Step6ContactFooter;