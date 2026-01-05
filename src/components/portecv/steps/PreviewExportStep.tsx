import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Download, Eye, Share2, Rocket, AlertCircle } from "lucide-react";

interface PreviewExportStepProps {
  data: {
    hero: { name: string; title: string; tagline: string; photoUrl: string };
    video: { url: string };
    languages: Array<{ name: string; level: string }>;
    digitalSkills: { officeSuite: Array<{ name: string }>; managementTools: Array<{ name: string }> };
    experiences: Array<{ company: string }>;
    documents: Array<{ title: string }>;
    appointment: { calendlyUrl: string };
    footer: { email: string; phone: string };
  };
}

const PreviewExportStep = ({ data }: PreviewExportStepProps) => {
  const checkItems = [
    { label: "Nom et titre", complete: Boolean(data.hero.name && data.hero.title), section: "Hero" },
    { label: "Photo de profil", complete: Boolean(data.hero.photoUrl), section: "Hero" },
    { label: "Phrase d'accroche", complete: Boolean(data.hero.tagline), section: "Hero" },
    { label: "Vidéo de présentation", complete: Boolean(data.video.url), section: "Vidéo" },
    { label: "Au moins 1 langue", complete: data.languages.length > 0, section: "Langues" },
    { label: "Compétences digitales", complete: data.digitalSkills.officeSuite.length > 0 || data.digitalSkills.managementTools.length > 0, section: "Skills" },
    { label: "Au moins 1 expérience", complete: data.experiences.length > 0, section: "Expériences" },
    { label: "Au moins 1 document", complete: data.documents.length > 0, section: "Documents" },
    { label: "Lien Calendly", complete: Boolean(data.appointment.calendlyUrl), section: "RDV" },
    { label: "Email de contact", complete: Boolean(data.footer.email), section: "Footer" },
    { label: "Téléphone", complete: Boolean(data.footer.phone), section: "Footer" },
  ];

  const completedCount = checkItems.filter(item => item.complete).length;
  const completionPercent = Math.round((completedCount / checkItems.length) * 100);
  const isReady = completionPercent >= 70;

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${
          isReady ? "bg-green-100 text-green-600" : "bg-amber-100 text-amber-600"
        }`}>
          {isReady ? (
            <CheckCircle2 className="w-10 h-10" />
          ) : (
            <AlertCircle className="w-10 h-10" />
          )}
        </div>
        <h3 className="text-xl font-bold">
          {isReady ? "Votre PorteCV est prêt !" : "Encore quelques éléments..."}
        </h3>
        <p className="text-muted-foreground">
          Complété à {completionPercent}% ({completedCount}/{checkItems.length} éléments)
        </p>
      </div>

      {/* Progress Bar */}
      <div className="h-3 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            completionPercent >= 70 ? "bg-green-500" : completionPercent >= 40 ? "bg-amber-500" : "bg-red-500"
          }`}
          style={{ width: `${completionPercent}%` }}
        />
      </div>

      {/* Checklist */}
      <Card className="p-4">
        <h4 className="font-medium mb-4">Checklist de complétion</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {checkItems.map((item, index) => (
            <div
              key={index}
              className={`flex items-center gap-2 p-2 rounded-lg ${
                item.complete ? "bg-green-50 text-green-700" : "bg-muted text-muted-foreground"
              }`}
            >
              {item.complete ? (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              ) : (
                <div className="w-4 h-4 rounded-full border-2 border-current flex-shrink-0" />
              )}
              <span className="text-sm">{item.label}</span>
              <Badge variant="outline" className="ml-auto text-xs">
                {item.section}
              </Badge>
            </div>
          ))}
        </div>
      </Card>

      {/* Summary */}
      <Card className="p-5 bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
        <h4 className="font-medium mb-4">Résumé de votre PorteCV</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-primary">{data.languages.length}</p>
            <p className="text-xs text-muted-foreground">Langues</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-primary">
              {data.digitalSkills.officeSuite.length + data.digitalSkills.managementTools.length}
            </p>
            <p className="text-xs text-muted-foreground">Compétences</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-primary">{data.experiences.length}</p>
            <p className="text-xs text-muted-foreground">Expériences</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-primary">{data.documents.length}</p>
            <p className="text-xs text-muted-foreground">Documents</p>
          </div>
        </div>
      </Card>

      {/* Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Button variant="outline" className="gap-2">
          <Eye className="w-4 h-4" />
          Prévisualiser
        </Button>
        <Button variant="outline" className="gap-2">
          <Share2 className="w-4 h-4" />
          Copier le lien
        </Button>
      </div>

      <Button
        variant="outline"
        className="w-full gap-2"
      >
        <Download className="w-4 h-4" />
        Télécharger en ZIP (bientôt)
      </Button>

      {/* Publish Info */}
      <Card className="p-4 bg-green-50 border-green-200 text-green-800">
        <div className="flex items-start gap-3">
          <Rocket className="w-5 h-5 mt-0.5" />
          <div>
            <p className="font-medium">Prêt à publier ?</p>
            <p className="text-sm opacity-80">
              Cliquez sur "Publier mon PorteCV" pour le rendre visible aux recruteurs.
              Votre école sera notifiée pour certification.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default PreviewExportStep;
