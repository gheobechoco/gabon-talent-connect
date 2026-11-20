  import { useState } from "react";
  import { useMySchool } from "@/hooks/useMySchool";
  import {
    User, MapPin, Play, Briefcase, FileText, Calendar, Mail, Phone,
    Monitor, Smartphone, Volume2, ChevronLeft, ChevronRight, Download,
    ExternalLink, Award, FileCheck, TrendingUp, Filter, CheckCircle,
    Users, Share2, ShoppingCart, Truck, MessageSquare, Scale, Clock,
  } from "lucide-react";
  import { Button } from "@/components/ui/button";
  import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
  import { Progress } from "@/components/ui/progress";

  type TabType = "competences" | "preuves" | "temoignages";

  interface MediumLivePreviewProps {
    data: {
      hero: { name: string; title: string; tagline: string; description: string; photoUrl: string; projectsCount: number; skillsCount: number };
      video: { url: string; title?: string; subtitle?: string };
      languages: Array<{ code: string; name: string; level: string; flag?: string; audioTranscript?: string }>;
      digitalSkills: { officeSuite: Array<{ name: string; description?: string; percentage: number }>; managementTools: Array<{ name: string; description?: string; percentage: number }> };
      experiences: Array<{ company: string; position: string; period: string; result: string; description?: string; skills?: Array<{ name: string; percentage: number }>; imageUrl?: string }>;
      documents: Array<{ title: string; type: string; description: string; badge: string; size?: string; color?: string }>;
      footer: { email: string; phone: string; location: string };
      appointment: { title: string; subtitle?: string };
    };
  }

  const WhatsAppIcon = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );

  const MediumLivePreview: React.FC<MediumLivePreviewProps> = ({ data }) => {
    const mySchool = useMySchool();
    const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
    const [selectedDomain, setSelectedDomain] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<TabType>("competences");
    const [selectedLang, setSelectedLang] = useState(0);
    const [docIndex, setDocIndex] = useState(0);

    const getYouTubeId = (url?: string) => {
      if (!url) return null;
      const match = url.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
      return match ? match[1] : null;
    };

    const ytId = getYouTubeId(data.video.url);

    // Build domains from skills
    const allSkills = [...(data.digitalSkills.officeSuite || []), ...(data.digitalSkills.managementTools || [])];
    const domains = allSkills.length > 0
      ? [{ nom: "Compétences Numériques", pourcentage: Math.round(allSkills.reduce((a, s) => a + s.percentage, 0) / allSkills.length), nbCompetences: allSkills.length, competences: allSkills.map(s => ({ nom: s.name, description: s.description || "", score: s.percentage, niveau: s.percentage >= 90 ? "Avancé" : s.percentage >= 75 ? "Autonome" : s.percentage >= 60 ? "Opérationnel" : "Débutant", preuves: [{ type: "Formation", lieu: "Formation académique" }] })), temoignages: [{ nom: "Jena Karlis", role: "Propriétaire" }, { nom: "Matt Brandon", role: "Indépendant" }] }]
      : [];

    const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
      { id: "competences", label: "Compétences", icon: <CheckCircle className="w-3 h-3" /> },
      { id: "preuves", label: "Preuves", icon: <FileText className="w-3 h-3" /> },
      { id: "temoignages", label: "Témoignages", icon: <Users className="w-3 h-3" /> },
    ];

    const niveaux = [
      { label: "Avancé", value: "90%+", color: "bg-primary" },
      { label: "Autonome", value: "75-89%", color: "bg-primary/70" },
      { label: "Opérationnel", value: "60-74%", color: "bg-primary/40" },
      { label: "Certifié", value: "100%", color: "bg-emerald-500" },
    ];

    const selectedLanguage = data.languages[selectedLang] || data.languages[0];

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
          <div className="overflow-y-auto max-h-[80vh] text-xs">

            {/* =================== HEADER =================== */}
            <div className="bg-background/95 backdrop-blur-md border-b border-border px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-[8px]">PC</span>
                </div>
                <span className="text-[9px] font-bold text-primary">PortCV Étudiant</span>
              </div>
            </div>

            {/* =================== HERO =================== */}
            <div className="relative p-5 overflow-hidden">
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/5 rounded-full blur-2xl" />
              <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-emerald-500/5 rounded-full blur-2xl" />

              <div className="relative grid grid-cols-2 gap-4 items-center">
                {/* Text */}
                <div className="space-y-2 order-2 lg:order-1">
                  <span className="inline-block bg-primary/10 text-primary px-2 py-0.5 rounded-full text-[8px] font-medium">
                    {data.hero.title || "Titre professionnel"}
                  </span>
                  <h2 className="text-sm font-bold text-foreground leading-tight">
                    {data.hero.name || "VOTRE NOM"}
                  </h2>
                  <p className="text-[9px] text-primary font-semibold">{data.hero.tagline || "Votre accroche"}</p>
                  <p className="text-[8px] text-emerald-600 font-medium flex items-center gap-0.5">
                    <MapPin className="w-2 h-2" /> Recherche active
                  </p>
                  <p className="text-[7px] text-muted-foreground leading-relaxed line-clamp-2">
                    {data.hero.description || "Description de votre profil..."}
                  </p>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="bg-card rounded-lg p-1.5 border text-center">
                      <div className="text-sm font-bold text-primary">{data.hero.projectsCount || 0}+</div>
                      <div className="text-[7px] text-muted-foreground">Projets</div>
                    </div>
                    <div className="bg-card rounded-lg p-1.5 border text-center">
                      <div className="text-sm font-bold text-emerald-500">{data.hero.skillsCount || 0}+</div>
                      <div className="text-[7px] text-muted-foreground">Compétences</div>
                    </div>
                  </div>
                </div>

                {/* Photo */}
                <div className="relative flex justify-center order-1 lg:order-2">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-emerald-500/20 rounded-full transform rotate-6 scale-105" />
                    <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-primary shadow-lg bg-card">
                      {data.hero.photoUrl ? (
                        <img src={data.hero.photoUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary/10">
                          <User className="w-8 h-8 text-primary/40" />
                        </div>
                      )}
                    </div>
                    {/* School badge */}
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-card rounded-md px-1.5 py-0.5 shadow border border-border flex items-center gap-1">
                      {mySchool.logo ? <img src={mySchool.logo} alt={mySchool.name} className="w-3 h-3 object-contain rounded" /> : <div className="w-3 h-3 bg-primary/20 rounded" />}
                      <span className="text-[6px] font-semibold text-primary whitespace-nowrap">{mySchool.name || "Mon école"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* =================== VIDEO & LANGUAGES =================== */}
            <div className="bg-muted/30 p-4">
              <div className="grid grid-cols-2 gap-3">
                {/* Video */}
                <div>
                  <h3 className="text-[9px] font-bold text-foreground mb-1">{data.video.title || "Ma présentation en vidéo"}</h3>
                  <p className="text-[7px] text-muted-foreground mb-1.5">{data.video.subtitle || "Découvrez mon parcours"}</p>
                  <div className="relative rounded-lg overflow-hidden aspect-video bg-gradient-to-br from-rose-200/60 via-rose-100/40 to-muted/30">
                    {ytId ? (
                      <iframe src={`https://www.youtube.com/embed/${ytId}`} className="absolute inset-0 w-full h-full" frameBorder={0} allowFullScreen />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="absolute top-1.5 right-1.5 flex gap-0.5">
                          <span className="w-1 h-1 rounded-full bg-destructive/40" />
                          <span className="w-1 h-1 rounded-full bg-destructive/30" />
                          <span className="w-1 h-1 rounded-full bg-destructive/20" />
                        </div>
                        <div className="w-8 h-8 bg-white/80 backdrop-blur rounded-full flex items-center justify-center shadow">
                          <Play className="w-3.5 h-3.5 text-foreground ml-0.5" />
                        </div>
                        <p className="absolute bottom-2 text-center text-[6px] text-muted-foreground w-full">Cliquez pour regarder</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Languages */}
                <div>
                  <h3 className="text-[9px] font-bold text-foreground mb-1">Compétences Linguistiques</h3>
                  <p className="text-[7px] text-muted-foreground mb-1.5">Maîtrise des langues</p>
                  {data.languages.length > 0 ? (
                    <>
                      <div className="flex gap-1 mb-1.5">
                        {data.languages.map((lang, i) => (
                          <button
                            key={i}
                            onClick={() => setSelectedLang(i)}
                            className={`flex-1 rounded-lg border py-1 px-1 text-center transition-all ${selectedLang === i ? "border-destructive bg-destructive/5" : "border-border bg-card"}`}
                          >
                            <div className="text-[9px] font-bold text-foreground">{lang.code?.toUpperCase()}</div>
                            <div className="text-[6px] text-muted-foreground">{lang.name}</div>
                          </button>
                        ))}
                      </div>
                      {selectedLanguage && (
                        <div className="bg-card rounded-lg border p-2 space-y-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-foreground">{selectedLanguage.code?.toUpperCase()}</span>
                            <div>
                              <div className="text-[8px] font-semibold text-foreground">{selectedLanguage.name}</div>
                              <div className="text-[6px] text-muted-foreground">{selectedLanguage.level}</div>
                            </div>
                          </div>
                          {/* Audio player mock */}
                          <div className="flex items-center gap-1.5">
                            <div className="w-5 h-5 rounded-full bg-destructive flex items-center justify-center flex-shrink-0">
                              <Play className="w-2 h-2 text-destructive-foreground ml-px" />
                            </div>
                            <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
                              <div className="h-full bg-destructive rounded-full" style={{ width: "35%" }} />
                            </div>
                            <span className="text-[6px] text-muted-foreground">1:23</span>
                          </div>
                          {selectedLanguage.audioTranscript && (
                            <div className="bg-muted/50 rounded p-1.5">
                              <div className="flex items-center gap-1 mb-0.5">
                                <FileText className="w-2 h-2 text-muted-foreground" />
                                <span className="text-[6px] font-semibold text-foreground">Transcription</span>
                              </div>
                              <p className="text-[6px] text-muted-foreground line-clamp-2">{selectedLanguage.audioTranscript}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="bg-card rounded-lg border p-3 text-center">
                      <p className="text-[7px] text-muted-foreground">Aucune langue ajoutée</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* =================== COMPETENCIES =================== */}
            <div className="p-4">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Briefcase className="w-4 h-4 text-primary" />
                <h3 className="text-[10px] font-bold text-primary">Mes Domaines de Compétences</h3>
              </div>
              <p className="text-[7px] text-muted-foreground text-center mb-3">Compétences validées par des preuves concrètes</p>

              {domains.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {domains.map((domain, i) => (
                    <button
                      key={i}
                      onClick={() => { setSelectedDomain(domain); setActiveTab("competences"); }}
                      className="bg-card rounded-xl border p-2.5 text-center hover:shadow-md transition-all relative group"
                    >
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                        <FileText className="w-2 h-2 text-primary-foreground" />
                      </div>
                      <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/70 rounded-xl flex items-center justify-center mx-auto mb-1.5">
                        <Monitor className="w-4 h-4 text-white" />
                      </div>
                      <h4 className="text-[8px] font-bold text-foreground mb-0.5">{domain.nom}</h4>
                      <p className="text-[7px] text-muted-foreground">
                        <span className="text-primary font-bold">{domain.pourcentage}%</span> {domain.nbCompetences} comp.
                      </p>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="bg-card rounded-xl border p-4 text-center">
                  <Briefcase className="w-6 h-6 text-muted-foreground/30 mx-auto mb-1" />
                  <p className="text-[8px] text-muted-foreground">Ajoutez vos compétences</p>
                </div>
              )}

              {/* Level indicators */}
              {domains.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2 justify-center">
                  {niveaux.map((n, i) => (
                    <div key={i} className="flex items-center gap-1">
                      <div className={`w-1.5 h-1.5 rounded-full ${n.color}`} />
                      <span className="text-[6px] text-muted-foreground">{n.label}: {n.value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* =================== EXPERIENCES =================== */}
            <div className="p-4">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Briefcase className="w-4 h-4 text-primary" />
                <h3 className="text-[10px] font-bold text-primary">Expériences Professionnelles</h3>
              </div>
              <p className="text-[7px] text-muted-foreground text-center mb-3">Compétences dans des contextes réels</p>

              {data.experiences.length > 0 ? (
                <div className="relative max-w-sm mx-auto">
                  <div className="absolute left-1/2 top-0 bottom-0 w-px bg-primary/30 -translate-x-1/2" />
                  {data.experiences.slice(0, 4).map((exp, i) => (
                    <div key={i} className={`relative flex items-start mb-4 ${i % 2 === 0 ? "flex-row" : "flex-row-reverse"}`}>
                      <div className={`w-[calc(50%-10px)]`}>
                        <div className="bg-card rounded-xl border p-2.5 hover:shadow-md transition-all">
                          <h4 className="text-[9px] font-bold text-foreground">{exp.company}</h4>
                          <p className="text-[8px] text-primary font-semibold">{exp.position}</p>
                          <div className="flex items-center gap-1 text-[6px] text-muted-foreground mt-0.5">
                            <Calendar className="w-2 h-2" /> {exp.period}
                          </div>
                          {exp.result && (
                            <div className="mt-1.5">
                              <div className="flex items-center gap-0.5 text-[7px] text-foreground font-semibold mb-0.5">
                                <TrendingUp className="w-2.5 h-2.5 text-primary" /> Résultats
                              </div>
                              <div className="flex flex-wrap gap-0.5">
                                {exp.result.split(",").slice(0, 3).map((r, j) => (
                                  <span key={j} className="text-[6px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">{r.trim()}</span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="absolute left-1/2 top-2 w-2 h-2 bg-primary rounded-full -translate-x-1/2 z-10 shadow" />
                      <div className="w-[calc(50%-10px)]" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-card rounded-xl border p-4 text-center">
                  <Briefcase className="w-6 h-6 text-muted-foreground/30 mx-auto mb-1" />
                  <p className="text-[8px] text-muted-foreground">Aucune expérience ajoutée</p>
                </div>
              )}
            </div>

            {/* =================== DOCUMENTS =================== */}
            <div className="p-4">
              <h3 className="text-[10px] font-bold text-foreground text-center mb-1">Mes documents académiques</h3>
              <p className="text-[7px] text-muted-foreground text-center mb-3">Diplômes, attestations et certifications</p>

              {data.documents.length > 0 ? (
                <div className="relative">
                  {data.documents.length > 2 && (
                    <div className="flex justify-between absolute -left-2 -right-2 top-1/2 -translate-y-1/2 z-10 pointer-events-none">
                      <button onClick={() => setDocIndex(Math.max(0, docIndex - 1))} className="pointer-events-auto w-5 h-5 bg-card rounded-full shadow border flex items-center justify-center disabled:opacity-30" disabled={docIndex === 0}>
                        <ChevronLeft className="w-3 h-3" />
                      </button>
                      <button onClick={() => setDocIndex(Math.min(data.documents.length - 2, docIndex + 1))} className="pointer-events-auto w-5 h-5 bg-card rounded-full shadow border flex items-center justify-center disabled:opacity-30" disabled={docIndex >= data.documents.length - 2}>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  <div className="flex gap-2 overflow-hidden">
                    {data.documents.slice(docIndex, docIndex + 3).map((doc, i) => (
                      <div key={i} className="flex-1 min-w-0 bg-card rounded-xl border p-2.5">
                        <div className="flex items-start justify-between mb-2">
                          <div className="w-7 h-7 bg-primary/10 rounded-lg flex items-center justify-center">
                            <FileText className="w-3.5 h-3.5 text-primary" />
                          </div>
                          <span className="text-[6px] bg-emerald-500 text-white px-1.5 py-0.5 rounded-full font-medium">{doc.badge}</span>
                        </div>
                        <h4 className="text-[8px] font-bold text-foreground mb-0.5 truncate">{doc.title}</h4>
                        <p className="text-[6px] text-muted-foreground">{doc.type}</p>
                        <p className="text-[6px] text-muted-foreground line-clamp-1">{doc.description}</p>
                        {doc.size && <span className="text-[6px] mt-1 inline-block px-1.5 py-0.5 border rounded-full text-muted-foreground">{doc.size}</span>}
                        <div className="flex items-center gap-1 mt-1.5">
                          <button className="flex-1 flex items-center justify-center gap-0.5 bg-destructive text-destructive-foreground text-[6px] font-semibold py-1 rounded-lg">
                            <Download className="w-2 h-2" /> Télécharger
                          </button>
                          <button className="w-5 h-5 border rounded-lg flex items-center justify-center">
                            <ExternalLink className="w-2 h-2 text-muted-foreground" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  {data.documents.length > 2 && (
                    <div className="flex justify-center gap-1 mt-2">
                      {Array.from({ length: Math.max(1, data.documents.length - 1) }).map((_, i) => (
                        <button key={i} onClick={() => setDocIndex(i)} className={`w-1.5 h-1.5 rounded-full ${i === docIndex ? "bg-primary" : "bg-border"}`} />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-card rounded-xl border p-4 text-center">
                  <FileText className="w-6 h-6 text-muted-foreground/30 mx-auto mb-1" />
                  <p className="text-[8px] text-muted-foreground">Aucun document ajouté</p>
                </div>
              )}
            </div>

            {/* =================== CONTACT CTA =================== */}
            <div className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-rose-400/90 via-red-400/80 to-slate-500/70" />
              <div className="absolute inset-0 bg-background/5 backdrop-blur-[2px]" />
              <div className="relative z-10 p-6 text-center">
                <div className="inline-flex items-center gap-1 bg-white/15 backdrop-blur-md border border-white/20 rounded-full px-3 py-1 mb-3">
                  <Calendar className="w-2.5 h-2.5 text-white" />
                  <span className="text-[7px] font-medium text-white">Disponible pour entretiens</span>
                </div>
                <h3 className="text-sm font-bold text-white mb-1">{data.appointment.title || "Prêt à Me Rencontrer ?"}</h3>
                <p className="text-[8px] text-white/80 mb-4">Planifiez un entretien directement</p>

                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-4">
                  <div className="flex gap-2 justify-center">
                    <button className="flex items-center gap-1 bg-white text-rose-500 text-[8px] font-semibold px-3 py-1.5 rounded-full">
                      <Calendar className="w-2.5 h-2.5" /> Réserver un Appel
                    </button>
                    <button className="flex items-center gap-1 bg-white/90 text-emerald-600 text-[8px] font-semibold px-3 py-1.5 rounded-full">
                      <WhatsAppIcon className="w-2.5 h-2.5" /> WhatsApp
                    </button>
                  </div>
                </div>

                {data.footer.email && (
                  <div className="mt-3 flex items-center justify-center gap-1 text-white/70">
                    <Mail className="w-2 h-2" />
                    <span className="text-[6px]">Notifications à <strong className="text-white">{data.footer.email}</strong></span>
                  </div>
                )}
              </div>
            </div>

            {/* =================== FOOTER =================== */}
            <div className="bg-card border-t p-4 relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-20 h-20 bg-primary/5 rounded-full blur-xl" />
              <div className="absolute -bottom-10 -left-10 w-20 h-20 bg-emerald-500/5 rounded-full blur-xl" />
              <div className="relative z-10">
                <div className="grid grid-cols-4 gap-2 mb-3">
                  <div>
                    <div className="flex items-center gap-1 mb-1.5">
                      <div className="w-4 h-4 bg-primary rounded flex items-center justify-center">
                        <span className="text-primary-foreground font-bold text-[5px]">PC</span>
                      </div>
                      <span className="text-[7px] font-bold text-primary">PortCV</span>
                    </div>
                    <p className="text-[7px] font-bold text-foreground">{data.hero.name || "Nom"}</p>
                    <p className="text-[5px] text-muted-foreground line-clamp-2">{data.hero.description || "Description"}</p>
                  </div>
                  <div>
                    <h4 className="text-[7px] font-semibold text-foreground mb-1">Navigation</h4>
                    <ul className="space-y-0.5">
                      {["Présentation", "Compétences", "Documents"].map(item => (
                        <li key={item}><span className="text-[6px] text-muted-foreground">{item}</span></li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-[7px] font-semibold text-foreground mb-1">Liens</h4>
                    <ul className="space-y-0.5">
                      {["Vidéo", "Langues", "Rendez-vous"].map(item => (
                        <li key={item}><span className="text-[6px] text-muted-foreground">{item}</span></li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-[7px] font-semibold text-foreground mb-1">Contact</h4>
                    <ul className="space-y-0.5">
                      {data.footer.email && (
                        <li className="flex items-center gap-0.5">
                          <Mail className="w-2 h-2 text-muted-foreground" />
                          <span className="text-[5px] text-muted-foreground truncate">{data.footer.email}</span>
                        </li>
                      )}
                      {data.footer.phone && (
                        <li className="flex items-center gap-0.5">
                          <Phone className="w-2 h-2 text-muted-foreground" />
                          <span className="text-[5px] text-muted-foreground">{data.footer.phone}</span>
                        </li>
                      )}
                      {data.footer.location && (
                        <li className="flex items-center gap-0.5">
                          <MapPin className="w-2 h-2 text-muted-foreground" />
                          <span className="text-[5px] text-muted-foreground">{data.footer.location}</span>
                        </li>
                      )}
                    </ul>
                  </div>
                </div>
                <div className="pt-2 border-t text-center">
                  <p className="text-[6px] text-muted-foreground">© {new Date().getFullYear()} {data.hero.name || "Nom"}. Tous droits réservés.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Domain detail popup */}
        <Dialog open={!!selectedDomain} onOpenChange={(open) => !open && setSelectedDomain(null)}>
          <DialogContent className="max-w-[400px] max-h-[70vh] overflow-y-auto rounded-2xl p-0">
            {selectedDomain && (
              <>
                <div className="bg-primary/90 text-primary-foreground p-4 rounded-t-2xl">
                  <DialogHeader>
                    <DialogTitle className="text-sm font-bold text-primary-foreground flex items-center gap-2">
                      <div className="w-6 h-6 bg-gradient-to-br from-primary to-primary/70 rounded-lg flex items-center justify-center">
                        <Monitor className="w-3 h-3 text-white" />
                      </div>
                      {selectedDomain.nom}
                    </DialogTitle>
                  </DialogHeader>
                  <p className="text-[10px] text-primary-foreground/80 mt-1">
                    {selectedDomain.nbCompetences} compétences • Score : {selectedDomain.pourcentage}%
                  </p>
                </div>

                <div className="px-4 pt-3">
                  <div className="flex gap-4 border-b border-border">
                    {tabs.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-1 pb-2 text-xs font-medium transition-colors ${activeTab === tab.id ? "text-primary border-b-2 border-primary" : "text-muted-foreground"}`}
                      >
                        {tab.icon} {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 pt-3">
                  {activeTab === "competences" && (
                    <div className="grid grid-cols-2 gap-2">
                      {selectedDomain.competences.map((comp: any, i: number) => (
                        <div key={i} className="border rounded-xl p-2.5">
                          <div className="flex items-start justify-between mb-1">
                            <h4 className="font-semibold text-foreground text-[10px]">{comp.nom}</h4>
                            {comp.niveau && <span className="text-[7px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">{comp.niveau}</span>}
                          </div>
                          {comp.description && <p className="text-[8px] text-muted-foreground mb-1.5">{comp.description}</p>}
                          {comp.score !== undefined && (
                            <div className="mb-1.5">
                              <div className="flex justify-between text-[8px] mb-0.5">
                                <span className="text-muted-foreground">Score</span>
                                <span className="font-bold text-primary">{comp.score}%</span>
                              </div>
                              <Progress value={comp.score} className="h-1" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {activeTab === "preuves" && (
                    <div className="space-y-2">
                      {selectedDomain.competences.filter((c: any) => c.preuves?.length).map((comp: any, i: number) => (
                        <div key={i} className="border rounded-xl p-2.5">
                          <h4 className="font-semibold text-foreground text-[10px] mb-1">{comp.nom}</h4>
                          {comp.preuves?.map((p: any, j: number) => (
                            <div key={j} className="flex items-center gap-1 text-[8px] text-muted-foreground">
                              <FileText className="w-2 h-2 text-primary" />
                              <span>{p.type} — {p.lieu}</span>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                  {activeTab === "temoignages" && (
                    <div className="grid grid-cols-2 gap-2">
                      {selectedDomain.temoignages.map((t: any, i: number) => (
                        <div key={i} className="text-center p-2">
                          <div className="w-8 h-8 rounded-full bg-muted mx-auto mb-1 flex items-center justify-center">
                            <Users className="w-4 h-4 text-muted-foreground" />
                          </div>
                          <h4 className="font-semibold text-foreground text-[9px]">{t.nom}</h4>
                          <p className="text-[7px] text-muted-foreground">{t.role}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  };

  export default MediumLivePreview;
