import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, GraduationCap, Calendar, CheckCircle2, Eye } from "lucide-react";

interface ProfileCardProps {
  id?: string;
  name: string;
  formation: string;
  niveau: string;
  competences: string[];
  disponibilite: string;
  score: number;
  region: string;
  certifie?: boolean;
  photoUrl?: string;
  index?: number;
}

const ProfileCard = ({
  id,
  name,
  formation,
  niveau,
  competences,
  disponibilite,
  score,
  region,
  certifie = true,
  photoUrl,
  index = 0,
}: ProfileCardProps) => {
  const getScoreColor = (s: number) => {
    if (s >= 85) return "bg-emerald-500";
    if (s >= 70) return "bg-accent";
    return "bg-muted-foreground";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: "easeOut" }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="group"
    >
      <div className="bg-card rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow border border-border">
        {/* Header with gradient */}
        <div className="gradient-hero p-4 relative">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-primary-foreground/20 flex items-center justify-center overflow-hidden ring-2 ring-primary-foreground/30">
              {photoUrl ? (
                <img src={photoUrl} alt={name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-primary-foreground font-bold text-lg">
                  {name.split(" ").map((n) => n[0]).join("")}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-primary-foreground text-base leading-tight truncate">{name}</h3>
              <p className="text-sm text-primary-foreground/80 truncate">{formation}</p>
            </div>
          </div>
          {certifie && (
            <Badge className="absolute top-3 right-3 bg-emerald-500 text-white border-0 text-[10px] gap-1 px-2 py-0.5">
              <CheckCircle2 className="w-3 h-3" />
              Certifié
            </Badge>
          )}
        </div>

        {/* Stats row */}
        <div className="px-4 pt-3 pb-2">
          <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 text-primary" />
              {niveau}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-primary" />
              {region}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              {disponibilite}
            </span>
          </div>
        </div>

        {/* Skills */}
        <div className="px-4 pb-3">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5">
            Domaines de compétences
          </p>
          <div className="flex flex-wrap gap-1.5">
            {competences.slice(0, 3).map((comp) => (
              <Badge key={comp} variant="secondary" className="text-[11px] font-normal px-2 py-0.5">
                {comp}
              </Badge>
            ))}
          </div>
        </div>

        {/* Score + CTA */}
        <div className="px-4 pb-4 pt-1 border-t border-border">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Compatibilité</p>
              <span className="font-bold text-lg text-foreground">{score}%</span>
            </div>
            <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${getScoreColor(score)}`}
                initial={{ width: 0 }}
                whileInView={{ width: `${score}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.3 + index * 0.1 }}
              />
            </div>
          </div>
          <Link to={id ? `/portecv/${id}` : "#"}>
            <Button size="sm" className="w-full gap-2 rounded-xl">
              <Eye className="w-4 h-4" />
              Voir le PorteCV
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ProfileCard;
