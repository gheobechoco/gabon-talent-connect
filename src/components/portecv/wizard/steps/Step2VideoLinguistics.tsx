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
  X, Plus, Play, Globe, Video, Languages, Upload, Mic, FileAudio,
  Film, Music, Volume2, CheckCircle2, Download, ArrowRight,
  ChevronRight, HelpCircle
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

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
  { value: "A1", label: "A1 - Débutant", color: "bg-gray-100 text-gray-700" },
  { value: "A2", label: "A2 - Élémentaire", color: "bg-blue-100 text-blue-700" },
  { value: "B1", label: "B1 - Intermédiaire", color: "bg-green-100 text-green-700" },
  { value: "B2", label: "B2 - Avancé", color: "bg-yellow-100 text-yellow-700" },
  { value: "C1", label: "C1 - Autonome", color: "bg-orange-100 text-orange-700" },
  { value: "C2", label: "C2 - Maîtrise", color: "bg-purple-100 text-purple-700" },
  { value: "Natif", label: "Natif", color: "bg-primary/10 text-primary" },
];

const Step2VideoLinguistics = ({ data, onChange }: Step2Props) => {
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

  return (
    <div className="space-y-8">
      {/* Video Section */}
      <div className="space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center">
            <Video className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold">Présentation Vidéo</h3>
            <p className="text-sm text-muted-foreground">
              Une vidéo vaut mille mots ! Présentez-vous en 2-3 minutes
            </p>
          </div>
        </div>

        <Card className="p-5">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="videoUrl" className="text-sm font-medium flex items-center gap-2">
                <Play className="w-4 h-4 text-red-500" />
                Lien Vidéo (YouTube/Vimeo)
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="w-3.5 h-3.5 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      Collez l'URL <strong>embed</strong> de votre vidéo (ex. https://www.youtube.com/embed/XXXX). Présentez-vous en 2-3 minutes.
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </Label>
              <div className="relative">
                <Play className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="videoUrl"
                  placeholder="https://www.youtube.com/embed/..."
                  value={data.video.url}
                  onChange={(e) => updateVideo("url", e.target.value)}
                  className="pl-10 bg-muted/50"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Utilisez le format embed pour YouTube ou Vimeo
              </p>
            </div>

            {data.video.url && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="aspect-video rounded-xl overflow-hidden bg-black shadow-lg"
              >
                <iframe
                  src={data.video.url}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </motion.div>
            )}

            {/* Titre & sous-titre : champs réservés (readonly) — texte fixe pour cohérence visuelle */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                Titre de la section
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild><HelpCircle className="w-3.5 h-3.5 text-muted-foreground cursor-help" /></TooltipTrigger>
                    <TooltipContent>Texte fixe non modifiable, garant de la cohérence du PorteCV.</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </Label>
              <Input value="Ma Présentation en Vidéo" readOnly className="bg-muted cursor-not-allowed" />
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                Sous-titre
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild><HelpCircle className="w-3.5 h-3.5 text-muted-foreground cursor-help" /></TooltipTrigger>
                    <TooltipContent>Texte fixe non modifiable.</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </Label>
              <Input value="Découvrez mon parcours" readOnly className="bg-muted cursor-not-allowed" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Transcription</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleGenerateTranscript}
                  disabled={isTranscribing || !data.video.url}
                  className="gap-2 text-xs"
                >
                  <Mic className="w-3.5 h-3.5" />
                  {isTranscribing ? "Génération..." : "Générer avec l'IA"}
                </Button>
              </div>
              <Textarea
                placeholder="Transcrivez le contenu de votre vidéo..."
                value={data.video.transcript}
                onChange={(e) => updateVideo("transcript", e.target.value)}
                rows={4}
                className="bg-muted/50"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Bande de séparation - Design exact comme dans l'image */}
      <div className="relative py-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-6 py-2.5 text-sm font-medium text-gray-800 rounded-full border border-gray-200 shadow-sm flex items-center gap-2">
            <Languages className="w-4 h-4 text-primary" />
            Mes Compétences Linguistiques
          </span>
        </div>
      </div>

      {/* Languages Section */}
      <div className="space-y-5">
        <Card className="p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <Languages className="w-4 h-4 text-white" />
            </div>
            <h4 className="font-semibold">Langues maîtrisées</h4>
            <Badge variant="outline" className="ml-auto">
              {data.languages.length} langue(s)
            </Badge>
          </div>

          {/* Language Tabs - comme dans l'image */}
          {data.languages.length > 0 && (
            <div className="mb-6">
              <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                {data.languages.map((lang, i) => (
                  <button
                    key={lang.code}
                    onClick={() => setActiveLanguage(i)}
                    className={`shrink-0 px-4 py-2 rounded-lg text-center transition-all min-w-[100px] ${
                      activeLanguage === i 
                        ? "bg-primary/10 border-2 border-primary shadow-sm" 
                        : "bg-gray-50 border border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <Flag code={[lang.flag, lang.code, lang.name]} className="mx-auto mb-1 h-5 w-[30px]" />
                    <p className="text-xs font-semibold">{lang.name}</p>
                    <p className="text-[10px] text-gray-500">{lang.level}</p>
                  </button>
                ))}
              </div>

              {/* Détails de la langue active */}
              {data.languages[activeLanguage] && (
                <motion.div
                  key={activeLanguage}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{data.languages[activeLanguage].flag}</span>
                      <div>
                        <p className="font-bold text-lg">{data.languages[activeLanguage].name}</p>
                        <Badge 
                          className={levelOptions.find(l => l.value === data.languages[activeLanguage].level)?.color}
                        >
                          {data.languages[activeLanguage].level}
                        </Badge>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeLanguage(data.languages[activeLanguage].code)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Niveau CECRL</Label>
                      <Select
                        value={data.languages[activeLanguage].level}
                        onValueChange={(value) => updateLanguage(data.languages[activeLanguage].code, "level", value)}
                      >
                        <SelectTrigger>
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

                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <Switch
                        checked={data.languages[activeLanguage].isNative}
                        onCheckedChange={(checked) => updateLanguage(data.languages[activeLanguage].code, "isNative", checked)}
                      />
                      <Label className="text-sm cursor-pointer">Langue maternelle</Label>
                    </div>
                  </div>

                  {/* Audio Upload */}
                  <div className="space-y-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-xl border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center gap-2">
                      <Mic className="w-4 h-4 text-blue-600" />
                      <Label className="text-sm font-medium text-blue-800 dark:text-blue-200">
                        Enregistrement audio
                      </Label>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <input
                        ref={(el) => (audioInputRefs.current[data.languages[activeLanguage].code] = el)}
                        type="file"
                        accept="audio/*"
                        onChange={(e) => handleAudioUpload(data.languages[activeLanguage].code, e)}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => triggerAudioUpload(data.languages[activeLanguage].code)}
                        className="gap-2 bg-white dark:bg-gray-900"
                      >
                        <Upload className="w-4 h-4" />
                        {data.languages[activeLanguage].audioUrl ? "Remplacer l'audio" : "Télécharger un audio"}
                      </Button>
                      {data.languages[activeLanguage].audioUrl && (
                        <div className="flex items-center gap-2 text-green-600 text-sm">
                          <CheckCircle2 className="w-4 h-4" />
                          Audio téléchargé
                        </div>
                      )}
                    </div>

                    {/* Audio Transcription */}
                    <div className="space-y-2">
                      <Label className="text-xs text-blue-700 dark:text-blue-300">
                        Transcription de l'audio
                      </Label>
                      <Textarea
                        placeholder="Bonjour, je m'appelle... Je maîtrise cette langue depuis..."
                        value={data.languages[activeLanguage].audioTranscript || ""}
                        onChange={(e) => updateLanguage(data.languages[activeLanguage].code, "audioTranscript", e.target.value)}
                        rows={2}
                        className="bg-white dark:bg-gray-900 resize-none text-sm"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {data.languages.length === 0 && (
            <div className="text-center py-8 text-muted-foreground bg-muted/30 rounded-lg">
              <Globe className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Aucune langue ajoutée</p>
              <p className="text-sm mt-1">Ajoutez vos langues pour montrer votre profil international</p>
            </div>
          )}

          {/* Add Language */}
          <div className="space-y-2 pt-4 border-t">
            <Label className="text-sm font-medium">Ajouter une langue</Label>
            <div className="flex flex-wrap gap-2">
              {languageOptions
                .filter(opt => !data.languages.find(l => l.code === opt.code))
                .map((lang) => (
                  <Badge
                    key={lang.code}
                    variant="outline"
                    className="cursor-pointer hover:bg-primary hover:text-primary-foreground gap-1.5 px-3 py-1.5 transition-all"
                    onClick={() => addLanguage(lang.code)}
                  >
                    <Plus className="w-3 h-3" />
                    <Flag code={[lang.flag, lang.code, lang.name]} />
                    {lang.name}
                  </Badge>
                ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Step2VideoLinguistics;