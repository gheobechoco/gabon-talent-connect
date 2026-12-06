import { useState, useRef, useEffect, useCallback } from "react";
import { Flag } from "@/components/ui/flag";
import { Play, Pause, Square, Volume2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import FloatingDots from "./FloatingDots";

const defaultLanguages = [
  {
    code: "fr",
    name: "Français",
    flag: "🇫🇷",
    level: "C2 - Natif",
    speechLang: "fr-FR",
    transcription:
      "Bonjour, je m'appelle Geoff Mouelet. Je suis passionné par le commerce, le marketing digital et l'innovation. Actuellement étudiant en école de commerce, je développe mes compétences en gestion, en communication et en stratégie commerciale. Mon objectif est de devenir un professionnel polyvalent, capable de relever les défis du monde des affaires moderne.",
  },
  {
    code: "en",
    name: "Anglais",
    flag: "🇬🇧",
    level: "B2 - Intermédiaire Supérieur",
    speechLang: "en-GB",
    transcription:
      "Hello, my name is Geoff Mouelet. I am passionate about business, digital marketing and innovation. Currently studying at a business school, I am developing my skills in management, communication and commercial strategy. My goal is to become a versatile professional, capable of meeting the challenges of the modern business world.",
  },
  {
    code: "es",
    name: "Espagnol",
    flag: "🇪🇸",
    level: "B1 - Intermédiaire",
    speechLang: "es-ES",
    transcription:
      "Hola, me llamo Geoff Mouelet. Me apasionan el comercio, el marketing digital y la innovación. Actualmente estudio en una escuela de negocios, donde desarrollo mis habilidades en gestión, comunicación y estrategia comercial. Mi objetivo es convertirme en un profesional versátil, capaz de enfrentar los desafíos del mundo empresarial moderno.",
  },
];

export interface PremiumLanguage { code: string; name: string; flag: string; level: string; speechLang?: string; transcription?: string }

const speechMap: Record<string, string> = { fr: "fr-FR", en: "en-GB", an: "en-GB", es: "es-ES", de: "de-DE", al: "de-DE", pt: "pt-PT", po: "pt-PT", zh: "zh-CN", ch: "zh-CN", ar: "ar-SA" };

export default function VideoAndLanguage({ languages: input, videoUrl, studentName }: { languages?: PremiumLanguage[]; videoUrl?: string; studentName?: string }) {
  const languages = (input && input.length ? input : defaultLanguages).map((l) => ({
    ...l,
    speechLang: l.speechLang || speechMap[l.code.toLowerCase().slice(0, 2)] || "fr-FR",
    transcription: l.transcription || (studentName ? `Bonjour, je m'appelle ${studentName}. Je maîtrise le ${l.name} au niveau ${l.level}. Je suis motivé à mettre mes compétences au service de projets ambitieux.` : defaultLanguages[0].transcription),
  }));
  const [selectedLanguage, setSelectedLanguage] = useState(() => languages[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  // Vidéo chargée seulement au clic (économise les données mobiles)
  const [videoOn, setVideoOn] = useState(false);
  const embed = toEmbed(videoUrl);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const wordsRef = useRef<string[]>([]);

  const stopSpeech = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setHighlightIndex(-1);
  }, []);

  // Stop when changing language
  useEffect(() => {
    stopSpeech();
  }, [selectedLanguage, stopSpeech]);

  const playSpeech = () => {
    if (isPlaying) {
      stopSpeech();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(selectedLanguage.transcription);
    utterance.lang = selectedLanguage.speechLang;
    utterance.rate = 0.9;
    utterance.pitch = 1;

    wordsRef.current = selectedLanguage.transcription.split(" ");

    utterance.onboundary = (event) => {
      if (event.name === "word") {
        const spokenText = selectedLanguage.transcription.substring(0, event.charIndex);
        const wordIndex = spokenText.split(" ").length - 1;
        setHighlightIndex(wordIndex);
      }
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setHighlightIndex(-1);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setHighlightIndex(-1);
    };

    utteranceRef.current = utterance;
    setIsPlaying(true);
    window.speechSynthesis.speak(utterance);
  };

  const words = selectedLanguage.transcription.split(" ");

  return (
    <section className="py-20 bg-background relative overflow-hidden">
      <FloatingDots />
      <div className="container mx-auto px-4 relative z-10">
        <div className={`grid gap-12 ${embed ? "lg:grid-cols-2" : "max-w-3xl mx-auto"}`}>
          {/* Vidéo de présentation : affichée seulement si l'étudiant en a ajouté une */}
          {embed && <div className="space-y-6">
            <div className="text-center lg:text-left">
              <h2 className="text-4xl font-bold text-foreground mb-3">
                Ma Présentation en Vidéo
              </h2>
              <p className="text-muted-foreground text-lg">
                Découvrez mon parcours et mes ambitions
              </p>
            </div>

            <div className="relative aspect-video bg-muted rounded-2xl overflow-hidden border">
              {videoOn ? (
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={`${embed}${embed.includes("?") ? "&" : "?"}autoplay=1`}
                  title="Présentation vidéo"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button type="button" onClick={() => setVideoOn(true)} className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center" aria-label="Lire la vidéo de présentation">
                  <span className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
                    <Play className="h-8 w-8 text-primary-foreground ml-1" />
                  </span>
                  <span className="font-medium text-foreground">Lire la vidéo</span>
                  <span className="text-xs text-muted-foreground">Utilise des données mobiles</span>
                </button>
              )}
            </div>
          </div>}

          {/* Language Skills */}
          <div className="space-y-6">
            <div className="text-center lg:text-left">
              <h2 className="text-4xl font-bold text-foreground mb-3">
                Mes Compétences Linguistiques
              </h2>
              <p className="text-muted-foreground text-lg">
                Écoutez ma maîtrise des langues
              </p>
            </div>

            {/* Language Selector */}
            <div className="grid grid-cols-3 gap-3">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setSelectedLanguage(lang)}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                    selectedLanguage.code === lang.code
                      ? "border-accent bg-accent/10 shadow-lg scale-105"
                      : "border-border bg-card hover:border-accent/50"
                  }`}
                >
                  <Flag code={[lang.flag, lang.code, lang.name]} className="mx-auto mb-2 h-6 w-9" />
                  <div className="text-sm font-semibold text-foreground">{lang.name}</div>
                  <div className="text-xs text-muted-foreground mt-1">{lang.level}</div>
                </button>
              ))}
            </div>

            {/* Audio Player */}
            <div className="bg-card rounded-2xl p-6 border border-border shadow-lg">
              <div className="flex items-center gap-4 mb-4">
                <Flag code={[selectedLanguage.flag, selectedLanguage.code, selectedLanguage.name]} className="h-8 w-12" />
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-foreground">{selectedLanguage.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedLanguage.level}</p>
                </div>
              </div>

              {/* Audio Controls */}
              <div className="flex items-center gap-3">
                <Button
                  size="icon"
                  onClick={playSpeech}
                  className="bg-accent hover:bg-accent/80"
                >
                  {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                </Button>
                {isPlaying && (
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={stopSpeech}
                  >
                    <Square className="h-4 w-4" />
                  </Button>
                )}
                <div className="flex items-center gap-2 ml-auto">
                  <Volume2 className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {isPlaying ? "Lecture en cours..." : "Appuyez pour écouter"}
                  </span>
                </div>
              </div>

              {/* Transcription with word highlighting */}
              <div className="mt-4 p-4 bg-muted/50 rounded-lg max-h-40 overflow-y-auto">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">Transcription</span>
                </div>
                <p className="text-sm leading-relaxed">
                  {words.map((word, i) => (
                    <span
                      key={i}
                      className={`transition-colors duration-150 ${
                        i <= highlightIndex
                          ? "text-accent font-semibold"
                          : "text-muted-foreground"
                      }`}
                    >
                      {word}{" "}
                    </span>
                  ))}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function toEmbed(url?: string) {
  if (!url) return undefined;
  const m = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : url;
}
