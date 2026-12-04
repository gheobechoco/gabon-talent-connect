import { Button } from "@/components/ui/button";
import { Flag } from "@/components/ui/flag";
import { useLanguage } from "@/contexts/LanguageContext";

/** Bascule FR ⇄ EN en un clic. Affiche la langue vers laquelle on bascule. */
export const LanguageToggle = () => {
  const { language, setLanguage } = useLanguage();
  const next = language === "fr" ? "en" : "fr";

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setLanguage(next)}
      className="gap-1.5 px-2 font-semibold tabular-nums text-muted-foreground hover:text-foreground"
      aria-label={language === "fr" ? "Switch to English" : "Passer en français"}
      lang={next}
    >
      <Flag code={next} />
      {next.toUpperCase()}
    </Button>
  );
};
