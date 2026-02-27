import React from "react";
import { useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { AlertCircle, CheckCircle } from "lucide-react";
import { PortfolioData } from "@/types/portfolio";

interface AppointmentStepProps {
  onNext: () => void;
  onPrev: () => void;
}

export const AppointmentStep: React.FC<AppointmentStepProps> = ({ onNext, onPrev }) => {
  const { control, watch, setValue } = useFormContext<PortfolioData>();

  const appointment = watch("appointment");
  const calendlyUrl = appointment?.calendlyUrl;

  const isValidCalendlyUrl = (url: string) => {
    return url.includes("calendly.com");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Rendez-vous Calendly</h2>
        <p className="text-gray-600">
          Intégrez votre calendrier Calendly pour que les recruteurs puissent vous contacter
        </p>
      </div>

      <Card className="p-6 bg-blue-50 border-blue-200">
        <div className="flex gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-semibold mb-1">Comment configurer Calendly ?</p>
            <ol className="list-decimal list-inside space-y-1 text-xs">
              <li>Créez un compte sur <a href="https://calendly.com" target="_blank" rel="noopener noreferrer" className="underline">calendly.com</a></li>
              <li>Créez votre calendrier de disponibilités</li>
              <li>Récupérez votre lien public (ex: calendly.com/votreprenom)</li>
              <li>Collez-le ci-dessous</li>
            </ol>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          📅 Intégration Calendly
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Lien Calendly</label>
            <Input
              placeholder="https://calendly.com/votreprenom"
              value={calendlyUrl || ""}
              onChange={(e) => setValue("appointment.calendlyUrl", e.target.value)}
              className={calendlyUrl && !isValidCalendlyUrl(calendlyUrl) ? "border-red-500" : ""}
            />
            {calendlyUrl && !isValidCalendlyUrl(calendlyUrl) && (
              <p className="text-sm text-red-600 mt-1">Veuillez entrer une URL Calendly valide</p>
            )}
            {calendlyUrl && isValidCalendlyUrl(calendlyUrl) && (
              <p className="text-sm text-green-600 mt-1 flex items-center gap-1">
                <CheckCircle className="w-4 h-4" /> URL valide ✓
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Titre CTA</label>
            <Input
              placeholder="Ex: Prêt à Me Rencontrer ?"
              value={appointment?.title || ""}
              onChange={(e) => setValue("appointment.title", e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Sous-titre</label>
            <Textarea
              placeholder="Ex: Planifiez un entretien directement depuis mon portfolio"
              value={appointment?.subtitle || ""}
              onChange={(e) => setValue("appointment.subtitle", e.target.value)}
              rows={2}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Email de notification</label>
            <Input
              type="email"
              placeholder="contact@example.com"
              value={appointment?.notificationEmail || ""}
              onChange={(e) => setValue("appointment.notificationEmail", e.target.value)}
            />
            <p className="text-xs text-gray-500 mt-1">
              Vous recevrez une notification à cet email pour chaque rendez-vous
            </p>
          </div>

          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <input
              type="checkbox"
              checked={appointment?.showNotifications || false}
              onChange={(e) =>
                setValue("appointment.showNotifications", e.target.checked)
              }
              className="w-4 h-4"
              id="notifications"
            />
            <label htmlFor="notifications" className="text-sm cursor-pointer">
              Activer les notifications
            </label>
          </div>
        </div>
      </Card>

      {/* PREVIEW */}
      {calendlyUrl && isValidCalendlyUrl(calendlyUrl) && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Aperçu Calendly</h3>
          <div className="bg-gray-100 rounded-lg h-96 flex items-center justify-center overflow-auto">
            <iframe
              src={`${calendlyUrl}?hide_event_type_details=1&hide_gdpr_policy=1`}
              width="100%"
              height="100%"
              frameBorder="0"
              title="Calendly Preview"
            />
          </div>
        </Card>
      )}

      {/* NAVIGATION */}
      <div className="flex gap-4 pt-4">
        <Button variant="outline" onClick={onPrev}>
          ← Précédent
        </Button>
        <Button
          onClick={onNext}
          className="flex-1"
          disabled={!calendlyUrl || !isValidCalendlyUrl(calendlyUrl)}
        >
          Suivant →
        </Button>
      </div>
    </div>
  );
};

export default AppointmentStep;
