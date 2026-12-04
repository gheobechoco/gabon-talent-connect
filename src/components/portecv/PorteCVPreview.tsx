import { motion } from "framer-motion";
import { Flag } from "@/components/ui/flag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  MessageCircle,
  GraduationCap,
  Clock,
  Building2,
  Download,
  ExternalLink,
  Award,
  FileCheck,
} from "lucide-react";

// Interface enrichie avec les nouvelles propriétés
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
    // Nouveaux champs
    experienceYears?: string;      // Ex: "5 ans et plus"
    organizationLogo?: string;     // URL du logo de l'école/entreprise
    organizationName?: string;     // Nom de l'organisation (pour alt)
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
    size?: string;
    description?: string;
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

// Fonction pour obtenir l'icône appropriée selon le type de document
const getDocumentIcon = (type: string) => {
  const lowerType = type.toLowerCase();
  if (lowerType.includes("diplôme") || lowerType.includes("certification")) {
    return Award;
  }
  if (lowerType.includes("relevé") || lowerType.includes("note")) {
    return GraduationCap;
  }
  if (lowerType.includes("recommandation") || lowerType.includes("référence")) {
    return FileCheck;
  }
  return FileText;
};

const PorteCVPreview = ({ data, viewMode }: PorteCVPreviewProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`bg-card rounded-xl shadow-lg border overflow-hidden transition-all duration-300 ${
        viewMode === "mobile" ? "max-w-[320px]" : "w-full"
      }`}
    >
      {/* Header - Hero Section amélioré */}
      <div className="relative bg-gradient-to-br from-primary to-primary/80 p-6 text-primary-foreground overflow-hidden">
        {/* Motif de fond subtil */}
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-accent/20 rounded-full blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-start gap-4">
            {/* Photo de profil */}
            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center overflow-hidden border-3 border-white/40 shadow-xl">
              {data.hero.photoUrl ? (
                <img src={data.hero.photoUrl} alt="Photo" className="w-full h-full object-cover" />
              ) : (
                <User className="w-10 h-10 text-white/60" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-bold truncate leading-tight">
                {data.hero.name || "Votre nom"}
              </h2>
              <p className="text-white/90 text-base truncate">
                {data.hero.title || "Titre professionnel"}
              </p>
              <div className="flex flex-wrap gap-2 mt-2">
                {data.hero.searchTypes.slice(0, 3).map((type, i) => (
                  <Badge key={i} className="bg-white/20 text-white text-xs border-none px-3 py-1">
                    {type}
                  </Badge>
                ))}
                {data.hero.isFreelance && (
                  <Badge className="bg-green-500/30 text-white border-none text-xs px-3 py-1">
                    Freelance
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {data.hero.tagline && (
            <p className="text-white/80 text-sm mt-4 italic border-l-3 border-accent pl-3">
              "{data.hero.tagline}"
            </p>
          )}

          {/* Bloc statistiques ou logo école */}
          {data.hero.organizationLogo ? (
            <div className="mt-4 flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20">
              <div className="w-10 h-10 rounded-lg bg-white p-1 flex items-center justify-center shadow-md">
                <img
                  src={data.hero.organizationLogo}
                  alt={data.hero.organizationName || "Logo école"}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              <div>
                <p className="text-xs text-white/80">Certifié par</p>
                <p className="text-sm font-semibold text-white">{data.hero.organizationName}</p>
              </div>
            </div>
          ) : (
            <div className="flex gap-6 mt-4">
              {data.hero.projectsCount > 0 && (
                <div>
                  <span className="text-2xl font-bold text-accent">{data.hero.projectsCount}+</span>
                  <p className="text-xs text-white/80">projets</p>
                </div>
              )}
              {data.hero.skillsCount > 0 && (
                <div>
                  <span className="text-2xl font-bold text-accent">{data.hero.skillsCount}+</span>
                  <p className="text-xs text-white/80">compétences</p>
                </div>
              )}
              {data.hero.experienceYears && (
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-accent" />
                  <span className="text-sm font-semibold">{data.hero.experienceYears}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 space-y-5 max-h-[400px] overflow-y-auto">
        {/* Video indicator */}
        {data.video.url && (
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border border-border">
            <div className="p-2 rounded-full bg-primary/10">
              <Play className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">{data.video.title || "Vidéo de présentation"}</p>
              <p className="text-xs text-muted-foreground">Cliquez pour voir</p>
            </div>
          </div>
        )}

        {/* Languages */}
        {data.languages.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold flex items-center gap-2 text-foreground uppercase tracking-wider">
              <Globe className="w-3 h-3 text-primary" />
              Langues
            </h3>
            <div className="flex flex-wrap gap-2">
              {data.languages.map((lang, i) => (
                <div key={i} className="bg-muted/50 px-3 py-1.5 rounded-full text-xs flex items-center gap-1 border border-border">
                  <Flag code={[lang.flag, lang.name]} />
                  <span className="font-medium">{lang.name}</span>
                  <span className="text-muted-foreground">({lang.level})</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Digital Skills ou Logo École */}
        {(data.digitalSkills.officeSuite.length > 0 || data.digitalSkills.managementTools.length > 0 || data.hero.organizationLogo) && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold flex items-center gap-2 text-foreground uppercase tracking-wider">
              {data.hero.organizationLogo ? (
                <Building2 className="w-3 h-3 text-primary" />
              ) : (
                <Briefcase className="w-3 h-3 text-primary" />
              )}
              {data.hero.organizationLogo ? "Établissement" : "Compétences"}
            </h3>

            {data.hero.organizationLogo ? (
              <div className="flex flex-col items-center justify-center p-4 bg-muted/30 rounded-lg border border-border">
                <div className="w-20 h-20 rounded-xl bg-white shadow-md flex items-center justify-center overflow-hidden p-2 mb-2">
                  <img
                    src={data.hero.organizationLogo}
                    alt={data.hero.organizationName || "Logo école"}
                    className="w-full h-full object-contain"
                  />
                </div>
                {data.hero.organizationName && (
                  <p className="text-sm font-medium text-center">{data.hero.organizationName}</p>
                )}
                <Badge variant="secondary" className="mt-2 text-xs">
                  Établissement partenaire
                </Badge>
              </div>
            ) : (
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
            )}
          </div>
        )}

        {/* Experiences */}
        {data.experiences.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold flex items-center gap-2 text-foreground uppercase tracking-wider">
              <Calendar className="w-3 h-3 text-primary" />
              Expériences
            </h3>
            <div className="space-y-2">
              {data.experiences.slice(0, 2).map((exp, i) => (
                <div key={i} className="bg-muted/50 rounded-lg p-3 border border-border">
                  <p className="font-medium text-sm">{exp.position || "Poste"}</p>
                  <p className="text-xs text-muted-foreground">{exp.company} • {exp.period}</p>
                  {exp.result && (
                    <Badge variant="outline" className="text-[10px] mt-2 text-green-600 border-green-200">
                      {exp.result}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Documents - Version améliorée avec cartes */}
        {data.documents.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold flex items-center gap-2 text-foreground uppercase tracking-wider">
              <FileText className="w-3 h-3 text-primary" />
              Documents
            </h3>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-muted-foreground/20 scrollbar-track-transparent">
              {data.documents.map((doc, i) => {
                const Icon = getDocumentIcon(doc.type);
                const size = doc.size || "—";
                const description = doc.description || "Document académique";

                return (
                  <div
                    key={i}
                    className="flex-shrink-0 w-[220px] group relative bg-card rounded-xl p-4 border border-border shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-1"
                  >
                    {/* En-tête avec icône et badge */}
                    <div className="flex items-start justify-between mb-3">
                      <div className={`p-2 rounded-lg bg-gradient-to-br ${doc.color}`}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gradient-to-r ${doc.color} text-white`}>
                        {doc.badge}
                      </span>
                    </div>

                    {/* Titre et type */}
                    <h4 className="text-sm font-bold text-foreground mb-1 truncate">{doc.title}</h4>
                    <p className="text-xs text-muted-foreground mb-2">{doc.type} • {size}</p>

                    {/* Description courte */}
                    <p className="text-[10px] text-muted-foreground line-clamp-2 mb-3">{description}</p>

                    {/* Bouton de téléchargement */}
                    <Button size="sm" className="w-full bg-accent hover:bg-accent/90 text-white h-8 text-xs gap-1">
                      <Download className="h-3 w-3" />
                      Télécharger
                    </Button>

                    {/* Bouton secondaire (aperçu) */}
                    <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-6 w-6 text-muted-foreground hover:text-foreground">
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Appointment CTA */}
        {data.appointment.calendlyUrl && (
          <div className="bg-gradient-to-r from-accent/10 to-primary/10 rounded-lg p-4 text-center border border-accent/20">
            <Calendar className="w-6 h-6 mx-auto text-primary mb-2" />
            <p className="text-sm font-medium">{data.appointment.title || "Prendre rendez-vous"}</p>
            <Button variant="link" className="text-accent text-xs mt-1">
              Voir disponibilités
            </Button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t px-5 py-3 bg-muted/30 space-y-2">
        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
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
            {data.footer.linkedinUrl && <Linkedin className="w-4 h-4 text-muted-foreground" />}
            {data.footer.whatsappUrl && <MessageCircle className="w-4 h-4 text-muted-foreground" />}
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