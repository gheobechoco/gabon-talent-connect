import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  MapPin, Mail, Phone, Briefcase, Globe, Calendar, 
  CheckCircle2, User, Play, FileText, Linkedin, 
  MessageCircle, Monitor, Smartphone, RefreshCw
} from "lucide-react";
import { useState } from "react";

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

interface LivePreviewPanelProps {
  data: PreviewData;
}

const LivePreviewPanel = ({ data }: LivePreviewPanelProps) => {
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");

  return (
    <div className="sticky top-24">
      {/* Controls */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm text-muted-foreground">Aperçu en direct</h3>
        <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
          <Button
            variant={viewMode === "desktop" ? "default" : "ghost"}
            size="sm"
            className="h-7 px-2"
            onClick={() => setViewMode("desktop")}
          >
            <Monitor className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant={viewMode === "mobile" ? "default" : "ghost"}
            size="sm"
            className="h-7 px-2"
            onClick={() => setViewMode("mobile")}
          >
            <Smartphone className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Preview container */}
      <motion.div
        layout
        className={`transition-all duration-300 ${
          viewMode === "mobile" ? "flex justify-center" : ""
        }`}
      >
        <motion.div 
          layout
          className={`bg-card rounded-2xl shadow-xl border-2 border-border overflow-hidden transition-all duration-300 ${
            viewMode === "mobile" ? "w-[280px]" : "w-full"
          }`}
        >
          {/* Mobile device frame */}
          {viewMode === "mobile" && (
            <div className="bg-secondary h-6 flex items-center justify-center">
              <div className="w-16 h-1 bg-secondary-foreground/20 rounded-full" />
            </div>
          )}

          {/* Hero Section */}
          <div className="bg-gradient-to-br from-primary via-primary to-primary/80 p-5 text-primary-foreground relative overflow-hidden">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full border-4 border-white/30" />
              <div className="absolute -left-4 -bottom-4 w-24 h-24 rounded-full border-4 border-white/20" />
            </div>

            <div className="relative flex items-start gap-4">
              <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center overflow-hidden border-2 border-white/40 shrink-0">
                {data.hero.photoUrl ? (
                  <img src={data.hero.photoUrl} alt="Photo" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-7 h-7 text-white/60" />
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-bold truncate uppercase tracking-wide">
                  {data.hero.name || "VOTRE NOM"}
                </h2>
                <p className="text-white/90 text-xs truncate">
                  {data.hero.title || "Titre professionnel"}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  {data.hero.isFreelance && (
                    <Badge className="bg-green-500/30 text-white border-green-400/50 text-[10px]">
                      Freelance
                    </Badge>
                  )}
                  {data.hero.searchTypes.slice(0, 2).map((type, i) => (
                    <Badge key={i} className="bg-white/20 text-white text-[10px] border-none">
                      {type}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {data.hero.tagline && (
              <p className="text-white/80 text-[11px] mt-3 italic line-clamp-2 pl-[72px]">
                "{data.hero.tagline}"
              </p>
            )}
          </div>

          {/* Content */}
          <div className="p-4 space-y-4 max-h-[350px] overflow-y-auto">
            {/* Video indicator */}
            {data.video.url && (
              <div className="flex items-center gap-2 p-2.5 bg-gradient-to-r from-primary/5 to-accent/5 rounded-lg border border-primary/10">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Play className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{data.video.title || "Présentation vidéo"}</p>
                  <p className="text-[10px] text-muted-foreground">Cliquez pour découvrir</p>
                </div>
              </div>
            )}

            {/* Languages */}
            {data.languages.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Globe className="w-3 h-3" />
                  Langues
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {data.languages.slice(0, 4).map((lang, i) => (
                    <span key={i} className="text-[10px] bg-muted px-2 py-1 rounded-full flex items-center gap-1">
                      <span className="text-sm">{lang.flag}</span>
                      {lang.name}
                      <span className="text-muted-foreground">• {lang.level}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Skills */}
            {(data.digitalSkills.officeSuite.length > 0 || data.digitalSkills.managementTools.length > 0) && (
              <div className="space-y-2">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Briefcase className="w-3 h-3" />
                  Compétences
                </h3>
                <div className="space-y-1.5">
                  {[...data.digitalSkills.officeSuite, ...data.digitalSkills.managementTools].slice(0, 3).map((skill, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-[10px] flex-1 truncate">{skill.name}</span>
                      <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${skill.percentage}%` }}
                          transition={{ duration: 0.5, delay: i * 0.1 }}
                          className="h-full bg-gradient-to-r from-primary to-accent rounded-full" 
                        />
                      </div>
                      <span className="text-[9px] text-muted-foreground w-6 text-right">{skill.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Experiences */}
            {data.experiences.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="w-3 h-3" />
                  Expériences
                </h3>
                <div className="space-y-1.5">
                  {data.experiences.slice(0, 2).map((exp, i) => (
                    <div key={i} className="bg-muted/50 rounded-lg p-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium text-[10px] truncate">{exp.position || "Poste"}</p>
                          <p className="text-[9px] text-muted-foreground truncate">{exp.company} • {exp.period}</p>
                        </div>
                        {exp.result && (
                          <Badge className="bg-green-100 text-green-700 border-green-200 text-[8px] shrink-0">
                            {exp.result}
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Documents */}
            {data.documents.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <FileText className="w-3 h-3" />
                  Documents
                </h3>
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {data.documents.slice(0, 3).map((doc, i) => (
                    <div
                      key={i}
                      className={`shrink-0 p-2 rounded-lg bg-gradient-to-br ${doc.color} text-white min-w-[80px]`}
                    >
                      <FileText className="w-4 h-4 mb-1" />
                      <p className="text-[9px] font-medium truncate">{doc.title}</p>
                      <Badge className="bg-white/20 text-white text-[8px] border-none mt-1">
                        {doc.badge}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Appointment CTA */}
            {data.appointment.calendlyUrl && (
              <div className="bg-gradient-to-r from-accent/10 to-primary/10 rounded-xl p-3 text-center border border-accent/20">
                <Calendar className="w-5 h-5 mx-auto text-accent mb-1" />
                <p className="text-[10px] font-semibold">{data.appointment.title || "Prendre RDV"}</p>
                <p className="text-[9px] text-muted-foreground">Cliquez pour réserver</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t px-4 py-3 bg-muted/30">
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-muted-foreground">
              {data.footer.email && (
                <span className="flex items-center gap-1">
                  <Mail className="w-2.5 h-2.5" /> {data.footer.email}
                </span>
              )}
              {data.footer.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="w-2.5 h-2.5" /> {data.footer.phone}
                </span>
              )}
              {data.footer.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-2.5 h-2.5" /> {data.footer.location}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between mt-2">
              <div className="flex gap-2">
                {data.footer.linkedinUrl && (
                  <div className="w-6 h-6 rounded-full bg-[#0077b5] flex items-center justify-center">
                    <Linkedin className="w-3 h-3 text-white" />
                  </div>
                )}
                {data.footer.whatsappUrl && (
                  <div className="w-6 h-6 rounded-full bg-[#25D366] flex items-center justify-center">
                    <MessageCircle className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3 h-3 text-green-500" />
                <span className="text-[9px] text-muted-foreground font-medium">PorteCV Premium</span>
              </div>
            </div>
          </div>

          {/* Mobile home indicator */}
          {viewMode === "mobile" && (
            <div className="bg-secondary h-5 flex items-center justify-center">
              <div className="w-24 h-1 bg-secondary-foreground/30 rounded-full" />
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 mt-4">
        <div className="bg-muted/50 rounded-lg p-2 text-center">
          <p className="text-lg font-bold text-primary">{data.languages.length}</p>
          <p className="text-[10px] text-muted-foreground">Langues</p>
        </div>
        <div className="bg-muted/50 rounded-lg p-2 text-center">
          <p className="text-lg font-bold text-primary">{data.experiences.length}</p>
          <p className="text-[10px] text-muted-foreground">Expériences</p>
        </div>
        <div className="bg-muted/50 rounded-lg p-2 text-center">
          <p className="text-lg font-bold text-primary">{data.documents.length}</p>
          <p className="text-[10px] text-muted-foreground">Documents</p>
        </div>
      </div>
    </div>
  );
};

export default LivePreviewPanel;
