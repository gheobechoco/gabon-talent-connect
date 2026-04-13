import { useState } from "react";
import { User, MapPin, Play, Briefcase, FileText, Calendar, Mail, Phone, ChevronLeft, ChevronRight, Monitor, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MediumLivePreviewProps {
  data: {
    hero: { name: string; title: string; tagline: string; description: string; photoUrl: string; projectsCount: number; skillsCount: number };
    video: { url: string; title?: string };
    languages: Array<{ code: string; name: string; level: string }>;
    digitalSkills: { officeSuite: Array<{ name: string; percentage: number }>; managementTools: Array<{ name: string; percentage: number }> };
    experiences: Array<{ company: string; position: string; period: string; result: string; description: string }>;
    documents: Array<{ title: string; type: string; description: string; badge: string }>;
    footer: { email: string; phone: string; location: string };
    appointment: { title: string };
  };
}

const MediumLivePreview: React.FC<MediumLivePreviewProps> = ({ data }) => {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");

  const getYouTubeId = (url?: string) => {
    if (!url) return null;
    const match = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return match ? match[1] : null;
  };

  const ytId = getYouTubeId(data.video.url);

  return (
    <div className="sticky top-6">
      {/* Device toggle */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Aperçu Medium</h3>
        <div className="flex gap-1 bg-muted rounded-lg p-0.5">
          <Button variant={device === "desktop" ? "secondary" : "ghost"} size="sm" className="h-7 px-2" onClick={() => setDevice("desktop")}>
            <Monitor className="w-3.5 h-3.5" />
          </Button>
          <Button variant={device === "mobile" ? "secondary" : "ghost"} size="sm" className="h-7 px-2" onClick={() => setDevice("mobile")}>
            <Smartphone className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      <div className={`border rounded-2xl overflow-hidden bg-background shadow-xl transition-all duration-300 ${device === "mobile" ? "max-w-[320px] mx-auto" : ""}`}>
        <div className="overflow-y-auto max-h-[75vh] text-xs">
          {/* Hero */}
          <div className="p-4 md:p-6">
            <div className="flex items-start gap-4">
              <div className="relative flex-shrink-0">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-primary bg-primary/10 flex items-center justify-center">
                  {data.hero.photoUrl ? (
                    <img src={data.hero.photoUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-6 h-6 text-primary/40" />
                  )}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <span className="inline-block bg-primary/10 text-primary px-2 py-0.5 rounded-full text-[10px] font-medium mb-1">
                  {data.hero.title || "Titre professionnel"}
                </span>
                <h2 className="text-sm font-bold text-foreground leading-tight">
                  {data.hero.name || "VOTRE NOM"}
                </h2>
                <p className="text-[10px] text-primary font-medium mt-0.5">{data.hero.tagline || "Votre accroche"}</p>
                <p className="text-[9px] text-green-600 flex items-center gap-0.5 mt-0.5">
                  <MapPin className="w-2.5 h-2.5" /> Recherche active
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-3">
              <div className="bg-card rounded-lg p-2 border text-center">
                <div className="text-lg font-bold text-primary">{data.hero.projectsCount || 0}+</div>
                <div className="text-[9px] text-muted-foreground">Projets</div>
              </div>
              <div className="bg-card rounded-lg p-2 border text-center">
                <div className="text-lg font-bold text-green-500">{data.hero.skillsCount || 0}+</div>
                <div className="text-[9px] text-muted-foreground">Compétences</div>
              </div>
            </div>
          </div>

          {/* Video */}
          {(data.video.url || true) && (
            <div className="px-4 pb-3">
              <h3 className="text-[10px] font-bold text-foreground mb-1.5">Ma présentation en vidéo</h3>
              <div className="relative rounded-lg overflow-hidden aspect-video bg-gradient-to-br from-primary/10 to-muted/30">
                {ytId ? (
                  <iframe src={`https://www.youtube.com/embed/${ytId}`} className="absolute inset-0 w-full h-full" frameBorder={0} allowFullScreen />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 bg-white/80 rounded-full flex items-center justify-center shadow">
                      <Play className="w-3.5 h-3.5 text-foreground ml-0.5" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Languages */}
          {data.languages.length > 0 && (
            <div className="px-4 pb-3">
              <h3 className="text-[10px] font-bold text-foreground mb-1.5">Compétences Linguistiques</h3>
              <div className="flex gap-1.5">
                {data.languages.map((lang, i) => (
                  <div key={i} className="flex-1 rounded-lg border p-2 text-center">
                    <div className="text-sm font-bold text-foreground">{lang.code?.toUpperCase()}</div>
                    <div className="text-[9px] text-muted-foreground">{lang.name}</div>
                    <div className="text-[8px] text-primary">{lang.level}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Experiences timeline */}
          {data.experiences.length > 0 && (
            <div className="px-4 pb-3">
              <h3 className="text-[10px] font-bold text-primary mb-2 flex items-center gap-1">
                <Briefcase className="w-3 h-3" /> Expériences
              </h3>
              <div className="relative pl-3 border-l-2 border-primary/30 space-y-2">
                {data.experiences.slice(0, 3).map((exp, i) => (
                  <div key={i} className="relative">
                    <div className="absolute -left-[17px] top-1 w-2 h-2 bg-primary rounded-full" />
                    <div className="bg-card rounded-lg p-2 border">
                      <div className="font-bold text-[10px] text-foreground">{exp.company}</div>
                      <div className="text-[9px] text-primary">{exp.position}</div>
                      <div className="text-[8px] text-muted-foreground">{exp.period}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Documents */}
          {data.documents.length > 0 && (
            <div className="px-4 pb-3">
              <h3 className="text-[10px] font-bold text-foreground mb-1.5">Documents</h3>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {data.documents.map((doc, i) => (
                  <div key={i} className="flex-shrink-0 w-28 bg-card rounded-lg border p-2">
                    <div className="w-6 h-6 bg-primary/10 rounded-md flex items-center justify-center mb-1">
                      <FileText className="w-3 h-3 text-primary" />
                    </div>
                    <div className="text-[9px] font-bold text-foreground truncate">{doc.title}</div>
                    <div className="text-[8px] text-muted-foreground">{doc.type}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Contact CTA */}
          <div className="mx-4 mb-4 rounded-xl bg-gradient-to-br from-rose-400 to-red-400 p-4 text-center">
            <h3 className="text-sm font-bold text-white mb-1">{data.appointment.title || "Prêt à Me Rencontrer ?"}</h3>
            <div className="flex gap-2 justify-center mt-2">
              <button className="bg-white text-rose-500 text-[10px] font-semibold px-3 py-1.5 rounded-full flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Réserver
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-card border-t p-3">
            <div className="flex items-center justify-between text-[8px] text-muted-foreground">
              <span className="font-bold text-primary text-[9px]">PortCV</span>
              <div className="flex gap-2">
                {data.footer.email && <span className="flex items-center gap-0.5"><Mail className="w-2.5 h-2.5" />{data.footer.email}</span>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediumLivePreview;
