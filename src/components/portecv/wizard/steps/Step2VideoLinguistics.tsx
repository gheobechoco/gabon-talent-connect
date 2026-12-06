import { Input } from "@/components/ui/input";
import { Flag } from "@/components/ui/flag";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Plus, Play, Globe, Video, Languages, Upload, Mic,
  CheckCircle2, HelpCircle, Trash2, Loader2
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useTx } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

interface Language {
  code: string;
  name: string;
  flag: string;
  level: string;
  audioUrl: string;
  audioTranscript: string;
  isNative: boolean;
}

interface Step2Props {
  data: {
    video: {
      url: string;
      transcript: string;
      title: string;
      subtitle: string;
    };
    languages: Language[];
  };
  onChange: (field: string, value: unknown) => void;
}

const languageOptions = [
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "en", name: "Anglais", flag: "🇬🇧" },
  { code: "es", name: "Espagnol", flag: "🇪🇸" },
  { code: "zh", name: "Chinois", flag: "🇨🇳" },
  { code: "ar", name: "Arabe", flag: "🇸🇦" },
  { code: "pt", name: "Portugais", flag: "🇵🇹" },
  { code: "de", name: "Allemand", flag: "🇩🇪" },
  { code: "fang", name: "Fang", flag: "🇬🇦" },
  { code: "punu", name: "Punu", flag: "🇬🇦" },
  { code: "nzebi", name: "Nzébi", flag: "🇬🇦" },
  { code: "teke", name: "Téké", flag: "🇬🇦" },
  { code: "myene", name: "Myènè", flag: "🇬🇦" },
];

const levelOptions = [
  { value: "A1", label: "A1 - Débutant" },
  { value: "A2", label: "A2 - Élémentaire" },
  { value: "B1", label: "B1 - Intermédiaire" },
  { value: "B2", label: "B2 - Avancé" },
  { value: "C1", label: "C1 - Autonome" },
  { value: "C2", label: "C2 - Maîtrise" },
  { value: "Natif", label: "Natif" },
];

const Step2VideoLinguistics = ({ data, onChange }: Step2Props) => {
  const tx = useTx();
  const [activeLanguage, setActiveLanguage] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const audioInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  const handleGenerateTranscript = async () => {
    if (!data.video.url) {
      toast.error("Ajoutez d'abord l'URL de votre vidéo");
      return;
    }
    setIsTranscribing(true);
    try {
      const { data: res, error } = await supabase.functions.invoke("transcribe-video", {
        body: { video_url: data.video.url, context: data.video.transcript || "" },
      });
      if (error) throw error;
      if (res?.transcript) {
        updateVideo("transcript", res.transcript);
        toast.success("Transcription générée !");
      }
    } catch (e: any) {
      toast.error("Échec de la génération", { description: e.message });
    } finally {
      setIsTranscribing(false);
    }
  };

  const addLanguage = (code: string) => {
    const langOption = languageOptions.find(l => l.code === code);
    if (langOption && !data.languages.find(l => l.code === code)) {
      onChange("languages", [...data.languages, {
        code: langOption.code,
        name: langOption.name,
        flag: langOption.flag,
        level: "B1",
        audioUrl: "",
        audioTranscript: "",
        isNative: false,
      }]);
    }
  };

  const updateLanguage = (code: string, field: string, value: unknown) => {
    onChange("languages", data.languages.map(lang =>
      lang.code === code ? { ...lang, [field]: value } : lang
    ));
  };

  const removeLanguage = (code: string) => {
    onChange("languages", data.languages.filter(l => l.code !== code));
  };

  const updateVideo = (field: string, value: string) => {
    onChange("video", { ...data.video, [field]: value });
  };

  const handleAudioUpload = (langCode: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('audio/')) {
        toast.error('Veuillez sélectionner un fichier audio');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        toast.error("L'audio ne doit pas dépasser 10MB");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        updateLanguage(langCode, "audioUrl", reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerAudioUpload = (langCode: string) => {
    audioInputRefs.current[langCode]?.click();
  };

  const active = data.languages[activeLanguage];

  return (
    <div className="space-y-8">
      {/* Video Section */}
      <div className="space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b">
          <div className="w-10 h-10 shrink-0 rounded-md bg-primary/10 flex items-center justify-center">
            <Video className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <h3 className="font-sans font-semibold">{tx("Présentation vidéo (facultative)", "Video introduction (optional)")}</h3>
            <p className="text-sm text-muted-foreground">
              {tx(
                "Vous pouvez publier votre PorteCV sans vidéo. Une vidéo consomme des données mobiles, pour vous comme pour le recruteur : si vous en ajoutez une, visez 1 à 2 minutes.",
                "You can publish your PorteCV without a video. A video uses mobile data, for you and for the recruiter: if you add one, aim for 1 to 2 minutes."
              )}
            </p>
          </div>
        </div>

        <Card className="p-4 sm:p-5 shadow-none">
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Label htmlFor="videoUrl" className="text-sm font-medium">
                  {tx("Lien de la vidéo, facultatif (YouTube ou Vimeo)", "Video link, optional (YouTube or Vimeo)")}
                </Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button type="button" aria-label={tx("Aide", "Help")} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground">
                        <HelpCircle className="w-4 h-4" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      {tx(
                        "Collez l'URL embed de votre vidéo (ex. https://www.youtube.com/embed/XXXX)",
                        "Paste the embed URL of your video (e.g. https://www.youtube.com/embed/XXXX)"
                      )}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <div className="relative">
                <Play className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="videoUrl"
                  type="url"
                  inputMode="url"
                  placeholder="https://www.youtube.com/embed/..."
                  value={data.video.url}
                  onChange={(e) => updateVideo("url", e.target.value)}
                  className="pl-10 h-11 sm:h-10"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {tx("Utilisez le format embed pour YouTube ou Vimeo", "Use the embed format for YouTube or Vimeo")}
              </p>
            </div>

            {data.video.url && (
              <div className="aspect-video rounded-lg overflow-hidden bg-black border">
                <iframe
                  src={data.video.url}
                  title={tx("Aperçu de la vidéo", "Video preview")}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}

            {/* Titre & sous-titre : champs réservés (readonly) — texte fixe pour cohérence visuelle */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="videoSectionTitle" className="text-sm font-medium">{tx("Titre de la section", "Section title")}</Label>
                <Input id="videoSectionTitle" value="Ma Présentation en Vidéo" readOnly className="bg-muted cursor-not-allowed" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="videoSectionSubtitle" className="text-sm font-medium">{tx("Sous-titre", "Subtitle")}</Label>
                <Input id="videoSectionSubtitle" value="Découvrez mon parcours" readOnly className="bg-muted cursor-not-allowed" />
              </div>
              <p className="text-xs text-muted-foreground sm:col-span-2">
                {tx("Ces deux textes sont fixes pour garder un PorteCV cohérent", "These two texts are fixed to keep your PorteCV consistent")}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="videoTranscript" className="text-sm font-medium">{tx("Transcription", "Transcript")}</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleGenerateTranscript}
                  disabled={isTranscribing || !data.video.url}
                  className="gap-2"
                >
                  {isTranscribing ? <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" /> : <Mic className="w-4 h-4" />}
                  {isTranscribing ? tx("Transcription…", "Transcribing…") : tx("Transcrire la vidéo", "Transcribe video")}
                </Button>
              </div>
              <Textarea
                id="videoTranscript"
                placeholder={tx("Transcrivez le contenu de votre vidéo", "Write down what you say in your video")}
                value={data.video.transcript}
                onChange={(e) => updateVideo("transcript", e.target.value)}
                rows={4}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Languages Section */}
      <div className="space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b">
          <div className="w-10 h-10 shrink-0 rounded-md bg-primary/10 flex items-center justify-center">
            <Languages className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-sans font-semibold">{tx("Langues", "Languages")}</h3>
            <p className="text-sm text-muted-foreground">
              {tx("Niveau et extrait audio pour chaque langue", "Level and audio sample for each language")}
            </p>
          </div>
          <Badge variant="outline" className="shrink-0 tabular-nums">
            {data.languages.length} {tx("langue(s)", "language(s)")}
          </Badge>
        </div>

        <Card className="p-4 sm:p-5 shadow-none">
          {data.languages.length > 0 && (
            <div className="mb-6">
              <div className="flex gap-2 mb-4 overflow-x-auto pb-2" role="group" aria-label={tx("Langues ajoutées", "Added languages")}>
                {data.languages.map((lang, i) => (
                  <button
                    key={lang.code}
                    type="button"
                    aria-pressed={activeLanguage === i}
                    onClick={() => setActiveLanguage(i)}
                    className={cn(
                      "shrink-0 min-h-11 px-3 py-2 rounded-md border flex items-center gap-2 text-left transition-colors",
                      activeLanguage === i
                        ? "border-primary bg-primary/5"
                        : "border-input bg-background hover:border-primary/50"
                    )}
                  >
                    <Flag code={[lang.flag, lang.code, lang.name]} />
                    <span className="text-sm font-medium">{lang.name}</span>
                    <span className="text-xs text-muted-foreground">{lang.level}</span>
                  </button>
                ))}
              </div>

              {/* Détails de la langue active */}
              {active && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Flag code={[active.flag, active.code, active.name]} className="h-5 w-[30px]" />
                      <p className="font-sans font-semibold truncate">{active.name}</p>
                      <Badge variant="secondary" className="rounded-md">{active.level}</Badge>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeLanguage(active.code)}
                      aria-label={tx(`Retirer ${active.name}`, `Remove ${active.name}`)}
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">{tx("Niveau CECRL", "CEFR level")}</Label>
                      <Select
                        value={active.level}
                        onValueChange={(value) => updateLanguage(active.code, "level", value)}
                      >
                        <SelectTrigger className="h-11 sm:h-10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {levelOptions.map((level) => (
                            <SelectItem key={level.value} value={level.value}>
                              {level.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex items-center gap-3 min-h-11 px-3 rounded-md border sm:self-end sm:h-10 sm:min-h-0">
                      <Switch
                        id={`native-${active.code}`}
                        checked={active.isNative}
                        onCheckedChange={(checked) => updateLanguage(active.code, "isNative", checked)}
                      />
                      <Label htmlFor={`native-${active.code}`} className="text-sm font-medium cursor-pointer">
                        {tx("Langue maternelle", "Native language")}
                      </Label>
                    </div>
                  </div>

                  {/* Audio Upload */}
                  <div className="space-y-3 p-4 rounded-lg border bg-muted/40">
                    <div className="flex items-center gap-2">
                      <Mic className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{tx("Enregistrement audio", "Audio recording")}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        ref={(el) => (audioInputRefs.current[active.code] = el)}
                        type="file"
                        accept="audio/*"
                        onChange={(e) => handleAudioUpload(active.code, e)}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => triggerAudioUpload(active.code)}
                        className="gap-2 bg-background max-sm:h-11 max-sm:w-full"
                      >
                        <Upload className="w-4 h-4" />
                        {active.audioUrl ? tx("Remplacer l'audio", "Replace audio") : tx("Ajouter un audio", "Add audio")}
                      </Button>
                      {active.audioUrl && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CheckCircle2 className="w-4 h-4 text-primary" />
                          {tx("Audio ajouté", "Audio added")}
                        </div>
                      )}
                    </div>

                    {/* Audio Transcription */}
                    <div className="space-y-2">
                      <Label htmlFor={`audio-transcript-${active.code}`} className="text-sm font-medium">
                        {tx("Transcription de l'audio", "Audio transcript")}
                      </Label>
                      <Textarea
                        id={`audio-transcript-${active.code}`}
                        placeholder="Bonjour, je m'appelle... Je maîtrise cette langue depuis..."
                        value={active.audioTranscript || ""}
                        onChange={(e) => updateLanguage(active.code, "audioTranscript", e.target.value)}
                        rows={2}
                        className="bg-background resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {data.languages.length === 0 && (
            <div className="text-center py-8 text-muted-foreground rounded-lg border border-dashed mb-4">
              <Globe className="w-5 h-5 mx-auto mb-2" />
              <p className="text-sm font-medium text-foreground">{tx("Aucune langue ajoutée", "No language added")}</p>
              <p className="text-sm mt-1">{tx("Choisissez vos langues ci-dessous", "Pick your languages below")}</p>
            </div>
          )}

          {/* Add Language */}
          <div className="space-y-2 pt-4 border-t">
            <p className="text-sm font-medium">{tx("Ajouter une langue", "Add a language")}</p>
            <div className="flex flex-wrap gap-2">
              {languageOptions
                .filter(opt => !data.languages.find(l => l.code === opt.code))
                .map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => addLanguage(lang.code)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md border border-input bg-background px-3 text-sm transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden />
                    <Flag code={[lang.flag, lang.code, lang.name]} />
                    {lang.name}
                  </button>
                ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Step2VideoLinguistics;
