import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Mail, 
  Phone, 
  GraduationCap, 
  Briefcase, 
  Globe,
  Calendar,
  CheckCircle2,
  User
} from "lucide-react";

interface PreviewData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  photoUrl?: string;
  professionalTitle: string;
  tagline: string;
  availability: string;
  school: string;
  educationLevel: string;
  diploma: string;
  specialization: string;
  skills: Array<{ name: string; level: number }>;
  languages: Array<{ name: string; level: string }>;
  experiences: Array<{
    title: string;
    company: string;
    period: string;
    description: string;
  }>;
  theme: string;
}

interface PorteCVPreviewProps {
  data: PreviewData;
  viewMode: "mobile" | "desktop";
}

const PorteCVPreview = ({ data, viewMode }: PorteCVPreviewProps) => {
  const themeColors = {
    classic: "from-primary to-primary/80",
    modern: "from-emerald-600 to-emerald-500",
    minimal: "from-gray-800 to-gray-700",
    african: "from-amber-600 to-red-600"
  };

  const gradientClass = themeColors[data.theme as keyof typeof themeColors] || themeColors.classic;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`bg-card rounded-xl shadow-lg border overflow-hidden transition-all duration-300 ${
        viewMode === "mobile" ? "max-w-[320px]" : "w-full"
      }`}
    >
      {/* Header */}
      <div className={`bg-gradient-to-r ${gradientClass} p-6 text-white`}>
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center overflow-hidden border-2 border-white/40">
            {data.photoUrl ? (
              <img src={data.photoUrl} alt="Photo" className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-white/60" />
            )}
          </div>
          
          {/* Info */}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold truncate">
              {data.firstName || "Prénom"} {data.lastName || "Nom"}
            </h2>
            <p className="text-white/90 text-sm truncate">
              {data.professionalTitle || "Votre titre professionnel"}
            </p>
            {data.tagline && (
              <p className="text-white/80 text-xs mt-1 line-clamp-2">
                {data.tagline}
              </p>
            )}
          </div>
        </div>

        {/* Contact info */}
        <div className="mt-4 flex flex-wrap gap-3 text-xs text-white/80">
          {data.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {data.location}
            </span>
          )}
          {data.email && (
            <span className="flex items-center gap-1">
              <Mail className="w-3 h-3" /> {data.email}
            </span>
          )}
          {data.phone && (
            <span className="flex items-center gap-1">
              <Phone className="w-3 h-3" /> {data.phone}
            </span>
          )}
        </div>

        {/* Availability badge */}
        {data.availability && (
          <div className="mt-3">
            <Badge className="bg-white/20 text-white border-white/30 text-xs">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              {data.availability === "available" && "Disponible immédiatement"}
              {data.availability === "soon" && "Disponible sous 1 mois"}
              {data.availability === "searching" && "En recherche active"}
              {data.availability === "internship" && "Recherche stage"}
            </Badge>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Formation */}
        {(data.school || data.diploma) && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <GraduationCap className="w-4 h-4 text-primary" />
              Formation
            </h3>
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="font-medium text-sm">{data.diploma || "Diplôme"}</p>
              {data.specialization && (
                <p className="text-xs text-muted-foreground">{data.specialization}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {data.school || "Établissement"} • {data.educationLevel || "Niveau"}
              </p>
            </div>
          </div>
        )}

        {/* Compétences */}
        {data.skills && data.skills.length > 0 && data.skills.some(s => s.name) && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <Briefcase className="w-4 h-4 text-primary" />
              Compétences
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {data.skills.filter(s => s.name).slice(0, 8).map((skill, i) => (
                <Badge 
                  key={i} 
                  variant="secondary" 
                  className="text-xs"
                >
                  {skill.name}
                </Badge>
              ))}
              {data.skills.filter(s => s.name).length > 8 && (
                <Badge variant="outline" className="text-xs">
                  +{data.skills.filter(s => s.name).length - 8}
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Langues */}
        {data.languages && data.languages.length > 0 && data.languages.some(l => l.name) && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <Globe className="w-4 h-4 text-primary" />
              Langues
            </h3>
            <div className="flex flex-wrap gap-2">
              {data.languages.filter(l => l.name).map((lang, i) => (
                <span key={i} className="text-xs bg-muted px-2 py-1 rounded">
                  {lang.name} <span className="text-muted-foreground">({lang.level})</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Expériences */}
        {data.experiences && data.experiences.length > 0 && data.experiences.some(e => e.title || e.company) && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <Calendar className="w-4 h-4 text-primary" />
              Expériences
            </h3>
            <div className="space-y-2">
              {data.experiences.filter(e => e.title || e.company).slice(0, 2).map((exp, i) => (
                <div key={i} className="bg-muted/50 rounded-lg p-2">
                  <p className="font-medium text-xs">{exp.title}</p>
                  <p className="text-xs text-muted-foreground">{exp.company}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t px-4 py-3 bg-muted/30">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Certifié PorteCV</span>
          <Badge variant="outline" className="text-[10px]">Premium</Badge>
        </div>
      </div>
    </motion.div>
  );
};

export default PorteCVPreview;
