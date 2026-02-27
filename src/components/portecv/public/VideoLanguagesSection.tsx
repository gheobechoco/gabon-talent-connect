import { useState } from "react";
import { motion } from "framer-motion";
import { Play, Volume2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Language {
  code: string;
  name: string;
  flag: string;
  level: string;
  audioUrl?: string;
}

interface VideoLanguagesSectionProps {
  data: {
    videoUrl?: string;
    videoTitle?: string;
    videoSubtitle?: string;
    transcript?: string;
    languages: Language[];
  };
}

const VideoLanguagesSection = ({ data }: VideoLanguagesSectionProps) => {
  const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(
    data.languages?.[0] || null
  );
  const [isPlaying, setIsPlaying] = useState(false);

  const getFlagEmoji = (code: string) => {
    const flags: Record<string, string> = {
      fr: "🇫🇷",
      en: "🇬🇧",
      es: "🇪🇸",
      de: "🇩🇪",
      pt: "🇵🇹",
      zh: "🇨🇳",
      ar: "🇸🇦",
    };
    return flags[code.toLowerCase()] || "🏳️";
  };

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Video Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold text-foreground mb-2">
              {data.videoTitle || "Ma présentation en vidéo"}
            </h2>
            <p className="text-muted-foreground mb-6">
              {data.videoSubtitle || "Découvrez mon parcours et mes ambitions"}
            </p>

            {/* Video player */}
            <Card className="relative aspect-video bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl overflow-hidden group cursor-pointer">
              {data.videoUrl ? (
                <iframe
                  src={data.videoUrl}
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg"
                  >
                    <Play className="w-8 h-8 text-foreground ml-1" />
                  </motion.div>
                  <p className="mt-4 text-primary font-medium">
                    Cliquez pour regarder la vidéo
                  </p>
                </div>
              )}
            </Card>
          </motion.div>

          {/* Languages Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Mes Compétences Linguistiques
            </h2>
            <p className="text-muted-foreground mb-6">
              Écoutez ma maîtrise des langues étrangères
            </p>

            {/* Language tabs */}
            <div className="flex gap-3 mb-6">
              {data.languages?.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setSelectedLanguage(lang)}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                    selectedLanguage?.code === lang.code
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <p className="text-2xl font-bold text-foreground">
                    {lang.code.toUpperCase()}
                  </p>
                  <p className="text-sm font-medium">{lang.name}</p>
                  <p className="text-xs text-muted-foreground">{lang.level}</p>
                </button>
              ))}
            </div>

            {/* Selected language details */}
            {selectedLanguage && (
              <Card className="p-6 rounded-xl">
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-3xl font-bold">
                    {selectedLanguage.code.toUpperCase()}
                  </span>
                  <div>
                    <p className="font-semibold text-lg">
                      {selectedLanguage.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {selectedLanguage.level}
                    </p>
                  </div>
                </div>

                {/* Audio player */}
                <div className="flex items-center gap-4 mb-4">
                  <Button
                    size="icon"
                    className="bg-primary hover:bg-primary/90"
                    onClick={() => setIsPlaying(!isPlaying)}
                  >
                    <Play className="w-4 h-4" />
                  </Button>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-primary"
                      initial={{ width: "0%" }}
                      animate={{ width: isPlaying ? "45%" : "0%" }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground">
                    1:23 / 3:45
                  </span>
                </div>

                {/* Volume control */}
                <div className="flex items-center gap-2 mb-4">
                  <Volume2 className="w-4 h-4 text-muted-foreground" />
                  <div className="w-24 h-1 bg-muted rounded-full">
                    <div className="w-1/2 h-full bg-muted-foreground rounded-full" />
                  </div>
                </div>

                {/* Transcript */}
                {data.transcript && (
                  <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4" />
                      <span className="font-medium">Transcription</span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {data.transcript}
                    </p>
                  </div>
                )}
              </Card>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default VideoLanguagesSection;
