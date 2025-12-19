import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, GraduationCap, Calendar, Star, Eye } from "lucide-react";

interface ProfileCardProps {
  name: string;
  formation: string;
  niveau: string;
  competences: string[];
  disponibilite: string;
  score: number;
  region: string;
  certifie?: boolean;
  photoUrl?: string;
}

const ProfileCard = ({
  name,
  formation,
  niveau,
  competences,
  disponibilite,
  score,
  region,
  certifie = true,
  photoUrl,
}: ProfileCardProps) => {
  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-success";
    if (score >= 70) return "text-accent";
    return "text-muted-foreground";
  };

  return (
    <div className="group card-institutional hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      {/* Header with certification badge */}
      <div className="section-header flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary-foreground/20 flex items-center justify-center overflow-hidden">
            {photoUrl ? (
              <img src={photoUrl} alt={name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-primary-foreground font-bold text-lg">
                {name.split(" ").map((n) => n[0]).join("")}
              </span>
            )}
          </div>
          <div>
            <h3 className="font-semibold text-primary-foreground">{name}</h3>
            <p className="text-sm text-primary-foreground/80">{formation}</p>
          </div>
        </div>
        {certifie && (
          <Badge className="bg-accent text-accent-foreground border-0 gap-1">
            <Star className="w-3 h-3" />
            Certifié
          </Badge>
        )}
      </div>

      {/* Content */}
      <div className="p-5 space-y-4">
        {/* Info row */}
        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-primary" />
            {niveau}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-primary" />
            {region}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-primary" />
            {disponibilite}
          </span>
        </div>

        {/* Competences */}
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-2">Compétences clés</p>
          <div className="flex flex-wrap gap-2">
            {competences.slice(0, 3).map((comp) => (
              <Badge key={comp} variant="secondary" className="text-xs font-normal">
                {comp}
              </Badge>
            ))}
          </div>
        </div>

        {/* Score */}
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Score de compatibilité</span>
            <span className={`font-bold text-lg ${getScoreColor(score)}`}>{score}%</span>
          </div>
          <Button size="sm" className="gap-2">
            <Eye className="w-4 h-4" />
            Voir le PorteCV
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;
