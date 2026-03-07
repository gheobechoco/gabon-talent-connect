import React, { useState } from "react";
import { useFormContext, useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Volume2 } from "lucide-react";
import { PortfolioData } from "@/types/portfolio";

interface VideoAndLanguageStepProps {
  onNext: () => void;
  onPrev: () => void;
}

// Common language flags and levels
const LANGUAGE_OPTIONS = [
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "en", name: "Anglais", flag: "🇬🇧" },
  { code: "es", name: "Espagnol", flag: "🇪🇸" },
  { code: "pt", name: "Portugais", flag: "🇵🇹" },
  { code: "de", name: "Allemand", flag: "🇩🇪" },
  { code: "it", name: "Italien", flag: "🇮🇹" },
  { code: "ja", name: "Japonais", flag: "🇯🇵" },
  { code: "zh", name: "Chinois", flag: "🇨🇳" },
  { code: "ar", name: "Arabe", flag: "🇸🇦" },
];

const LANGUAGE_LEVELS = [
  "A1 - Débutant",
  "A2 - Élémentaire",
  "B1 - Intermédiaire",
  "B2 - Intermédiaire Supérieur",
  "C1 - Avancé",
  "C2 - Natif",
];

export const VideoAndLanguageStep: React.FC<VideoAndLanguageStepProps> = ({
  onNext,
  onPrev,
}) => {
  const { control, watch, setValue } = useFormContext<PortfolioData>();
  const [videoPreview, setVideoPreview] = useState(false);

  const videoData = watch("video");
  const languages = watch("languages");

  const { fields, append, remove } = useFieldArray({
    control,
    name: "languages",
  });

  // Extract YouTube video ID from URL
  const extractYouTubeId = (url: string) => {
    const regex = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  const videoId = videoData?.url ? extractYouTubeId(videoData.url) : null;
  const embedUrl = videoId ? `https://www.youtube.com/embed/${videoId}` : null;

  const addLanguage = () => {
    append({
      code: "en",
      name: "Anglais",
      flag: "🇬🇧",
      level: "B1 - Intermédiaire",
      audioUrl: "",
      audioTranscript: "",
      isNative: false,
    });
  };

  const handleVideoUrlChange = (url: string) => {
    setValue("video.url", url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Vidéo & Langues</h2>
        <p className="text-gray-600">
          Présentez-vous en vidéo et listez vos langues maîtrisées
        </p>
      </div>

      {/* VIDEO SECTION */}
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          🎥 Ma Présentation en Vidéo
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">URL Vidéo YouTube</label>
            <Input
              placeholder="https://www.youtube.com/watch?v=..."
              value={videoData?.url || ""}
              onChange={(e) => handleVideoUrlChange(e.target.value)}
              className="mb-2"
            />
            <p className="text-xs text-gray-500">
              Collez le lien de votre vidéo YouTube ou Vimeo
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Titre</label>
            <Input
              placeholder="Ma Présentation en Vidéo"
              value={videoData?.title || ""}
              onChange={(e) => setValue("video.title", e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Sous-titre</label>
            <Input
              placeholder="Découvrez mon parcours et mes ambitions"
              value={videoData?.subtitle || ""}
              onChange={(e) => setValue("video.subtitle", e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Transcription</label>
            <Textarea
              placeholder="Transcrivez le contenu de votre vidéo... (optionnel)"
              value={videoData?.transcript || ""}
              onChange={(e) => setValue("video.transcript", e.target.value)}
              rows={4}
            />
            <p className="text-xs text-gray-500 mt-1">
              Utile pour l'accessibilité et le SEO
            </p>
          </div>

          {/* Video Preview */}
          {embedUrl && (
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setVideoPreview(!videoPreview)}
                className="text-sm text-blue-600 hover:underline"
              >
                {videoPreview ? "Masquer l'aperçu" : "Voir l'aperçu"}
              </button>
              {videoPreview && (
                <div className="mt-4 aspect-video bg-black rounded-lg overflow-hidden">
                  <iframe
                    src={embedUrl}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </Card>

      {/* LANGUAGES SECTION */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            🌍 Langues Maîtrisées
          </h3>
          <Badge variant="secondary">{fields.length}/5</Badge>
        </div>

        <div className="space-y-4">
          {fields.map((field, index) => (
            <div key={field.id} className="p-4 border border-gray-200 rounded-lg space-y-3">
              <div className="flex items-start justify-between">
                <div className="text-2xl">{watch(`languages.${index}.flag`)}</div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Langue</label>
                  <select
                    {...control.register(`languages.${index}.name`)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    {LANGUAGE_OPTIONS.map((lang) => (
                      <option key={lang.code} value={lang.name}>
                        {lang.flag} {lang.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Niveau</label>
                  <select
                    {...control.register(`languages.${index}.level`)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    {LANGUAGE_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">URL Audio (optionnel)</label>
                <Input
                  placeholder="https://example.com/audio.mp3"
                  {...control.register(`languages.${index}.audioUrl`)}
                  type="url"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Ajoutez un sample audio pour montrer votre prononciation
                </p>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  {...control.register(`languages.${index}.isNative`)}
                  className="w-4 h-4"
                />
                <label className="ml-2 text-sm">Langue maternelle</label>
              </div>

              {watch(`languages.${index}.audioUrl`) && (
                <div className="flex items-center gap-2 p-2 bg-gray-100 rounded">
                  <Volume2 className="w-4 h-4" />
                  <audio
                    controls
                    className="flex-1 h-6"
                    src={watch(`languages.${index}.audioUrl`)}
                  />
                </div>
              )}
            </div>
          ))}

          {fields.length < 5 && (
            <Button
              type="button"
              variant="outline"
              onClick={addLanguage}
              className="w-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              Ajouter une langue
            </Button>
          )}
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

export default VideoAndLanguageStep;
