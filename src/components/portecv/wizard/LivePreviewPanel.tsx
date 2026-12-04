import { motion } from "framer-motion";
import { Flag } from "@/components/ui/flag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  MapPin, Mail, Phone, Calendar, 
  User, Play, FileText, Linkedin, 
  MessageCircle, Monitor, Smartphone, Download, ExternalLink,
  GraduationCap, ShoppingCart, Truck, TrendingUp, Scale, 
  Clock, Volume2, Award, FileCheck, CheckCircle2
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useMySchool } from "@/hooks/useMySchool";
import FloatingDots from "@/components/portecv/preview/FloatingDots";

// Import du type depuis portfolio.ts
import { PreviewData } from "@/types/portfolio";

interface LivePreviewPanelProps {
  data: PreviewData;
}

const domainIcons: Record<string, React.ReactNode> = {
  "Commerce & Vente": <ShoppingCart className="w-4 h-4 text-white" />,
  "Logistique & Distribution": <Truck className="w-4 h-4 text-white" />,
  "Marketing & Communication": <TrendingUp className="w-4 h-4 text-white" />,
  "Informatique & Numérique": <Monitor className="w-4 h-4 text-white" />,
  "Droit & Gestion": <Scale className="w-4 h-4 text-white" />,
};

const domainColors: Record<string, string> = {
  "Commerce & Vente": "from-orange-400 to-orange-500",
  "Logistique & Distribution": "from-green-400 to-green-500",
  "Marketing & Communication": "from-pink-400 to-pink-500",
  "Informatique & Numérique": "from-teal-400 to-teal-500",
  "Droit & Gestion": "from-amber-400 to-amber-500",
};

const documentIcons: Record<string, typeof FileText> = {
  "CV": FileText,
  "Lettre": FileText,
  "Diplômes": Award,
  "Références": FileCheck,
  "Académique": GraduationCap,
};

const LivePreviewPanel = ({ data }: LivePreviewPanelProps) => {
  const mySchool = useMySchool();
  const schoolName = (data.hero as any)?.organizationName || mySchool.name;
  const schoolLogo = (data.hero as any)?.organizationLogo || mySchool.logo;
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [selectedLang, setSelectedLang] = useState(0);
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0);
  const [currentSearchIndex, setCurrentSearchIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Role rotation animation
  useEffect(() => {
    if (!data.hero?.roles || data.hero.roles.length === 0) return;
    const interval = setInterval(() => {
      setCurrentRoleIndex((prev) => (prev + 1) % Math.max(1, data.hero.roles.length));
    }, 3000);
    return () => clearInterval(interval);
  }, [data.hero?.roles]);

  // Search type rotation
  useEffect(() => {
    if (!data.hero?.searchTypes || data.hero.searchTypes.length === 0) return;
    const interval = setInterval(() => {
      setCurrentSearchIndex((prev) => (prev + 1) % Math.max(1, data.hero.searchTypes.length));
    }, 3500);
    return () => clearInterval(interval);
  }, [data.hero?.searchTypes]);

  const currentRole = data.hero?.roles?.[currentRoleIndex] || data.hero?.title || "Design Graphique";
  const currentSearch = data.hero?.searchTypes?.[currentSearchIndex] || "Alternance";

  // Fonction pour construire l'URL WhatsApp
  const getWhatsAppUrl = () => {
    if (!data.appointment?.whatsappNumber) return "#";
    const phone = data.appointment.whatsappNumber.replace(/\s+/g, "");
    const message = encodeURIComponent(data.appointment.whatsappMessage || "Bonjour, je souhaite vous contacter suite à la consultation de votre PorteCV.");
    return `https://wa.me/${phone}?text=${message}`;
  };

  return (
    <div className="sticky top-24">
      {/* Controls */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm text-muted-foreground">Aperçu PorteCV Premium</h3>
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
        className={`transition-all duration-300 ${viewMode === "mobile" ? "flex justify-center" : ""}`}
      >
        <motion.div 
          ref={scrollRef}
          layout
          className={`bg-white rounded-2xl shadow-xl border overflow-hidden transition-all duration-300 ${
            viewMode === "mobile" ? "w-[300px]" : "w-full"
          }`}
          style={{ maxHeight: "calc(100vh - 200px)", overflowY: "auto" }}
        >
          {/* Mobile device frame */}
          {viewMode === "mobile" && (
            <div className="bg-gray-900 h-6 flex items-center justify-center">
              <div className="w-16 h-1 bg-gray-700 rounded-full" />
            </div>
          )}

          {/* ==================== HERO SECTION ==================== */}
          <div className="bg-gradient-to-br from-[hsl(215,25%,13%)] via-[hsl(215,25%,18%)] to-[hsl(215,25%,13%)] text-white relative overflow-hidden">
            <FloatingDots color="239, 68, 68" opacity={0.3} density={20} />

            {/* Mini nav bar */}
            <div className="border-b border-white/10 px-4 py-2 relative z-10">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center text-[7px] font-bold">
                  {data.hero?.name ? data.hero.name.split(" ").map(n => n[0]).join("").slice(0, 2) : "SL"}
                </div>
                <span className="text-[9px] font-semibold truncate">{data.hero?.name?.split(" ").slice(0, 2).join(" ") || "Votre Nom"}</span>
              </div>
            </div>

            <div className="p-5 relative z-10">
              <div className="flex items-start gap-4">
                {/* Photo with glass frame */}
                <div className="relative shrink-0">
                  <div className="w-24 h-28 rounded-2xl bg-gradient-to-br from-[hsl(215,25%,25%)] to-[hsl(215,25%,20%)] p-1 shadow-2xl">
                    <div className="w-full h-full rounded-xl bg-white/10 border-2 border-white/20 overflow-hidden shadow-inner">
                      {data.hero?.photoUrl ? (
                        <img src={data.hero.photoUrl} alt="Photo" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-white/5 to-white/10">
                          <User className="w-10 h-10 text-white/30" />
                        </div>
                      )}
                    </div>
                  </div>
                  {schoolName && (
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white rounded-full pl-0.5 pr-2 py-0.5 shadow-lg flex items-center gap-1 whitespace-nowrap">
                      {schoolLogo && <img src={schoolLogo} alt={schoolName} className="w-4 h-4 rounded-full object-contain" />}
                      <span className="text-[6px] font-semibold text-foreground">{schoolName}</span>
                    </div>
                  )}
                  {/* Projects badge - WHITE */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="absolute -top-2 -right-2 bg-white text-foreground rounded-lg px-2 py-1 shadow-lg"
                  >
                    <p className="text-xs font-black text-foreground">{data.hero?.projectsCount || 12}<span className="text-accent">+</span></p>
                    <p className="text-[6px] text-muted-foreground text-center">Projets</p>
                  </motion.div>
                  {/* Skills badge - GRADIENT */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, type: "spring" }}
                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[hsl(215,28%,17%)] to-accent text-white rounded-lg px-3 py-1 shadow-lg"
                  >
                    <p className="text-xs font-black">{data.hero?.skillsCount || 15}<span className="opacity-70">+</span></p>
                    <p className="text-[6px] opacity-80 text-center">Compétences</p>
                  </motion.div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <Badge className="bg-accent text-white border-none text-[7px] mb-2 shadow-sm">
                    PorteCV Étudiant Professionnel
                  </Badge>
                  
                  <h2 className="text-base font-black uppercase tracking-wide leading-tight">
                    {data.hero?.name || "VOTRE NOM"}
                  </h2>
                  
                  <p className="text-[10px] text-white/80 mt-1 leading-relaxed">
                    {data.hero?.tagline ? (
                      <>
                        {data.hero.tagline.includes("l'opportunité") 
                          ? <>
                              {data.hero.tagline.split("l'opportunité")[0]}
                              <span className="text-accent font-semibold italic">l'opportunité</span>
                              {data.hero.tagline.split("l'opportunité")[1] || ""}
                            </>
                          : data.hero.tagline
                        }
                      </>
                    ) : (
                      <>De l'idée au projet, du potentiel à <span className="text-accent font-semibold italic">l'opportunité</span></>
                    )}
                  </p>

                  <div className="mt-2 space-y-0.5">
                    <p className="text-[10px]">
                      Étudiant en{" "}
                      <motion.span key={currentRole} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="text-accent font-semibold">
                        {currentRole}
                      </motion.span>
                    </p>
                    <p className="text-[10px]">
                      Recherche{" "}
                      <motion.span key={currentSearch} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="font-semibold text-white">
                        {currentSearch}
                      </motion.span>
                    </p>
                  </div>

                  {data.hero?.description && (
                    <p className="text-[8px] text-white/50 mt-2 line-clamp-2 leading-relaxed">
                      {data.hero.description}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Wave */}
            <svg className="w-full h-10" viewBox="0 0 1440 120" preserveAspectRatio="none">
              <path d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,90 1440,80 L1440,120 L0,120 Z" fill="white"/>
            </svg>
          </div>

          {/* ==================== VIDEO & LANGUAGES SECTION ==================== */}
          <div className="p-4 bg-white relative">
            {/* Decorative dots */}
            <FloatingDots color="239, 68, 68" opacity={0.2} density={10} />
            
            <div className="grid grid-cols-2 gap-4 relative z-10">
              {/* Video */}
              <div>
                <h3 className="text-[11px] font-bold text-gray-900 mb-1">Ma Présentation en Vidéo</h3>
                <p className="text-[8px] text-gray-500 mb-2">Découvrez mon parcours et mes ambitions</p>
                
                <div className="relative bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl aspect-video flex items-center justify-center shadow-inner overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  <motion.div 
                    whileHover={{ scale: 1.1 }}
                    className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg cursor-pointer z-10"
                  >
                    <Play className="w-5 h-5 text-primary ml-0.5" />
                  </motion.div>
                  <p className="absolute bottom-2 text-[7px] text-gray-600">Cliquez pour regarder la vidéo</p>
                </div>
                
                {data.video?.transcript && (
                  <div className="mt-2 p-2 bg-gray-50 rounded-lg border border-gray-100">
                    <p className="text-[8px] text-gray-500 flex items-center gap-1 font-medium">
                      <FileText className="w-3 h-3" /> Transcription
                    </p>
                    <p className="text-[7px] text-gray-600 line-clamp-2 mt-0.5 leading-relaxed">{data.video.transcript}</p>
                  </div>
                )}
              </div>

              {/* Languages */}
              <div>
                <h3 className="text-[11px] font-bold text-gray-900 mb-1">Mes Compétences Linguistiques</h3>
                <p className="text-[8px] text-gray-500 mb-2">Écoutez ma maîtrise des langues</p>
                
                {/* Language tabs */}
                <div className="flex gap-1 mb-2">
                  {(data.languages?.length > 0 ? data.languages : [{ code: "fr", name: "Français", flag: "🇫🇷", level: "C2 - Natif" }]).slice(0, 3).map((lang, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedLang(i)}
                      className={`flex-1 p-2 rounded-lg text-center transition-all ${
                        selectedLang === i 
                          ? "bg-primary/10 border-2 border-primary shadow-sm" 
                          : "bg-gray-50 border border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <Flag code={[lang.flag, lang.code, lang.name]} className="mx-auto mb-1" />
                      <p className="text-[8px] font-semibold text-gray-800">{lang.name}</p>
                      <p className="text-[6px] text-gray-500">{lang.level}</p>
                    </button>
                  ))}
                </div>

                {/* Audio player */}
                {data.languages?.[selectedLang] && (
                  <div className="bg-white rounded-lg border p-2 shadow-sm">
                    <div className="flex items-center gap-2">
                      <p className="text-lg">{data.languages[selectedLang].flag}</p>
                      <div className="flex-1">
                        <p className="text-[9px] font-bold">{data.languages[selectedLang].name}</p>
                        <p className="text-[7px] text-primary">{data.languages[selectedLang].level}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center cursor-pointer hover:bg-primary/90 transition-colors">
                        <Play className="w-3 h-3 text-white ml-0.5" />
                      </div>
                      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-primary rounded-full" 
                          initial={{ width: "0%" }}
                          animate={{ width: "33%" }}
                          transition={{ duration: 1, delay: 0.5 }}
                        />
                      </div>
                      <span className="text-[7px] text-gray-500">1:23 / 3:45</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      <Volume2 className="w-3 h-3 text-gray-400" />
                      <div className="w-12 h-1 bg-gray-200 rounded-full">
                        <div className="h-full bg-primary w-3/4 rounded-full" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ==================== SKILLS SECTION ==================== */}
          <div className="p-4 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
            <FloatingDots color="59, 130, 246" opacity={0.15} density={8} />
            
            <div className="relative z-10">
              <h3 className="text-sm font-bold text-center text-gray-900 mb-1">Compétences Professionnelles</h3>
              <p className="text-[9px] text-gray-500 text-center mb-4">Compétences opérationnelles validées par des preuves concrètes</p>

              {/* Profile stats */}
              <div className="grid grid-cols-4 gap-2 mb-4 p-3 bg-white rounded-xl shadow-sm border">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <GraduationCap className="w-3 h-3 text-gray-600" />
                  </div>
                  <p className="text-[7px] text-gray-400 uppercase">Profil</p>
                  <p className="text-[8px] font-semibold">Étudiant</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Calendar className="w-3 h-3 text-gray-600" />
                  </div>
                  <p className="text-[7px] text-gray-400 uppercase">Dispo</p>
                  <p className="text-[8px] font-semibold text-primary">Stage</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                  </div>
                  <p className="text-[7px] text-gray-400 uppercase">Niveau</p>
                  <p className="text-[8px] font-semibold">60%</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 mb-1">
                    <Clock className="w-3 h-3 text-gray-600" />
                  </div>
                  <p className="text-[7px] text-gray-400 uppercase">Exp.</p>
                  <p className="text-[8px] font-semibold">+12 mois</p>
                </div>
              </div>

              {/* Digital Skills from wizard */}
              {(data.digitalSkills?.officeSuite?.length > 0 || data.digitalSkills?.managementTools?.length > 0) && (
                <div className="mb-4 space-y-3">
                  {data.digitalSkills.officeSuite?.length > 0 && (
                    <div className="bg-white rounded-lg p-2 border shadow-sm">
                      <p className="text-[8px] font-bold text-gray-700 mb-2 flex items-center gap-1">
                        <Monitor className="w-3 h-3" /> Suite Office
                      </p>
                      <div className="space-y-1.5">
                        {data.digitalSkills.officeSuite.slice(0, 3).map((skill, i) => (
                          <div key={i}>
                            <div className="flex justify-between text-[7px] mb-0.5">
                              <span className="font-medium">{skill.name}</span>
                              <span className="text-primary font-bold">{skill.percentage}%</span>
                            </div>
                            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                              <motion.div 
                                className="h-full bg-gradient-to-r from-primary to-red-400 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${skill.percentage}%` }}
                                transition={{ duration: 0.8, delay: i * 0.1 }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Domain cards */}
              <div className="grid grid-cols-3 gap-2">
                {["Commerce & Vente", "Marketing & Communication", "Informatique & Numérique", "Logistique & Distribution", "Droit & Gestion"].slice(0, viewMode === "mobile" ? 3 : 5).map((domain, i) => (
                  <motion.div
                    key={domain}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white p-2 rounded-xl shadow-sm border text-center hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div className={`w-8 h-8 mx-auto rounded-xl bg-gradient-to-br ${domainColors[domain]} flex items-center justify-center mb-1 shadow-sm`}>
                      {domainIcons[domain]}
                    </div>
                    <p className="text-[7px] font-medium text-gray-700 line-clamp-2 leading-tight">{domain}</p>
                    <p className="text-[10px] font-bold text-primary mt-0.5">{50 + i * 6}%</p>
                    <p className="text-[6px] text-gray-500">{2 + i} compétences</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* ==================== EXPERIENCES SECTION ==================== */}
          {data.experiences && data.experiences.length > 0 && (
            <div className="p-4 bg-white">
              <h3 className="text-sm font-bold text-center text-gray-900 mb-1">Expériences Professionnelles Acquises</h3>
              <p className="text-[9px] text-gray-500 text-center mb-4">Compétences démontrées dans des contextes réels</p>

              <div className="space-y-3">
                {data.experiences.slice(0, 2).map((exp, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.15 }}
                    className="relative rounded-xl overflow-hidden shadow-lg"
                    style={{
                      backgroundImage: exp.imageUrl 
                        ? `url(${exp.imageUrl})` 
                        : "linear-gradient(135deg, hsl(215, 25%, 17%) 0%, hsl(215, 25%, 25%) 100%)",
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/30" />
                    <div className="relative p-4 text-white">
                      <div className="flex items-center justify-between mb-2">
                        <Badge className="bg-blue-500/90 text-white text-[7px] border-none shadow-sm">
                          Commerce & Vente
                        </Badge>
                        {exp.result && (
                          <Badge className="bg-primary/90 text-white text-[7px] border-none shadow-sm">
                            2 témoignages
                          </Badge>
                        )}
                      </div>
                      
                      <h4 className="font-bold text-[12px]">{exp.company || "Nom Entreprise"}</h4>
                      <p className="text-[10px] text-white/80">{exp.position || "Poste occupé"}</p>
                      
                      <div className="flex items-center gap-3 mt-2 text-[8px] text-white/70">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {exp.period || "2023"}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> Libreville
                        </span>
                      </div>

                      {exp.result && (
                        <div className="mt-3 bg-green-500/90 rounded-lg px-3 py-1.5 inline-flex items-center gap-1.5 shadow-sm">
                          <CheckCircle2 className="w-3 h-3" />
                          <span className="text-[9px] font-semibold">→ Résultat : {exp.result}</span>
                        </div>
                      )}

                      {exp.skills && exp.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {exp.skills.slice(0, 4).map((skill, j) => (
                            <span key={j} className="text-[7px] bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full flex items-center gap-1">
                              <CheckCircle2 className="w-2 h-2 text-green-400" />
                              {skill.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Score legend */}
              <div className="flex justify-center gap-4 mt-4 text-[7px] text-gray-500">
                <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full" /> Avancé (90%+)</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 bg-blue-500 rounded-full" /> Autonome (75-89%)</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 bg-yellow-500 rounded-full" /> Opérationnel</span>
              </div>
            </div>
          )}

          {/* ==================== DOCUMENTS SECTION ==================== */}
          <div className="p-4 bg-gray-50">
            <h3 className="text-sm font-bold text-center text-gray-900 mb-1">Mes Documents Académiques</h3>
            <p className="text-[9px] text-gray-500 text-center mb-4">Diplômes, attestations et certifications disponibles en téléchargement</p>

            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
              {(data.documents && data.documents.length > 0 ? data.documents : [
                { title: "Curriculum Vitae", type: "CV", badge: "Mis à jour", color: "primary", description: "CV complet avec parcours", size: "245 KB" },
                { title: "Lettre de Motivation", type: "Lettre", badge: "Modèle", color: "gray", description: "Lettre personnalisable", size: "128 KB" },
                { title: "Certifications", type: "Diplômes", badge: "Validé", color: "primary", description: "Certifications obtenues", size: "892 KB" },
              ]).slice(0, 4).map((doc, i) => {
                const IconComponent = documentIcons[doc.type] || FileText;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white rounded-xl p-3 shadow-sm border min-w-[130px] flex-shrink-0 hover:shadow-md transition-shadow"
                  >
                    <div className="relative mb-2">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        doc.badge === "Mis à jour" || doc.color === "primary" 
                          ? "bg-gradient-to-br from-primary/10 to-primary/20" 
                          : "bg-gray-100"
                      }`}>
                        <IconComponent className={`w-6 h-6 ${doc.color === "primary" ? "text-primary" : "text-gray-500"}`} />
                      </div>
                      <Badge className={`absolute -top-1 -right-1 text-[6px] px-1.5 py-0.5 ${
                        doc.badge === "Mis à jour" || doc.badge === "Validé" 
                          ? "bg-primary text-white" 
                          : "bg-gray-500 text-white"
                      }`}>
                        {doc.badge}
                      </Badge>
                    </div>
                    <h4 className="font-bold text-[9px] text-primary">{doc.title}</h4>
                    <p className="text-[7px] text-gray-500">{doc.type}</p>
                    <p className="text-[7px] text-gray-400 line-clamp-2 mt-0.5 leading-relaxed">{doc.description}</p>
                    <p className="text-[7px] text-gray-400 mt-1">{doc.size}</p>
                    <div className="flex gap-1 mt-2">
                      <Button size="sm" className="h-6 text-[7px] px-2 bg-primary hover:bg-primary/90">
                        <Download className="w-2.5 h-2.5 mr-0.5" /> Télécharger
                      </Button>
                      <Button variant="outline" size="sm" className="h-6 w-6 p-0">
                        <ExternalLink className="w-2.5 h-2.5" />
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* ==================== CONTACT CTA SECTION ==================== */}
          <div className="bg-gradient-to-br from-[hsl(215,25%,18%)] via-primary to-red-600 text-white p-5 text-center relative overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 left-0 w-32 h-32 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/5 rounded-full translate-x-1/2 translate-y-1/2" />
            
            <div className="relative z-10">
              <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 text-[8px] mb-3">
                <Calendar className="w-3 h-3 mr-1" />
                Disponible pour entretiens
              </Badge>
              
              <h3 className="text-lg font-bold mb-1">
                {data.appointment?.title || "Prêt à Me Rencontrer ?"}
              </h3>
              <p className="text-[10px] text-white/80 mb-4">
                {data.appointment?.subtitle || "Planifiez un entretien directement depuis mon portfolio"}
              </p>

              <div className="flex flex-wrap gap-2 justify-center">
                {/* Bouton Calendly */}
                {data.appointment?.calendlyUrl ? (
                  <a href={data.appointment.calendlyUrl} target="_blank" rel="noopener noreferrer">
                    <Button 
                      size="sm"
                      className="text-[9px] bg-white/90 text-gray-900 hover:bg-white border-0 gap-1"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      Réserver un Appel
                    </Button>
                  </a>
                ) : (
                  <Button 
                    size="sm"
                    className="text-[9px] bg-white/90 text-gray-900 hover:bg-white border-0 gap-1 opacity-50 cursor-not-allowed"
                    disabled
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    Réserver un Appel
                  </Button>
                )}

                {/* Bouton WhatsApp */}
                {data.appointment?.whatsappNumber ? (
                  <a 
                    href={getWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button 
                      variant="outline"
                      size="sm"
                      className="h-8 text-[9px] bg-white/10 border-white/30 text-white hover:bg-white/20 gap-1"
                    >
                      {/* Icône WhatsApp personnalisée (SVG) */}
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                      Message WhatsApp
                    </Button>
                  </a>
                ) : (
                  <Button 
                    variant="outline"
                    size="sm"
                    className="h-8 text-[9px] bg-white/10 border-white/30 text-white hover:bg-white/20 gap-1 opacity-50 cursor-not-allowed"
                    disabled
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    Message WhatsApp
                  </Button>
                )}
              </div>

              {data.appointment?.notificationEmail && (
                <p className="text-[8px] text-white/60 mt-4 flex items-center justify-center gap-1">
                  <Mail className="w-3 h-3" />
                  Notifications envoyées à <span className="font-semibold text-white">{data.appointment.notificationEmail}</span>
                </p>
              )}
            </div>
          </div>

          {/* ==================== FOOTER SECTION ==================== */}
          <div className="bg-[hsl(215,25%,12%)] text-white p-5">
            <div className="grid grid-cols-2 gap-6">
              {/* Left - Identity */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary to-red-500 rounded-full flex items-center justify-center text-[9px] font-bold shadow-lg">
                    {data.hero?.name ? data.hero.name.split(" ").map(n => n[0]).join("").slice(0, 3) : "SLP"}
                  </div>
                  <span className="text-[11px] font-semibold">{data.hero?.name || "Votre Nom"}</span>
                </div>
                <p className="text-[8px] text-white/60 mb-3 leading-relaxed">
                  {data.footer?.description || "Étudiant passionné transformant mes compétences en opportunités professionnelles."}
                </p>
                
                {/* Social icons */}
                <div className="flex gap-2">
                  {[
                    { icon: Linkedin, show: !!data.footer?.linkedinUrl },
                    { icon: Mail, show: true },
                    { icon: MessageCircle, show: !!data.footer?.whatsappUrl },
                    { icon: MapPin, show: true },
                  ].filter(s => s.show).map((social, i) => (
                    <div key={i} className="w-6 h-6 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors cursor-pointer">
                      <social.icon className="w-3 h-3" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Right - Contact */}
              <div className="text-right">
                <h4 className="text-[10px] font-semibold mb-2">Contact</h4>
                <div className="space-y-1.5">
                  {data.footer?.email && (
                    <div className="text-[8px]">
                      <span className="text-white/40">Email</span>
                      <p className="text-white/80">{data.footer.email}</p>
                    </div>
                  )}
                  {data.footer?.phone && (
                    <div className="text-[8px]">
                      <span className="text-white/40">Téléphone</span>
                      <p className="text-white/80">{data.footer.phone}</p>
                    </div>
                  )}
                  {data.footer?.location && (
                    <div className="text-[8px]">
                      <span className="text-white/40">Localisation</span>
                      <p className="text-white/80">{data.footer.location}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Copyright */}
            <div className="mt-4 pt-3 border-t border-white/10 text-center">
              <p className="text-[7px] text-white/40">
                © {new Date().getFullYear()} {data.hero?.name || "Votre Nom"}. Tous droits réservés.
              </p>
              <p className="text-[7px] text-white/40 mt-0.5">
                Développé par <span className="text-primary">PorteCV Premium</span>
              </p>
            </div>
          </div>

          {/* Mobile home indicator */}
          {viewMode === "mobile" && (
            <div className="bg-gray-900 h-5 flex items-center justify-center">
              <div className="w-20 h-1 bg-gray-700 rounded-full" />
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-2 mt-4">
        {[
          { label: "Skills", value: data.hero?.skillsCount || 0, color: "text-primary" },
          { label: "Langues", value: data.languages?.length || 0, color: "text-blue-500" },
          { label: "Exp.", value: data.experiences?.length || 0, color: "text-green-500" },
          { label: "Docs", value: data.documents?.length || 0, color: "text-orange-500" },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-muted/50 rounded-lg p-2 text-center hover:bg-muted transition-colors"
          >
            <p className={`text-sm font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-[8px] text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default LivePreviewPanel;