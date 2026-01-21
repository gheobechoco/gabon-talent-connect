import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  MapPin, Mail, Phone, Briefcase, Globe, Calendar, 
  CheckCircle2, User, Play, FileText, Linkedin, 
  MessageCircle, Monitor, Smartphone, Download, ExternalLink,
  GraduationCap, ShoppingCart, Truck, TrendingUp, Scale, 
  Share2, Clock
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
    description?: string;
  };
  video: {
    url: string;
    title: string;
    subtitle?: string;
    transcript?: string;
  };
  languages: Array<{
    code?: string;
    name: string;
    flag: string;
    level: string;
    isNative?: boolean;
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
    skills?: Array<{ name: string; percentage: number }>;
    imageUrl?: string;
  }>;
  documents: Array<{
    title: string;
    type: string;
    badge: string;
    color: string;
    description?: string;
    size?: string;
  }>;
  appointment: {
    title: string;
    calendlyUrl: string;
    notificationEmail?: string;
  };
  footer: {
    email: string;
    phone: string;
    location: string;
    linkedinUrl: string;
    whatsappUrl: string;
    description?: string;
  };
}

interface LivePreviewPanelProps {
  data: PreviewData;
}

const domainIcons: Record<string, React.ReactNode> = {
  "Commerce & Vente": <ShoppingCart className="w-5 h-5 text-white" />,
  "Logistique & Distribution": <Truck className="w-5 h-5 text-white" />,
  "Marketing & Communication": <TrendingUp className="w-5 h-5 text-white" />,
  "Informatique & Numérique": <Monitor className="w-5 h-5 text-white" />,
  "Droit & Gestion": <Scale className="w-5 h-5 text-white" />,
};

const domainColors: Record<string, string> = {
  "Commerce & Vente": "from-orange-400 to-orange-500",
  "Logistique & Distribution": "from-green-400 to-green-500",
  "Marketing & Communication": "from-pink-400 to-pink-500",
  "Informatique & Numérique": "from-teal-400 to-teal-500",
  "Droit & Gestion": "from-amber-400 to-amber-500",
};

const LivePreviewPanel = ({ data }: LivePreviewPanelProps) => {
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [selectedLang, setSelectedLang] = useState(0);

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
        className={`transition-all duration-300 ${
          viewMode === "mobile" ? "flex justify-center" : ""
        }`}
      >
        <motion.div 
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
          <div className="bg-gradient-to-br from-[hsl(215,25%,15%)] via-[hsl(215,25%,18%)] to-[hsl(215,25%,13%)] text-white relative overflow-hidden">
            {/* Floating dots decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1.5 h-1.5 bg-primary/40 rounded-full"
                  style={{
                    left: `${10 + Math.random() * 80}%`,
                    top: `${10 + Math.random() * 80}%`,
                  }}
                  animate={{ y: [0, -8, 0], opacity: [0.3, 0.6, 0.3] }}
                  transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
                />
              ))}
            </div>

            <div className="p-4 relative">
              <div className="flex items-start gap-3">
                {/* Photo */}
                <div className="relative shrink-0">
                  <div className="w-16 h-20 rounded-xl bg-white/10 border-2 border-white/20 overflow-hidden">
                    {data.hero.photoUrl ? (
                      <img src={data.hero.photoUrl} alt="Photo" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="w-8 h-8 text-white/40" />
                      </div>
                    )}
                  </div>
                  {/* Stats badge on photo */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -bottom-2 -right-2 bg-primary text-white rounded-lg px-2 py-1 shadow-lg"
                  >
                    <p className="text-[10px] font-bold">{data.hero.skillsCount || 15}+</p>
                    <p className="text-[7px] opacity-80">Skills</p>
                  </motion.div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h2 className="text-sm font-bold uppercase tracking-wide truncate">
                    {data.hero.name || "VOTRE NOM COMPLET"}
                  </h2>
                  
                  <p className="text-[11px] text-white/80 mt-0.5 italic line-clamp-2">
                    {data.hero.tagline ? (
                      <>
                        {data.hero.tagline.split("l'opportunité")[0]}
                        <span className="text-primary">l'opportunité</span>
                      </>
                    ) : (
                      "De l'idée au projet, du potentiel à l'opportunité"
                    )}
                  </p>

                  <div className="mt-1.5 space-y-0.5">
                    <p className="text-[10px]">
                      Étudiant en{" "}
                      <span className="text-primary font-semibold">
                        {data.hero.title || "Design Graphique"}
                      </span>
                    </p>
                    <p className="text-[10px]">
                      Recherche{" "}
                      <span className="font-semibold">
                        {data.hero.searchTypes[0] || "Alternance"}
                      </span>
                    </p>
                  </div>

                  {data.hero.description && (
                    <p className="text-[9px] text-white/60 mt-1.5 line-clamp-2">
                      {data.hero.description}
                    </p>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 text-[9px] border-white/30 text-white hover:bg-white/10 bg-transparent"
                >
                  <Share2 className="w-2.5 h-2.5 mr-1" />
                  Partager
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 text-[9px] border-white/30 text-white hover:bg-white/10 bg-transparent"
                >
                  <Download className="w-2.5 h-2.5 mr-1" />
                  PDF
                </Button>
              </div>
            </div>

            {/* Wave decoration */}
            <svg viewBox="0 0 400 30" className="w-full" preserveAspectRatio="none">
              <path
                d="M0 30L20 25C40 20 80 10 120 8C160 6 200 10 240 12C280 14 320 14 360 14L400 14V30H360C320 30 280 30 240 30C200 30 160 30 120 30C80 30 40 30 20 30H0Z"
                fill="white"
              />
            </svg>
          </div>

          {/* ==================== VIDEO & LANGUAGES SECTION ==================== */}
          <div className="p-4 bg-white">
            <div className="grid grid-cols-2 gap-3">
              {/* Video */}
              <div>
                <h3 className="text-[10px] font-bold text-gray-900 mb-1">Ma Présentation en Vidéo</h3>
                <p className="text-[8px] text-gray-500 mb-2">Découvrez mon parcours</p>
                <div className="relative bg-gradient-to-br from-pink-100 to-pink-200 rounded-lg aspect-video flex items-center justify-center">
                  <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-lg">
                    <Play className="w-4 h-4 text-gray-700 ml-0.5" />
                  </div>
                  <p className="absolute bottom-2 text-[7px] text-gray-600">Cliquez pour regarder</p>
                </div>
                {data.video.transcript && (
                  <div className="mt-2 p-2 bg-gray-50 rounded-lg">
                    <p className="text-[8px] text-gray-500 flex items-center gap-1">
                      <FileText className="w-2.5 h-2.5" /> Transcription
                    </p>
                    <p className="text-[8px] text-gray-700 line-clamp-2 mt-0.5">{data.video.transcript}</p>
                  </div>
                )}
              </div>

              {/* Languages */}
              <div>
                <h3 className="text-[10px] font-bold text-gray-900 mb-1">Mes Compétences Linguistiques</h3>
                <p className="text-[8px] text-gray-500 mb-2">Écoutez ma maîtrise</p>
                
                {/* Language tabs */}
                <div className="flex gap-1 mb-2">
                  {data.languages.slice(0, 3).map((lang, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedLang(i)}
                      className={`flex-1 p-1.5 rounded-lg text-center transition-all ${
                        selectedLang === i 
                          ? "bg-red-50 border-2 border-red-300" 
                          : "bg-gray-50 border border-gray-200"
                      }`}
                    >
                      <p className="text-[10px] font-bold">{lang.code?.toUpperCase() || lang.name.slice(0, 2).toUpperCase()}</p>
                      <p className="text-[7px] text-gray-600">{lang.name}</p>
                      <p className="text-[6px] text-gray-500">{lang.level}</p>
                    </button>
                  ))}
                </div>

                {/* Selected language audio player */}
                {data.languages[selectedLang] && (
                  <div className="bg-white rounded-lg border p-2">
                    <div className="flex items-center gap-2">
                      <p className="text-[10px] font-bold">{data.languages[selectedLang].code?.toUpperCase() || "FR"}</p>
                      <div>
                        <p className="text-[9px] font-medium">{data.languages[selectedLang].name}</p>
                        <p className="text-[7px] text-primary">{data.languages[selectedLang].level}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                        <Play className="w-2.5 h-2.5 text-white ml-0.5" />
                      </div>
                      <div className="flex-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                        <div className="w-1/3 h-full bg-primary rounded-full" />
                      </div>
                      <span className="text-[7px] text-gray-500">1:23 / 3:45</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ==================== SKILLS SECTION ==================== */}
          <div className="p-4 bg-gradient-to-b from-white to-gray-50 relative">
            {/* Decorative dots */}
            <div className="absolute top-2 right-4 flex gap-1">
              <div className="w-1 h-1 bg-pink-300 rounded-full" />
              <div className="w-1 h-1 bg-blue-300 rounded-full" />
            </div>

            <h3 className="text-sm font-bold text-center text-gray-900 mb-1">Compétences Professionnelles</h3>
            <p className="text-[9px] text-gray-500 text-center mb-3">Compétences validées par des preuves concrètes</p>

            {/* Profile stats */}
            <div className="grid grid-cols-4 gap-1 mb-3 p-2 bg-white rounded-lg shadow-sm">
              <div className="text-center">
                <p className="text-[7px] text-gray-400 uppercase">Profil</p>
                <div className="flex items-center justify-center gap-0.5 mt-0.5">
                  <GraduationCap className="w-2.5 h-2.5 text-gray-600" />
                  <p className="text-[8px] font-medium">Étudiant</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-[7px] text-gray-400 uppercase">Disponibilité</p>
                <p className="text-[8px] font-medium text-primary mt-0.5">Stage</p>
              </div>
              <div className="text-center">
                <p className="text-[7px] text-gray-400 uppercase">Niveau</p>
                <div className="flex items-center justify-center gap-0.5 mt-0.5">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                  <p className="text-[8px] font-medium">60%</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-[7px] text-gray-400 uppercase">Expérience</p>
                <div className="flex items-center justify-center gap-0.5 mt-0.5">
                  <Clock className="w-2.5 h-2.5 text-gray-600" />
                  <p className="text-[8px] font-medium">+12 mois</p>
                </div>
              </div>
            </div>

            {/* Domain cards */}
            <div className="grid grid-cols-3 gap-1.5">
              {["Commerce & Vente", "Logistique & Distribution", "Marketing & Communication", "Informatique & Numérique", "Droit & Gestion"].slice(0, 5).map((domain, i) => (
                <motion.div
                  key={domain}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white p-2 rounded-lg shadow-sm text-center relative"
                >
                  <div className={`w-8 h-8 mx-auto rounded-xl bg-gradient-to-br ${domainColors[domain]} flex items-center justify-center mb-1`}>
                    {domainIcons[domain]}
                  </div>
                  <p className="text-[7px] font-medium text-gray-700 line-clamp-2">{domain}</p>
                  <p className="text-[9px] font-bold text-primary mt-0.5">{50 + i * 5}%</p>
                  <p className="text-[6px] text-gray-500">{2 + i} compétences</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* ==================== EXPERIENCES SECTION ==================== */}
          {data.experiences.length > 0 && (
            <div className="p-4 bg-white">
              <h3 className="text-sm font-bold text-center text-gray-900 mb-1">Expériences Professionnelles</h3>
              <p className="text-[9px] text-gray-500 text-center mb-3">Compétences démontrées dans des contextes réels</p>

              <div className="space-y-2">
                {data.experiences.slice(0, 2).map((exp, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.15 }}
                    className="relative rounded-xl overflow-hidden"
                    style={{
                      backgroundImage: exp.imageUrl ? `url(${exp.imageUrl})` : "linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 100%)",
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent" />
                    <div className="relative p-3 text-white">
                      <div className="flex items-center justify-between mb-1">
                        <Badge className="bg-blue-500/80 text-white text-[7px] border-none">
                          Commerce & Vente
                        </Badge>
                        {exp.result && (
                          <Badge className="bg-red-500/80 text-white text-[7px] border-none">
                            2 témoignages
                          </Badge>
                        )}
                      </div>
                      
                      <h4 className="font-bold text-[11px]">{exp.company || "Nom Entreprise"}</h4>
                      <p className="text-[9px] text-white/80">{exp.position || "Poste occupé"}</p>
                      
                      <div className="flex items-center gap-2 mt-1 text-[8px] text-white/70">
                        <span className="flex items-center gap-0.5">
                          <Calendar className="w-2.5 h-2.5" /> {exp.period || "2023"}
                        </span>
                        <span className="flex items-center gap-0.5">
                          <MapPin className="w-2.5 h-2.5" /> Libreville
                        </span>
                      </div>

                      {exp.result && (
                        <div className="mt-2 bg-green-500/80 rounded-lg px-2 py-1 inline-flex items-center gap-1">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span className="text-[8px] font-medium">{exp.result}</span>
                        </div>
                      )}

                      {exp.skills && exp.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {exp.skills.slice(0, 3).map((skill, j) => (
                            <span key={j} className="text-[7px] bg-white/20 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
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
              <div className="flex justify-center gap-3 mt-3 text-[7px] text-gray-500">
                <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full" /> Avancé (90%+)</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 bg-blue-500 rounded-full" /> Autonome (75-89%)</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 bg-yellow-500 rounded-full" /> Opérationnel (60-74%)</span>
              </div>
            </div>
          )}

          {/* ==================== DOCUMENTS SECTION ==================== */}
          <div className="p-4 bg-gray-50">
            <h3 className="text-sm font-bold text-center text-gray-900 mb-1">Mes Documents Académiques</h3>
            <p className="text-[9px] text-gray-500 text-center mb-3">Diplômes, attestations et certifications</p>

            <div className="flex gap-2 overflow-x-auto pb-2">
              {(data.documents.length > 0 ? data.documents : [
                { title: "Curriculum Vitae", type: "CV", badge: "Mis à jour", color: "primary", description: "CV complet avec parcours", size: "245 KB" },
                { title: "Lettre de Motivation", type: "Lettre", badge: "Modèle", color: "gray", description: "Lettre personnalisable", size: "128 KB" },
              ]).slice(0, 3).map((doc, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-xl p-3 shadow-sm min-w-[120px] flex-shrink-0"
                >
                  <div className="relative">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 ${
                      doc.badge === "Mis à jour" ? "bg-red-50" : "bg-gray-100"
                    }`}>
                      <FileText className={`w-5 h-5 ${doc.badge === "Mis à jour" ? "text-primary" : "text-gray-500"}`} />
                    </div>
                    <Badge className={`absolute -top-1 -right-1 text-[6px] px-1 py-0 ${
                      doc.badge === "Mis à jour" ? "bg-primary text-white" : "bg-gray-500 text-white"
                    }`}>
                      {doc.badge}
                    </Badge>
                  </div>
                  <h4 className="font-bold text-[9px] text-primary">{doc.title}</h4>
                  <p className="text-[7px] text-gray-500">{doc.type}</p>
                  <p className="text-[7px] text-gray-400 line-clamp-2 mt-0.5">{doc.description}</p>
                  <p className="text-[7px] text-gray-400 mt-1">{doc.size}</p>
                  <div className="flex gap-1 mt-2">
                    <Button size="sm" className="h-5 text-[7px] px-2 bg-primary hover:bg-primary/90">
                      <Download className="w-2 h-2 mr-0.5" /> Télécharger
                    </Button>
                    <Button variant="outline" size="sm" className="h-5 w-5 p-0">
                      <ExternalLink className="w-2 h-2" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* ==================== CONTACT CTA SECTION ==================== */}
          <div className="bg-gradient-to-br from-primary via-red-600 to-red-700 text-white p-4 text-center relative overflow-hidden">
            {/* Glass overlay */}
            <div className="absolute inset-0 bg-white/5 backdrop-blur-[1px]" />
            
            <div className="relative">
              <Badge className="bg-white/20 text-white border-white/30 text-[8px] mb-2">
                <Calendar className="w-2.5 h-2.5 mr-1" />
                Disponible pour entretiens
              </Badge>
              
              <h3 className="text-base font-bold mb-1">
                {data.appointment.title || "Prêt à Me Rencontrer ?"}
              </h3>
              <p className="text-[9px] text-white/80 mb-3">
                Planifiez un entretien directement depuis mon portfolio
              </p>

              <div className="flex justify-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  className="h-7 text-[9px] bg-white/10 border-white/30 text-white hover:bg-white/20"
                >
                  <Calendar className="w-3 h-3 mr-1" />
                  Réserver un Appel
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="h-7 text-[9px] bg-white/10 border-white/30 text-white hover:bg-white/20"
                >
                  <MessageCircle className="w-3 h-3 mr-1" />
                  Message WhatsApp
                </Button>
              </div>

              {data.appointment.notificationEmail && (
                <p className="text-[8px] text-white/60 mt-2 flex items-center justify-center gap-1">
                  <Mail className="w-2.5 h-2.5" />
                  Notifications envoyées à {data.appointment.notificationEmail}
                </p>
              )}
            </div>
          </div>

          {/* ==================== FOOTER SECTION ==================== */}
          <div className="bg-[hsl(215,25%,15%)] text-white p-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Left - Identity */}
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-[8px] font-bold">
                    {data.hero.name ? data.hero.name.split(" ").map(n => n[0]).join("").slice(0, 3) : "SLP"}
                  </div>
                  <span className="text-[10px] font-semibold">{data.hero.name || "Votre Nom"}</span>
                </div>
                <p className="text-[8px] text-white/60 mb-2">{data.footer.description || "Étudiant passionné transformant mes compétences en opportunités."}</p>
                
                <div className="flex gap-1.5">
                  {data.footer.linkedinUrl && (
                    <div className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center">
                      <Linkedin className="w-2.5 h-2.5" />
                    </div>
                  )}
                  <div className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center">
                    <Mail className="w-2.5 h-2.5" />
                  </div>
                  {data.footer.whatsappUrl && (
                    <div className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center">
                      <MessageCircle className="w-2.5 h-2.5" />
                    </div>
                  )}
                  <div className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center">
                    <MapPin className="w-2.5 h-2.5" />
                  </div>
                </div>
              </div>

              {/* Right - Contact */}
              <div className="text-right">
                <h4 className="text-[9px] font-semibold mb-1.5">Contact</h4>
                {data.footer.email && (
                  <p className="text-[8px] text-white/70 mb-0.5">
                    <span className="text-white/40">Email</span><br />
                    {data.footer.email}
                  </p>
                )}
                {data.footer.phone && (
                  <p className="text-[8px] text-white/70 mb-0.5">
                    <span className="text-white/40">Téléphone</span><br />
                    {data.footer.phone}
                  </p>
                )}
                {data.footer.location && (
                  <p className="text-[8px] text-white/70">
                    <span className="text-white/40">Localisation</span><br />
                    {data.footer.location}
                  </p>
                )}
              </div>
            </div>

            {/* Copyright */}
            <div className="mt-3 pt-2 border-t border-white/10 text-center">
              <p className="text-[7px] text-white/40">
                © 2026 {data.hero.name || "Votre Nom"}. Tous droits réservés.
              </p>
              <p className="text-[7px] text-white/40">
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
      <div className="grid grid-cols-4 gap-1.5 mt-3">
        <div className="bg-muted/50 rounded-lg p-2 text-center">
          <p className="text-sm font-bold text-primary">{data.hero.skillsCount || 0}</p>
          <p className="text-[8px] text-muted-foreground">Skills</p>
        </div>
        <div className="bg-muted/50 rounded-lg p-2 text-center">
          <p className="text-sm font-bold text-primary">{data.languages.length}</p>
          <p className="text-[8px] text-muted-foreground">Langues</p>
        </div>
        <div className="bg-muted/50 rounded-lg p-2 text-center">
          <p className="text-sm font-bold text-primary">{data.experiences.length}</p>
          <p className="text-[8px] text-muted-foreground">Exp.</p>
        </div>
        <div className="bg-muted/50 rounded-lg p-2 text-center">
          <p className="text-sm font-bold text-primary">{data.documents.length}</p>
          <p className="text-[8px] text-muted-foreground">Docs</p>
        </div>
      </div>
    </div>
  );
};

export default LivePreviewPanel;
