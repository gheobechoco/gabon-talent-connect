import { useState, useEffect } from "react";
import {
  Briefcase, User, Clock, TrendingUp, Filter, CheckCircle, FileText, Users,
  MapPin, Play, Volume2, Calendar, Mail, Phone, Download, ChevronLeft,
  ChevronRight, ExternalLink, Award
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

interface PorteCVMediumData {
  hero: {
    name: string;
    tagline: string;
    title: string;
    description: string;
    photoUrl?: string;
    stats: { skills: number; projects: number };
    schoolName?: string;
    schoolLogoUrl?: string;
  };
  video: {
    videoUrl?: string;
    languages: Array<{ code: string; name: string; level: string }>;
  };
  skills: {
    domains: Array<{
      name: string;
      percentage: number;
      count: number;
      icon: React.ReactNode;
      competences?: Array<{ name: string; score?: number; niveau?: string; preuves?: Array<{ type: string; lieu: string }> }>;
    }>;
  };
  experiences: {
    experiences: Array<{
      company: string;
      role: string;
      period: string;
      location: string;
      achievements: Array<{ text: string }>;
    }>;
  };
  documents: {
    documents: Array<{
      title: string;
      type: string;
      description: string;
      size: string;
      badge: string;
    }>;
  };
  contact: {
    title?: string;
    subtitle?: string;
    email?: string;
    whatsappNumber?: string;
  };
  footer: {
    name: string;
    description?: string;
    email?: string;
    phone?: string;
    location?: string;
  };
}

interface Props {
  data: PorteCVMediumData;
}

const PorteCVMediumView: React.FC<Props> = ({ data }) => {
  const [selectedLang, setSelectedLang] = useState(0);
  const [docIndex, setDocIndex] = useState(0);

  // Scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("animate"); }),
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );
    document.querySelectorAll(".fade-in-up, .fade-in").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const hero = data.hero;
  const languages = data.video.languages || [];
  const selected = languages[selectedLang] || { code: "", name: "", level: "" };
  const experiences = data.experiences.experiences || [];
  const documents = data.documents.documents || [];

  // YouTube embed
  const getYouTubeId = (url?: string) => {
    if (!url) return null;
    const match = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return match ? match[1] : null;
  };
  const ytId = getYouTubeId(data.video.videoUrl);

  return (
    <div className="min-h-screen bg-background relative">
      {/* Background pattern */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute font-extrabold text-[120px] whitespace-nowrap opacity-[0.04] text-foreground" style={{ top: "10%", animation: "slide-pattern 60s linear infinite" }}>
          PortCV PortCV PortCV PortCV
        </div>
        <div className="absolute font-extrabold text-[120px] whitespace-nowrap opacity-[0.04] text-foreground" style={{ top: "50%", left: "20%", animation: "slide-pattern 60s linear infinite" }}>
          PortCV PortCV PortCV PortCV
        </div>
      </div>

      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center py-16 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-green-500/5 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 z-10">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <div className="fade-in-up space-y-6 order-2 lg:order-1">
              <span className="inline-block bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
                {hero.title}
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                {hero.name.split(" ").map((word, i) => (
                  <span key={i}>
                    {i === hero.name.split(" ").length - 1 ? (
                      <span className="text-primary">{word}</span>
                    ) : (
                      <>{word}<br /></>
                    )}
                  </span>
                ))}
              </h1>
              <p className="text-xl text-primary font-semibold">{hero.tagline}</p>
              <p className="text-sm text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Recherche Job étudiant &bull; Stages &bull; Alternances
              </p>
              <p className="text-base text-muted-foreground max-w-xl">{hero.description}</p>
              <div className="grid grid-cols-2 gap-6 pt-6">
                <div className="bg-card rounded-xl p-6 border border-border text-center shadow-sm hover:-translate-y-1 transition-transform">
                  <div className="text-3xl font-bold text-primary mb-1">{hero.stats.projects}+</div>
                  <div className="text-sm text-muted-foreground">Projets</div>
                </div>
                <div className="bg-card rounded-xl p-6 border border-border text-center shadow-sm hover:-translate-y-1 transition-transform">
                  <div className="text-3xl font-bold text-green-500 mb-1">{hero.stats.skills}+</div>
                  <div className="text-sm text-muted-foreground">Compétences</div>
                </div>
              </div>
            </div>
            <div className="relative order-1 lg:order-2 flex justify-center fade-in">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-green-500/20 rounded-full transform rotate-6 scale-105" />
                <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-full overflow-hidden border-4 border-primary shadow-2xl bg-card">
                  {hero.photoUrl ? (
                    <img src={hero.photoUrl} alt={hero.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-primary/10">
                      <User className="w-20 h-20 text-primary/40" />
                    </div>
                  )}
                </div>
                {hero.schoolName && (
                  <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-card rounded-xl px-4 py-2 shadow-lg border border-border flex items-center gap-2">
                    {hero.schoolLogoUrl && <img src={hero.schoolLogoUrl} alt="" className="w-8 h-8 object-contain rounded" />}
                    <span className="text-sm font-semibold text-primary">{hero.schoolName}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Video & Languages Side by Side */}
      <section className="py-16 md:py-24 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="fade-in-up grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto items-start">
            {/* Video */}
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">Ma présentation en vidéo</h2>
              <p className="text-muted-foreground mb-6">Découvrez mon parcours et mes ambitions</p>
              <div className="relative rounded-2xl overflow-hidden aspect-video bg-gradient-to-br from-primary/10 to-muted/30">
                {ytId ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${ytId}`}
                    className="absolute inset-0 w-full h-full"
                    frameBorder={0}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center cursor-pointer group">
                    <div className="w-16 h-16 bg-white/80 backdrop-blur rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <Play className="w-7 h-7 text-foreground ml-1" />
                    </div>
                    <p className="absolute bottom-6 left-0 right-0 text-center text-sm text-muted-foreground">
                      Cliquez pour regarder la vidéo
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Languages */}
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">Mes Compétences Linguistiques</h2>
              <p className="text-muted-foreground mb-6">Écoutez ma maîtrise des langues étrangères</p>
              <div className="flex gap-3 mb-6">
                {languages.map((lang, i) => (
                  <button
                    key={lang.code}
                    onClick={() => setSelectedLang(i)}
                    className={`flex-1 rounded-xl border-2 py-4 px-3 text-center transition-all duration-300 ${
                      selectedLang === i ? "border-destructive bg-destructive/5" : "border-border bg-card hover:border-muted-foreground/30"
                    }`}
                  >
                    <div className="text-2xl font-bold text-foreground">{lang.code}</div>
                    <div className="text-sm font-medium text-foreground">{lang.name}</div>
                    <div className="text-xs text-muted-foreground">{lang.level}</div>
                  </button>
                ))}
              </div>
              <div className="bg-card rounded-2xl border border-border p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-bold text-foreground">{selected.code}</span>
                  <div>
                    <div className="font-semibold text-foreground">{selected.name}</div>
                    <div className="text-sm text-muted-foreground">{selected.level}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button className="w-10 h-10 rounded-full bg-destructive flex items-center justify-center flex-shrink-0">
                    <Play className="w-4 h-4 text-destructive-foreground ml-0.5" />
                  </button>
                  <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-destructive rounded-full" style={{ width: "35%" }} />
                  </div>
                  <span className="text-xs text-muted-foreground">1:23 / 3:45</span>
                </div>
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-muted-foreground" />
                  <div className="w-20 h-1 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-destructive rounded-full" style={{ width: "60%" }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Experiences Timeline */}
      {experiences.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="fade-in-up">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Briefcase className="w-10 h-10 text-primary" />
                <h2 className="text-3xl md:text-4xl font-bold text-primary text-center">Expériences Professionnelles</h2>
              </div>
              <p className="text-lg text-muted-foreground mb-12 text-center max-w-2xl mx-auto">
                Compétences démontrées dans des contextes réels
              </p>
              <div className="max-w-3xl mx-auto relative">
                <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-primary/30 transform -translate-x-1/2 hidden md:block" />
                {experiences.map((exp, index) => (
                  <div key={index} className={`relative flex items-start mb-12 ${index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"} flex-col md:flex-row`}>
                    <div className={`w-full md:w-[calc(50%-24px)] ${index % 2 === 0 ? "md:pr-0" : "md:pl-0"}`}>
                      <div className="bg-card rounded-xl p-6 border border-border shadow-sm hover:scale-[1.02] transition-transform">
                        <h3 className="text-lg font-bold text-foreground mb-1">{exp.company}</h3>
                        <p className="text-primary font-semibold text-sm mb-3">{exp.role}</p>
                        <div className="flex flex-wrap gap-3 mb-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1"><Calendar className="w-3 h-3" />{exp.period}</div>
                          {exp.location && <div className="flex items-center gap-1"><MapPin className="w-3 h-3" />{exp.location}</div>}
                        </div>
                        {exp.achievements.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="text-sm font-semibold text-foreground flex items-center gap-1">
                              <TrendingUp className="w-4 h-4 text-primary" /> Réalisations
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {exp.achievements.map((a, i) => (
                                <span key={i} className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                                  {a.text}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="absolute left-1/2 top-4 w-3 h-3 bg-primary rounded-full transform -translate-x-1/2 z-10 shadow-md hidden md:block" />
                    <div className="hidden md:block w-[calc(50%-24px)]" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Documents Carousel */}
      {documents.length > 0 && (
        <section className="py-16 md:py-24 bg-background">
          <div className="container mx-auto px-4">
            <div className="fade-in-up">
              <h2 className="text-3xl md:text-4xl font-bold text-center text-foreground mb-2">Mes documents académiques</h2>
              <p className="text-center text-muted-foreground mb-12">Diplômes, attestations et certifications disponibles</p>
              <div className="max-w-5xl mx-auto relative">
                <button onClick={() => setDocIndex(Math.max(0, docIndex - 1))} disabled={docIndex === 0}
                  className="absolute -left-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 bg-card rounded-full shadow-md border border-border flex items-center justify-center hover:bg-secondary disabled:opacity-30">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button onClick={() => setDocIndex(Math.min(Math.max(0, documents.length - 3), docIndex + 1))} disabled={docIndex >= documents.length - 3}
                  className="absolute -right-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 bg-card rounded-full shadow-md border border-border flex items-center justify-center hover:bg-secondary disabled:opacity-30">
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="overflow-hidden">
                  <div className="flex gap-6 transition-transform duration-500" style={{ transform: `translateX(-${docIndex * 35}%)` }}>
                    {documents.map((doc, i) => (
                      <div key={i} className="bg-card rounded-2xl border border-border p-6 flex-shrink-0 flex flex-col shadow-sm hover:shadow-lg transition-shadow w-[calc(33.333%-16px)] min-w-[250px]">
                        <div className="flex items-start justify-between mb-5">
                          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center">
                            <FileText className="w-7 h-7 text-primary" />
                          </div>
                          <span className="bg-green-500 text-white text-xs font-semibold px-3 py-1 rounded-full">{doc.badge}</span>
                        </div>
                        <h3 className="text-lg font-bold text-foreground mb-1">{doc.title}</h3>
                        <p className="text-sm text-muted-foreground mb-1">{doc.type}</p>
                        <p className="text-sm text-muted-foreground mb-5">{doc.description}</p>
                        <div className="mb-5">
                          <span className="text-xs px-3 py-1.5 border border-border rounded-full text-muted-foreground">{doc.size || "PDF"}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-auto">
                          <button className="flex-1 flex items-center justify-center gap-2 bg-destructive text-destructive-foreground font-semibold py-3 rounded-xl hover:bg-destructive/90 text-sm">
                            <Download className="w-4 h-4" /> Télécharger
                          </button>
                          <button className="w-11 h-11 border border-border rounded-xl flex items-center justify-center hover:bg-secondary">
                            <ExternalLink className="w-4 h-4 text-muted-foreground" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Contact CTA */}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-rose-400/90 via-red-400/80 to-slate-500/70" />
        <div className="absolute inset-0 bg-background/5 backdrop-blur-[2px]" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="fade-in-up text-center">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/20 rounded-full px-5 py-2.5 mb-8">
              <Calendar className="w-4 h-4 text-white" />
              <span className="text-sm font-medium text-white">Disponible pour entretiens</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
              {data.contact.title || "Prêt à Me Rencontrer ?"}
            </h2>
            <p className="text-lg text-white/80 mb-12 max-w-xl mx-auto">
              {data.contact.subtitle || "Planifiez un entretien directement depuis mon portfolio"}
            </p>
            <div className="max-w-2xl mx-auto">
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-10 shadow-2xl">
                <div className="flex flex-col sm:flex-row gap-5 justify-center">
                  <a href={`mailto:${data.contact.email || data.footer.email}`}
                    className="flex items-center justify-center gap-3 bg-white text-rose-500 px-8 py-4 rounded-full font-semibold hover:bg-white/90 transition-all shadow-lg">
                    <Calendar className="w-5 h-5" /> Réserver un Appel
                  </a>
                  {data.contact.whatsappNumber && (
                    <a href={`https://wa.me/${data.contact.whatsappNumber}`} target="_blank" rel="noopener noreferrer"
                      className="flex items-center justify-center gap-3 bg-white/90 text-emerald-600 px-8 py-4 rounded-full font-semibold hover:bg-white transition-all shadow-lg">
                      <WhatsAppIcon className="w-5 h-5" /> Message WhatsApp
                    </a>
                  )}
                </div>
              </div>
            </div>
            {data.footer.email && (
              <div className="mt-10 flex items-center justify-center gap-2 text-white/70">
                <Mail className="w-4 h-4" />
                <span className="text-sm">Notifications envoyées à <strong className="text-white">{data.footer.email}</strong></span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-16 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-primary/5 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                  <span className="text-primary-foreground font-bold">PC</span>
                </div>
                <span className="text-lg font-bold text-primary">PortCV Étudiant</span>
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">{data.footer.name}</h3>
              <p className="text-sm text-muted-foreground">{data.footer.description}</p>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Contact</h4>
              <ul className="space-y-3">
                {data.footer.email && (
                  <li><a href={`mailto:${data.footer.email}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><Mail className="w-4 h-4" />{data.footer.email}</a></li>
                )}
                {data.footer.phone && (
                  <li><a href={`tel:${data.footer.phone}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><Phone className="w-4 h-4" />{data.footer.phone}</a></li>
                )}
                {data.footer.location && (
                  <li><span className="flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="w-4 h-4" />{data.footer.location}</span></li>
                )}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-foreground mb-4">Navigation</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#hero" className="hover:text-primary">Présentation</a></li>
                <li><a href="#skills" className="hover:text-primary">Compétences</a></li>
                <li><a href="#documents" className="hover:text-primary">Documents</a></li>
                <li><a href="#contact" className="hover:text-primary">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-border text-center">
            <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} {data.footer.name}. Tous droits réservés.</p>
            <p className="text-xs text-muted-foreground mt-2">Propulsé par Gabon Talent Connect</p>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes slide-pattern {
          from { transform: translateX(0) translateY(0); }
          to { transform: translateX(-50%) translateY(-50%); }
        }
        .fade-in-up { opacity: 0; transform: translateY(30px); transition: all 0.6s ease-out; }
        .fade-in-up.animate { opacity: 1; transform: translateY(0); }
        .fade-in { opacity: 0; transition: opacity 0.6s ease-out; }
        .fade-in.animate { opacity: 1; }
      `}</style>
    </div>
  );
};

export default PorteCVMediumView;
