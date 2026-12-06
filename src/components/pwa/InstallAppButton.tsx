import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useTx } from "@/contexts/LanguageContext";
import { openIosInstallHelp, useInstallPrompt } from "@/hooks/useInstallPrompt";

type Props = {
  /** "dropdown" : entrée du menu compte (bureau) ; "mobile" : bouton du menu mobile. */
  variant: "dropdown" | "mobile";
  /** Appelé après le clic (par ex. pour fermer le menu mobile). */
  onDone?: () => void;
};

/**
 * « Installer l'application » : invite native quand le navigateur la propose,
 * sinon (iOS) une fenêtre d'instructions Partager → « Sur l'écran d'accueil ».
 * Rien n'est affiché si l'app est déjà installée ou impossible à installer.
 */
export function InstallAppButton({ variant, onDone }: Props) {
  const tx = useTx();
  const { canInstall, promptInstall, needsIosInstructions } = useInstallPrompt();

  if (!canInstall && !needsIosInstructions) return null;

  const handleClick = () => {
    onDone?.();
    if (canInstall) void promptInstall();
    // Laisse le menu se fermer (et rendre le focus) avant d'ouvrir la fenêtre.
    else window.setTimeout(openIosInstallHelp, 0);
  };

  const label = tx("Installer l'application", "Install the app");

  if (variant === "dropdown") {
    return (
      <DropdownMenuItem onSelect={handleClick} className="cursor-pointer">
        <Download className="mr-2 h-4 w-4" />
        {label}
      </DropdownMenuItem>
    );
  }

  return (
    <Button variant="ghost" className="w-full justify-start gap-2" onClick={handleClick}>
      <Download className="w-4 h-4" />
      {label}
    </Button>
  );
}
