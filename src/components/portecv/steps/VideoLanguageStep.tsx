import { Input } from "@/components/ui/input";
import { Flag } from "@/components/ui/flag";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { X, Plus, Play, Globe } from "lucide-react";

interface Language {
  code: string;
  name: string;
  flag: string;
  level: string;
  audioUrl: string;
  isNative: boolean;
}

interface VideoLanguageStepProps {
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
  { code: "fang", name: "Fang", flag: "🇬🇦" },
  { code: "punu", name: "Punu", flag: "🇬🇦" },
  { code: "nzebi", name: "Nzébi", flag: "🇬🇦" },
  { code: "teke", name: "Téké", flag: "🇬🇦" },
];

const levelOptions = [
  { value: "A1", label: "A1 - Débutant" },
  { value: "A2", label: "A2 - Élémentaire" },
  { value: "B1", label: "B1 - Intermédiaire" },
  { value: "B2", label: "B2 - Intermédiaire avancé" },
  { value: "C1", label: "C1 - Avancé" },
  { value: "C2", label: "C2 - Maîtrise" },
  { value: "Natif", label: "Natif" },
];

const VideoLanguageStep = ({ data, onChange }: VideoLanguageStepProps) => {
  const addLanguage = (code: string) => {
    const langOption = languageOptions.find(l => l.code === code);
    if (langOption && !data.languages.find(l => l.code === code)) {
      onChange("languages", [...data.languages, {
        code: langOption.code,
        name: langOption.name,
        flag: langOption.flag,
        level: "B1",
        audioUrl: "",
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

  return (
    <div className="space-y-8">
      {/* Video Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Play className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Présentation Vidéo</h3>
        </div>

        <Card className="p-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="videoTitle">Titre de la section</Label>
            <Input
              id="videoTitle"
              placeholder="Ma Présentation en Vidéo"
              value={data.video.title}
              onChange={(e) => updateVideo("title", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="videoSubtitle">Sous-titre</Label>
            <Input
              id="videoSubtitle"
              placeholder="Découvrez mon parcours et mes ambitions"
              value={data.video.subtitle}
              onChange={(e) => updateVideo("subtitle", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="videoUrl">
              URL de la vidéo (YouTube/Vimeo) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="videoUrl"
              placeholder="https://www.youtube.com/embed/..."
              value={data.video.url}
              onChange={(e) => updateVideo("url", e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Utilisez le format embed : youtube.com/embed/VIDEO_ID
            </p>
          </div>

          {data.video.url && (
            <div className="aspect-video rounded-lg overflow-hidden bg-muted">
              <iframe
                src={data.video.url}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="transcript">Transcription</Label>
            <Textarea
              id="transcript"
              placeholder="Bonjour, je m'appelle... Je suis étudiant en gestion..."
              value={data.video.transcript}
              onChange={(e) => updateVideo("transcript", e.target.value)}
              rows={4}
            />
            <p className="text-xs text-muted-foreground">
              La transcription améliore l'accessibilité et le référencement
            </p>
          </div>
        </Card>
      </div>

      {/* Languages Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Compétences Linguistiques</h3>
        </div>

        {/* Current Languages */}
        <div className="space-y-3">
          {data.languages.map((lang) => (
            <Card key={lang.code} className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Flag code={[lang.flag, lang.code, lang.name]} className="h-5 w-[30px]" />
                  <div>
                    <p className="font-medium">{lang.name}</p>
                    <p className="text-sm text-muted-foreground">{lang.level}</p>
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

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Niveau</Label>
                  <Select
                    value={lang.level}
                    onValueChange={(value) => updateLanguage(lang.code, "level", value)}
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
                    checked={lang.isNative}
                    onCheckedChange={(checked) => updateLanguage(lang.code, "isNative", checked)}
                  />
                  <Label className="text-sm">Langue maternelle</Label>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                <Label>Audio (optionnel)</Label>
                <Input
                  placeholder="URL audio de présentation dans cette langue"
                  value={lang.audioUrl}
                  onChange={(e) => updateLanguage(lang.code, "audioUrl", e.target.value)}
                />
              </div>
            </Card>
          ))}
        </div>

        {/* Add Language */}
        <div className="space-y-2">
          <Label>Ajouter une langue</Label>
          <div className="flex flex-wrap gap-2">
            {languageOptions
              .filter(opt => !data.languages.find(l => l.code === opt.code))
              .map((lang) => (
                <Badge
                  key={lang.code}
                  variant="outline"
                  className="cursor-pointer hover:bg-primary hover:text-primary-foreground gap-1"
                  onClick={() => addLanguage(lang.code)}
                >
                  <Plus className="w-3 h-3" />
                  <Flag code={[lang.flag, lang.code, lang.name]} className="mr-1.5" />{lang.name}
                </Badge>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoLanguageStep;
