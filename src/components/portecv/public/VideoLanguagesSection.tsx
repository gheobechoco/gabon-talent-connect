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

  // Map language code to country code for display
  const getLanguageCode = (lang: Language) => {
    const codeMap: Record<string, string> = {
      fr: "FR",
      français: "FR",
      en: "GB",
      anglais: "GB",
      es: "ES",
      espagnol: "ES",
      de: "DE",
      allemand: "DE",
      pt: "PT",
      portugais: "PT",
    };
    return codeMap[lang.code?.toLowerCase()] || codeMap[lang.name?.toLowerCase()] || lang.code?.toUpperCase() || "FR";
  };

  return (
    <section className="py-16 bg-white relative overflow-hidden">
      {/* Decorative dots */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary/30 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{
              duration: 2 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Video Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              {data.videoTitle || "Ma présentation en vidéo"}
            </h2>
            <p className="text-muted-foreground mb-6">
              {data.videoSubtitle || "Découvrez mon parcours et mes ambitions"}
            </p>

            {/* Video player - matching pink gradient reference */}
            <Card className="relative aspect-video bg-gradient-to-br from-pink-100 via-pink-50 to-rose-100 rounded-2xl overflow-hidden group cursor-pointer border-0 shadow-lg">
              {data.videoUrl ? (
                <iframe
                  src={data.videoUrl}
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                  
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-16 h-16 md:w-20 md:h-20 bg-white rounded-full flex items-center justify-center shadow-xl z-10"
                  >
                    <Play className="w-6 h-6 md:w-8 md:h-8 text-gray-700 ml-1" />
                  </motion.div>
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
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              Mes Compétences Linguistiques
            </h2>
            <p className="text-primary mb-6">
              Écoutez ma maîtrise des langues étrangères
            </p>

            {/* Language tabs - matching reference design */}
            <div className="flex gap-3 mb-6">
              {(data.languages?.length > 0 ? data.languages : [
                { code: "fr", name: "Français", flag: "🇫🇷", level: "C2 - Natif" }
              ]).slice(0, 3).map((lang, index) => (
                <button
                  key={lang.code || index}
                  onClick={() => setSelectedLanguage(lang)}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all text-center ${
                    selectedLanguage?.code === lang.code
                      ? "border-primary bg-primary/5 shadow-sm"
                      : "border-border hover:border-primary/50 bg-white"
                  }`}
                >
                  <p className="text-2xl font-bold text-foreground mb-1">
                    {getLanguageCode(lang)}
                  </p>
                  <p className="text-sm font-medium text-foreground">{lang.name}</p>
                  <p className="text-xs text-muted-foreground">{lang.level}</p>
                </button>
              ))}
            </div>

            {/* Selected language details */}
            {selectedLanguage && (
              <Card className="p-5 rounded-xl border shadow-sm bg-white">
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-2xl font-bold text-foreground">
                    {getLanguageCode(selectedLanguage)}
                  </span>
                  <div>
                    <p className="font-semibold text-lg text-foreground">
                      {selectedLanguage.name}
                    </p>
                    <p className="text-sm text-primary">
                      {selectedLanguage.level}
                    </p>
                  </div>
                </div>

                {/* Audio player */}
                <div className="flex items-center gap-3 mb-3">
                  <Button
                    size="icon"
                    className="bg-primary hover:bg-primary/90 w-10 h-10 rounded-full"
                    onClick={() => setIsPlaying(!isPlaying)}
                  >
                    <Play className="w-4 h-4 ml-0.5" />
                  </Button>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-primary rounded-full"
                      initial={{ width: "0%" }}
                      animate={{ width: isPlaying ? "45%" : "0%" }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground min-w-fit">
                    1:23 / 3:45
                  </span>
                </div>

                {/* Volume control */}
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-muted-foreground" />
                  <div className="w-24 h-1 bg-muted rounded-full">
                    <div className="w-3/4 h-full bg-primary rounded-full" />
                  </div>
                </div>

                {/* Transcript */}
                {data.transcript && (
                  <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium text-sm">Transcription</span>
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
