import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { X, Plus, Play, Globe, Video, Languages, Upload, Mic, FileAudio } from "lucide-react";
import { useRef } from "react";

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
  const audioInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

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
          <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <Video className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <h3 className="font-semibold">Présentation Vidéo</h3>
            <p className="text-sm text-muted-foreground">
              Une vidéo vaut mille mots ! Présentez-vous en 2-3 minutes
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="videoUrl" className="text-sm font-medium">
              Lien Vidéo YouTube/Vimeo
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
            <div className="aspect-video rounded-xl overflow-hidden bg-black shadow-lg">
              <iframe
                src={data.video.url}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
        </div>
      </div>

      {/* Languages Section */}
      <div className="space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <Languages className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold">Compétences Linguistiques</h3>
            <p className="text-sm text-muted-foreground">
              Niveaux CECRL (A1-C2) avec enregistrement audio
            </p>
          </div>
        </div>

        {/* Current Languages */}
        <div className="space-y-3">
          {data.languages.map((lang) => (
            <Card key={lang.code} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{lang.flag}</span>
                  <div>
                    <p className="font-semibold">{lang.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge 
                        className={levelOptions.find(l => l.value === lang.level)?.color || "bg-muted"}
                      >
                        {lang.level}
                      </Badge>
                      {lang.isNative && (
                        <Badge variant="outline" className="text-xs">
                          Langue maternelle
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeLanguage(lang.code)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs">Niveau CECRL</Label>
                    <Select
                      value={lang.level}
                      onValueChange={(value) => updateLanguage(lang.code, "level", value)}
                    >
                      <SelectTrigger className="bg-muted/50">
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
                      checked={lang.isNative}
                      onCheckedChange={(checked) => updateLanguage(lang.code, "isNative", checked)}
                    />
                    <Label className="text-sm cursor-pointer">Langue maternelle</Label>
                  </div>
                </div>

                {/* Audio Upload Section */}
                <div className="space-y-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-xl border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-blue-600" />
                    <Label className="text-sm font-medium text-blue-800 dark:text-blue-200">
                      Enregistrement audio
                    </Label>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <input
                      ref={(el) => (audioInputRefs.current[lang.code] = el)}
                      type="file"
                      accept="audio/*"
                      onChange={(e) => handleAudioUpload(lang.code, e)}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => triggerAudioUpload(lang.code)}
                      className="gap-2 bg-white dark:bg-gray-900"
                    >
                      <Upload className="w-4 h-4" />
                      {lang.audioUrl ? "Remplacer l'audio" : "Télécharger un fichier audio"}
                    </Button>
                    {lang.audioUrl && (
                      <div className="flex items-center gap-2 text-green-600 text-sm">
                        <FileAudio className="w-4 h-4" />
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
                      value={lang.audioTranscript || ""}
                      onChange={(e) => updateLanguage(lang.code, "audioTranscript", e.target.value)}
                      rows={2}
                      className="bg-white dark:bg-gray-900 resize-none text-sm"
                    />
                    <p className="text-xs text-blue-600 dark:text-blue-400">
                      La transcription aide les recruteurs et améliore l'accessibilité
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          ))}

          {data.languages.length === 0 && (
            <Card className="p-8 text-center bg-muted/30 border-dashed">
              <Globe className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
              <p className="font-medium">Aucune langue ajoutée</p>
              <p className="text-sm text-muted-foreground mt-1">
                Ajoutez vos langues pour montrer votre profil international
              </p>
            </Card>
          )}
        </div>

        {/* Add Language */}
        <div className="space-y-2">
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
                  <span className="text-base">{lang.flag}</span>
                  {lang.name}
                </Badge>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Step2VideoLinguistics;
