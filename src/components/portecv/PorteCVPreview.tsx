import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Mail, 
  Phone, 
  Briefcase, 
  Globe,
  Calendar,
  CheckCircle2,
  User,
  Play,
  FileText,
  Linkedin,
  MessageCircle
} from "lucide-react";

interface PreviewData {
  hero: {
    name: string;
    title: string;
    tagline: string;
    isFreelance: boolean;
    roles: string[];
    searchTypes: string[];
    projectsCount: number;
    skillsCount: number;
    description: string;
    photoUrl: string;
  };
  video: {
    url: string;
    title: string;
  };
  languages: Array<{
    name: string;
    flag: string;
    level: string;
  }>;
  digitalSkills: {
    officeSuite: Array<{ name: string; percentage: number }>;
    managementTools: Array<{ name: string; percentage: number }>;
  };
  experiences: Array<{
    company: string;
    position: string;
    period: string;
    result: string;
  }>;
  documents: Array<{
    title: string;
    type: string;
    badge: string;
    color: string;
  }>;
  appointment: {
    title: string;
    calendlyUrl: string;
  };
  footer: {
    email: string;
    phone: string;
    location: string;
    linkedinUrl: string;
    whatsappUrl: string;
  };
}

interface PorteCVPreviewProps {
  data: PreviewData;
  viewMode: "mobile" | "desktop";
}

const PorteCVPreview = ({ data, viewMode }: PorteCVPreviewProps) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`bg-card rounded-xl shadow-lg border overflow-hidden transition-all duration-300 ${
        viewMode === "mobile" ? "max-w-[320px]" : "w-full"
      }`}
    >
      {/* Header - Hero Section */}
      <div className="bg-gradient-to-br from-primary to-primary/80 p-6 text-primary-foreground">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center overflow-hidden border-2 border-white/40">
            {data.hero.photoUrl ? (
              <img src={data.hero.photoUrl} alt="Photo" className="w-full h-full object-cover" />
            ) : (
              <User className="w-8 h-8 text-white/60" />
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold truncate">
              {data.hero.name || "Votre nom"}
            </h2>
            <p className="text-white/90 text-sm truncate">
              {data.hero.title || "Titre professionnel"}
            </p>
            {data.hero.isFreelance && (
              <Badge className="bg-green-500/20 text-white border-green-400/50 text-xs mt-1">
                Disponible Freelance
              </Badge>
            )}
          </div>
        </div>

        {data.hero.tagline && (
          <p className="text-white/80 text-xs mt-3 italic line-clamp-2">
            "{data.hero.tagline}"
          </p>
        )}

        {/* Search types */}
        {data.hero.searchTypes.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {data.hero.searchTypes.slice(0, 3).map((type, i) => (
              <Badge key={i} className="bg-white/20 text-white text-[10px] border-none">
                {type}
              </Badge>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="flex gap-4 mt-4 text-xs">
          <span>{data.hero.projectsCount} projets</span>
          <span>{data.hero.skillsCount} compétences</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4 max-h-[400px] overflow-y-auto">
        {/* Video indicator */}
        {data.video.url && (
          <div className="flex items-center gap-2 p-2 bg-muted/50 rounded-lg">
            <Play className="w-4 h-4 text-primary" />
            <span className="text-xs">{data.video.title || "Vidéo de présentation"}</span>
          </div>
        )}

        {/* Languages */}
        {data.languages.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold flex items-center gap-2 text-foreground">
              <Globe className="w-3 h-3 text-primary" />
              Langues
            </h3>
            <div className="flex flex-wrap gap-2">
              {data.languages.map((lang, i) => (
                <span key={i} className="text-xs bg-muted px-2 py-1 rounded flex items-center gap-1">
                  <span>{lang.flag}</span>
                  {lang.name}
                  <span className="text-muted-foreground">({lang.level})</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Digital Skills */}
        {(data.digitalSkills.officeSuite.length > 0 || data.digitalSkills.managementTools.length > 0) && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold flex items-center gap-2 text-foreground">
              <Briefcase className="w-3 h-3 text-primary" />
              Compétences
            </h3>
            <div className="space-y-1">
              {[...data.digitalSkills.officeSuite, ...data.digitalSkills.managementTools].slice(0, 4).map((skill, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-xs flex-1">{skill.name}</span>
                  <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded-full" 
                      style={{ width: `${skill.percentage}%` }} 
                    />
                  </div>
                  <span className="text-[10px] text-muted-foreground w-8">{skill.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Experiences */}
        {data.experiences.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold flex items-center gap-2 text-foreground">
              <Calendar className="w-3 h-3 text-primary" />
              Expériences
            </h3>
            <div className="space-y-2">
              {data.experiences.slice(0, 2).map((exp, i) => (
                <div key={i} className="bg-muted/50 rounded-lg p-2">
                  <p className="font-medium text-xs">{exp.position || "Poste"}</p>
                  <p className="text-[10px] text-muted-foreground">{exp.company} • {exp.period}</p>
                  {exp.result && (
                    <Badge variant="outline" className="text-[10px] mt-1 text-green-600 border-green-200">
                      {exp.result}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Documents */}
        {data.documents.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold flex items-center gap-2 text-foreground">
              <FileText className="w-3 h-3 text-primary" />
              Documents
            </h3>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {data.documents.slice(0, 3).map((doc, i) => (
                <div
                  key={i}
                  className={`flex-shrink-0 p-2 rounded-lg bg-gradient-to-br ${doc.color} text-white min-w-[100px]`}
                >
                  <p className="text-xs font-medium truncate">{doc.title}</p>
                  <Badge className="bg-white/20 text-white text-[10px] border-none mt-1">
                    {doc.badge}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Appointment CTA */}
        {data.appointment.calendlyUrl && (
          <div className="bg-gradient-to-r from-accent/10 to-primary/10 rounded-lg p-3 text-center">
            <Calendar className="w-5 h-5 mx-auto text-primary mb-1" />
            <p className="text-xs font-medium">{data.appointment.title || "Prendre RDV"}</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t px-4 py-3 bg-muted/30 space-y-2">
        <div className="flex flex-wrap gap-3 text-[10px] text-muted-foreground">
          {data.footer.email && (
            <span className="flex items-center gap-1">
              <Mail className="w-3 h-3" /> {data.footer.email}
            </span>
          )}
          {data.footer.phone && (
            <span className="flex items-center gap-1">
              <Phone className="w-3 h-3" /> {data.footer.phone}
            </span>
          )}
          {data.footer.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {data.footer.location}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {data.footer.linkedinUrl && (
              <Linkedin className="w-4 h-4 text-muted-foreground" />
            )}
            {data.footer.whatsappUrl && (
              <MessageCircle className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3 h-3 text-green-500" />
            <span className="text-[10px] text-muted-foreground">PorteCV Premium</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PorteCVPreview;
