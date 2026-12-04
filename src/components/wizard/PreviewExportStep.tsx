import React, { useState } from "react";
import { Flag } from "@/components/ui/flag";
import { useFormContext } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Download,
  Share2,
  Eye,
  CheckCircle,
  AlertCircle,
  Loader,
} from "lucide-react";
import { PortfolioData } from "@/types/portfolio";

interface PreviewExportStepProps {
  onPrev: () => void;
  onPublish?: () => Promise<void>;
}

export const PreviewExportStep: React.FC<PreviewExportStepProps> = ({
  onPrev,
  onPublish,
}) => {
  const { watch } = useFormContext<PortfolioData>();
  const [isPublishing, setIsPublishing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const formData = watch();

  // Validation
  const validatePortfolio = () => {
    const errors: string[] = [];

    if (!formData.hero?.name) errors.push("Nom complet requis");
    if (!formData.hero?.title) errors.push("Titre professionnel requis");
    if (!formData.video?.url) errors.push("Vidéo de présentation requise");
    if (!formData.appointment?.calendlyUrl) errors.push("Calendly requis");
    if (!formData.footer?.email) errors.push("Email de contact requis");
    if (formData.languages?.length === 0) errors.push("Au moins une langue requise");

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handlePublish = async () => {
    if (!validatePortfolio()) return;

    setIsPublishing(true);
    try {
      if (onPublish) {
        await onPublish();
      }
      // Show success message
    } catch (error) {
      console.error("Erreur lors de la publication:", error);
    } finally {
      setIsPublishing(false);
    }
  };

  const generateJSON = () => {
    const dataStr = JSON.stringify(formData, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `portfolio-${formData.hero?.name?.replace(/\s+/g, "-") || "export"}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const generateZIP = async () => {
    // This would typically use JSZip or similar library
    // For now, just export JSON
    generateJSON();
  };

  const sharePortfolio = () => {
    const text = `Découvrez mon portfolio professionnel créé avec Gabon Talent Connect - ${formData.hero?.name}`;
    if (navigator.share) {
      navigator.share({
        title: formData.hero?.name,
        text,
        url: window.location.href,
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert("Lien copié dans le presse-papiers!");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Aperçu & Publication</h2>
        <p className="text-gray-600">
          Vérifiez votre portfolio et publiez-le ou exportez-le
        </p>
      </div>

      {/* VALIDATION STATUS */}
      <Card className={`p-6 ${validationErrors.length > 0 ? "bg-red-50 border-red-200" : "bg-green-50 border-green-200"}`}>
        <div className="flex items-start gap-3">
          {validationErrors.length > 0 ? (
            <>
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900 mb-2">Erreurs détectées:</h3>
                <ul className="space-y-1 text-sm text-red-800">
                  {validationErrors.map((error, idx) => (
                    <li key={idx}>• {error}</li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <>
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-green-900">Portfolio complet ✓</h3>
                <p className="text-sm text-green-800">
                  Tous les éléments obligatoires sont remplis
                </p>
              </div>
            </>
          )}
        </div>
      </Card>

      {/* PORTFOLIO SUMMARY */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">📊 Résumé du Portfolio</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3 bg-blue-50 rounded-lg">
            <p className="text-2xl font-bold text-blue-600">
              {formData.digitalSkills?.officeSuite?.length || 0}
            </p>
            <p className="text-xs text-gray-600">Compétences Office</p>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg">
            <p className="text-2xl font-bold text-purple-600">
              {formData.digitalSkills?.managementTools?.length || 0}
            </p>
            <p className="text-xs text-gray-600">Outils de Gestion</p>
          </div>
          <div className="p-3 bg-green-50 rounded-lg">
            <p className="text-2xl font-bold text-green-600">
              {formData.experiences?.length || 0}
            </p>
            <p className="text-xs text-gray-600">Expériences</p>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg">
            <p className="text-2xl font-bold text-orange-600">
              {formData.documents?.length || 0}
            </p>
            <p className="text-xs text-gray-600">Documents</p>
          </div>
        </div>
      </Card>

      {/* PREVIEW SECTIONS */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Eye className="w-5 h-5" /> Aperçu
          </h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? "Masquer" : "Voir l'aperçu"}
          </Button>
        </div>

        {showPreview && (
          <div className="space-y-6 mt-6 p-4 bg-gray-50 rounded-lg max-h-96 overflow-y-auto">
            {/* Hero Preview */}
            {formData.hero && (
              <div>
                <h4 className="font-semibold mb-2">📄 Hero</h4>
                <div className="text-sm space-y-1 pl-4">
                  <p><strong>Nom:</strong> {formData.hero.name}</p>
                  <p><strong>Titre:</strong> {formData.hero.title}</p>
                  <p><strong>Tagline:</strong> {formData.hero.tagline}</p>
                </div>
              </div>
            )}

            {/* Languages Preview */}
            {formData.languages && formData.languages.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">🌍 Langues</h4>
                <div className="text-sm pl-4 space-y-1">
                  {formData.languages.map((lang, idx) => (
                    <p key={idx} className="flex items-center gap-1.5"><Flag code={[lang.flag, lang.code, lang.name]} />{lang.name} - {lang.level}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Skills Preview */}
            {formData.digitalSkills && (
              <div>
                <h4 className="font-semibold mb-2">⚙️ Compétences</h4>
                <div className="text-sm pl-4">
                  <p><strong>Office:</strong> {formData.digitalSkills.officeSuite?.length || 0}</p>
                  <p><strong>Gestion:</strong> {formData.digitalSkills.managementTools?.length || 0}</p>
                </div>
              </div>
            )}

            {/* Documents Preview */}
            {formData.documents && formData.documents.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">📄 Documents</h4>
                <div className="text-sm pl-4 space-y-1">
                  {formData.documents.map((doc, idx) => (
                    <p key={idx}>• {doc.title} ({doc.badge})</p>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* ACTION BUTTONS */}
      <div className="space-y-4">
        {/* Export Options */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Download className="w-5 h-5" /> Exporter
          </h3>
          <div className="flex flex-col gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={generateJSON}
              className="justify-start"
            >
              <Download className="w-4 h-4 mr-2" />
              Télécharger JSON
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={generateZIP}
              className="justify-start"
            >
              <Download className="w-4 h-4 mr-2" />
              Télécharger ZIP (Portfolio Complet)
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={sharePortfolio}
              className="justify-start"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Partager le Portfolio
            </Button>
          </div>
        </Card>

        {/* Navigation & Publish */}
        <div className="flex gap-4">
          <Button variant="outline" onClick={onPrev}>
            ← Précédent
          </Button>
          <Button
            onClick={handlePublish}
            disabled={validationErrors.length > 0 || isPublishing}
            className="flex-1 flex items-center justify-center gap-2"
          >
            {isPublishing && <Loader className="w-4 h-4 animate-spin" />}
            {isPublishing ? "Publication..." : "✨ Publier le Portfolio"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PreviewExportStep;
