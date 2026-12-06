import { useState, useRef, useEffect } from "react";
import { Flag } from "@/components/ui/flag";
import { motion } from "framer-motion";
import { Play, Pause, Volume2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTx } from "@/contexts/LanguageContext";

interface Language {
  code: string;
  name: string;
  flag: string;
  level: string;
  audioUrl?: string;
  transcript?: string;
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

// Default mock languages with transcriptions
const defaultLanguages: Language[] = [
  {
    code: "fr",
    name: "Français",
    flag: "🇫🇷",
    level: "C2 - Natif",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    transcript: "Bonjour, je m'appelle Marie Ndong. Je suis étudiante en gestion des entreprises à l'Université Omar Bongo. Passionnée par le management et l'innovation, je recherche un stage de fin d'études pour mettre en pratique mes compétences."
  },
  {
    code: "en",
    name: "Anglais",
    flag: "🇬🇧",
    level: "B2 - Avancé",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    transcript: "Hello, my name is Marie Ndong. I am a business management student at Omar Bongo University. Passionate about management and innovation, I am seeking an internship to apply my skills in a professional environment."
  },
  {
    code: "es",
    name: "Espagnol",
    flag: "🇪🇸",
    level: "A2 - Élémentaire",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    transcript: "Hola, me llamo Marie Ndong. Soy estudiante de gestión empresarial en la Universidad Omar Bongo. Me apasiona la gestión y la innovación, y busco unas prácticas para aplicar mis habilidades."
  }
];

const VideoLanguagesSection = ({ data }: VideoLanguagesSectionProps) => {
  const tx = useTx();
  const [videoStarted, setVideoStarted] = useState(false);
  // Merge provided languages with default transcriptions
  const languages = (data.languages?.length > 0 ? data.languages : defaultLanguages).map((lang, i) => ({
    ...lang,
    audioUrl: lang.audioUrl || defaultLanguages[i]?.audioUrl,
    transcript: lang.transcript || defaultLanguages.find(d => d.code === lang.code?.toLowerCase())?.transcript || defaultLanguages[i]?.transcript
  }));

  const [selectedLanguage, setSelectedLanguage] = useState<Language>(languages[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      setCurrentTime(audio.currentTime);
      setProgress((audio.currentTime / audio.duration) * 100);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
      setCurrentTime(0);
    };

    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [selectedLanguage]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleLanguageChange = (lang: Language) => {
    setSelectedLanguage(lang);
    setIsPlaying(false);
    setProgress(0);
    setCurrentTime(0);
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getLanguageCode = (lang: Language) => {
    const codeMap: Record<string, string> = {
      fr: "FR", français: "FR",
      en: "GB", anglais: "GB",
      es: "ES", espagnol: "ES",
      de: "DE", allemand: "DE",
      pt: "PT", portugais: "PT",
    };
    return codeMap[lang.code?.toLowerCase()] || codeMap[lang.name?.toLowerCase()] || lang.code?.toUpperCase() || "FR";
  };

  return (
    <section className="py-16 bg-background relative overflow-hidden">
      {/* Decorative dots */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-accent/20 rounded-full"
            style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%` }}
            animate={{ opacity: [0.15, 0.35, 0.15] }}
            transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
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

            <Card className="relative aspect-video bg-gradient-to-br from-pink-200 via-pink-100 to-rose-200 rounded-2xl overflow-hidden group cursor-pointer border-0 shadow-lg">
              {data.videoUrl && videoStarted ? (
                <iframe
                  src={data.videoUrl}
                  title={data.videoTitle || "Ma présentation en vidéo"}
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : data.videoUrl ? (
                // Le lecteur n'est chargé qu'au clic : pas de données mobiles consommées sans le vouloir
                <button
                  type="button"
                  onClick={() => setVideoStarted(true)}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                    <Play className="w-7 h-7 text-foreground ml-1" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-medium text-foreground">{tx("Lire la vidéo", "Play video")}</span>
                  <span className="text-xs text-foreground/60">{tx("Utilise des données mobiles", "Uses mobile data")}</span>
                </button>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-2xl z-10"
                  >
                    <Play className="w-8 h-8 text-foreground ml-1" />
                  </motion.div>
                  <p className="mt-4 text-sm text-foreground/60">Cliquez pour regarder la vidéo</p>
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
            <p className="text-accent mb-6 font-medium">
              Écoutez ma maîtrise des langues étrangères
            </p>

            {/* Language tabs */}
            <div className="flex gap-3 mb-6">
              {languages.slice(0, 3).map((lang, index) => (
                <button
                  key={lang.code || index}
                  onClick={() => handleLanguageChange(lang)}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all text-center ${
                    selectedLanguage?.code === lang.code
                      ? "border-accent bg-accent/5 shadow-sm"
                      : "border-border hover:border-accent/50 bg-card"
                  }`}
                >
                  <Flag code={[lang.flag, lang.code, lang.name]} className="mx-auto mb-1 h-5 w-[30px]" />
                  <p className="text-2xl font-bold text-foreground mb-0.5">
                    {getLanguageCode(lang)}
                  </p>
                  <p className="text-sm font-medium text-foreground">{lang.name}</p>
                  <p className="text-xs text-muted-foreground">{lang.level}</p>
                </button>
              ))}
            </div>

            {/* Selected language details with audio player */}
            {selectedLanguage && (
              <Card className="p-5 rounded-xl border shadow-sm bg-card">
                <audio ref={audioRef} src={selectedLanguage.audioUrl} preload="metadata" />
                
                <div className="flex items-center gap-4 mb-4">
                  <Flag code={[selectedLanguage.flag, selectedLanguage.code, selectedLanguage.name]} className="h-6 w-9" />
                  <div>
                    <p className="font-bold text-lg text-foreground">
                      {selectedLanguage.name}
                    </p>
                    <p className="text-sm text-accent font-medium">
                      {selectedLanguage.level}
                    </p>
                  </div>
                </div>

                {/* Audio player */}
                <div className="flex items-center gap-3 mb-3">
                  <Button
                    size="icon"
                    className="bg-accent hover:bg-accent/90"
                    onClick={togglePlay}
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5" />
                    )}
                  </Button>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-accent rounded-full"
                      style={{ width: `${progress}%` }}
                      transition={{ duration: 0.1 }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground min-w-fit">
                    {formatTime(currentTime)} / {formatTime(duration || 180)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-muted-foreground" />
                  <div className="w-24 h-1.5 bg-muted rounded-full">
                    <div className="w-3/4 h-full bg-accent rounded-full" />
                  </div>
                </div>

                {/* Transcription */}
                {selectedLanguage.transcript && (
                  <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4 text-accent" />
                      <span className="font-medium text-sm text-foreground">Transcription</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {selectedLanguage.transcript}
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
