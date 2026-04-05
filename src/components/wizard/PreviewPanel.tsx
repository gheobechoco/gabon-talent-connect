import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useWizard } from "@/contexts/WizardContext";
import {
  MapPin,
  Mail,
  Phone,
  Calendar,
  User,
  Play,
  FileText,
  Linkedin,
  MessageCircle,
  Monitor,
  Smartphone,
  Download,
  ExternalLink,
  GraduationCap,
  ShoppingCart,
  Truck,
  TrendingUp,
  Scale,
  Clock,
  Volume2,
  Award,
  FileCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import FloatingDots from "@/components/portecv/preview/FloatingDots";

// Icônes pour les domaines (exemple)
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
  CV: FileText,
  Lettre: FileText,
  Diplômes: Award,
  Références: FileCheck,
  Académique: GraduationCap,
};

// Fonction pour obtenir le drapeau à partir du code langue
const getFlagEmoji = (code: string): string => {
  const flags: Record<string, string> = {
    FR: "🇫🇷",
    EN: "🇬🇧",
    ES: "🇪🇸",
    DE: "🇩🇪",
    IT: "🇮🇹",
    PT: "🇵🇹",
    ZH: "🇨🇳",
    AR: "🇸🇦",
    RU: "🇷🇺",
    JA: "🇯🇵",
  };
  return flags[code.toUpperCase()] || "🌐";
};

export const PreviewPanel: React.FC = () => {
  const { data } = useWizard();
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");
  const [selectedLang, setSelectedLang] = useState(0);
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0);
  const [currentSearchIndex, setCurrentSearchIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Destructuration avec fallbacks
  const hero = data.hero || {
    name: "",
    title: "",
    tagline: "",
    isFreelance: false,
    roles: [],
    searchTypes: [],
    projectsCount: 0,
    skillsCount: 0,
    description: "",
  };
  const video = data.video || { url: "", transcript: "", title: "" };
  const languages = data.languages || [];
  const skills = data.skills || { officeSuite: [], digitalTools: [] };
  const experiences = data.experiences || [];
  const documents = data.documents || [];
  const contact = data.contact || {
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    whatsapp: "",
    calendlyUrl: "",
    notificationEmail: "",
  };

  const allSkills = [...(skills.officeSuite || []), ...(skills.digitalTools || [])];

  // Rotation des rôles et types de recherche
  useEffect(() => {
    if (!hero.roles || hero.roles.length === 0) return;
    const interval = setInterval(() => {
      setCurrentRoleIndex((prev) => (prev + 1) % Math.max(1, hero.roles.length));
    }, 3000);
    return () => clearInterval(interval);
  }, [hero.roles]);

  useEffect(() => {
    if (!hero.searchTypes || hero.searchTypes.length === 0) return;
    const interval = setInterval(() => {
      setCurrentSearchIndex((prev) => (prev + 1) % Math.max(1, hero.searchTypes.length));
    }, 3500);
    return () => clearInterval(interval);
  }, [hero.searchTypes]);

  const currentRole = hero.roles?.[currentRoleIndex] || hero.title || "Design Graphique";
  const currentSearch = hero.searchTypes?.[currentSearchIndex] || "Alternance";

  // URL WhatsApp
  const getWhatsAppUrl = () => {
    if (!contact.whatsapp) return "#";
    const phone = contact.whatsapp.replace(/\s+/g, "");
    const message = encodeURIComponent("Bonjour, je souhaite vous contacter suite à la consultation de votre PorteCV.");
    return `https://wa.me/${phone}?text=${message}`;
  };

  return (
    <div className="sticky top-24">
      {/* Contrôles d'affichage */}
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

      {/* Conteneur de prévisualisation */}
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
          {/* Cadre mobile */}
          {viewMode === "mobile" && (
            <div className="bg-gray-900 h-6 flex items-center justify-center">
              <div className="w-16 h-1 bg-gray-700 rounded-full" />
            </div>
          )}

          {/* ==================== HERO SECTION ==================== */}
          <div className="bg-gradient-to-br from-[hsl(215,25%,13%)] via-[hsl(215,25%,18%)] to-[hsl(215,25%,13%)] text-white relative overflow-hidden">
            <FloatingDots color="239, 68, 68" opacity={0.3} density={20} />

            <div className="border-b border-white/10 px-4 py-2 relative z-10">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-accent rounded-full flex items-center justify-center text-[7px] font-bold">
                  {hero.name ? hero.name.split(" ").map((n) => n[0]).join("").slice(0, 2) : "SL"}
                </div>
                <span className="text-[9px] font-semibold truncate">
                  {hero.name?.split(" ").slice(0, 2).join(" ") || "Votre Nom"}
                </span>
              </div>
            </div>

            <div className="p-5 relative z-10">
              <div className="flex items-start gap-4">
                <div className="relative shrink-0">
                  <div className="w-24 h-28 rounded-2xl bg-gradient-to-br from-[hsl(215,25%,25%)] to-[hsl(215,25%,20%)] p-1 shadow-2xl">
                    <div className="w-full h-full rounded-xl bg-white/10 border-2 border-white/20 overflow-hidden shadow-inner">
                      {hero.photo ? (
                        <img src={hero.photo} alt="Photo" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-white/5 to-white/10">
                          <User className="w-10 h-10 text-white/30" />
                        </div>
                      )}
                    </div>
                  </div>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                    className="absolute -top-2 -right-2 bg-white text-foreground rounded-lg px-2 py-1 shadow-lg"
                  >
                    <p className="text-xs font-black text-foreground">{hero.projectsCount || 12}<span className="text-accent">+</span></p>
                    <p className="text-[6px] text-muted-foreground text-center">Projets</p>
                  </motion.div>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, type: "spring" }}
                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[hsl(215,28%,17%)] to-accent text-white rounded-lg px-3 py-1 shadow-lg"
                  >
                    <p className="text-xs font-black">{hero.skillsCount || 15}<span className="opacity-70">+</span></p>
                    <p className="text-[6px] opacity-80 text-center">Compétences</p>
                  </motion.div>
                </div>

                <div className="flex-1 min-w-0">
                  <Badge className="bg-accent text-white border-none text-[7px] mb-2 shadow-sm">
                    PorteCV Étudiant Professionnel
                  </Badge>
                  <h2 className="text-base font-black uppercase tracking-wide leading-tight">
                    {hero.name || "VOTRE NOM"}
                  </h2>
                  <p className="text-[10px] text-white/80 mt-1 leading-relaxed">
                    {hero.tagline || "De l'idée au projet, du potentiel à l'opportunité"}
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
                </div>
              </div>
            </div>
            <svg className="w-full h-10" viewBox="0 0 1440 120" preserveAspectRatio="none">
              <path d="M0,60 C360,120 720,0 1080,60 C1260,90 1380,90 1440,80 L1440,120 L0,120 Z" fill="white" />
            </svg>
          </div>

          {/* ==================== VIDÉO & LANGUES ==================== */}
          <div className="p-4 bg-white relative">
            <FloatingDots color="239, 68, 68" opacity={0.2} density={10} />
            <div className="grid grid-cols-2 gap-4 relative z-10">
              <div>
                <h3 className="text-[11px] font-bold text-gray-900 mb-1">Ma Présentation en Vidéo</h3>
                <p className="text-[8px] text-gray-500 mb-2">Découvrez mon parcours et mes ambitions</p>
                <div className="relative bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl aspect-video flex items-center justify-center shadow-inner overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  <motion.div whileHover={{ scale: 1.1 }} className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg cursor-pointer z-10">
                    <Play className="w-5 h-5 text-primary ml-0.5" />
                  </motion.div>
                  <p className="absolute bottom-2 text-[7px] text-gray-600">Cliquez pour regarder la vidéo</p>
                </div>
              </div>

              <div>
                <h3 className="text-[11px] font-bold text-gray-900 mb-1">Mes Compétences Linguistiques</h3>
                <p className="text-[8px] text-gray-500 mb-2">Écoutez ma maîtrise des langues</p>
                <div className="flex gap-1 mb-2">
                  {(languages.length > 0 ? languages : [{ code: "FR", name: "Français", level: "C2 - Natif", isNative: true }])
                    .slice(0, 3)
                    .map((lang, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedLang(i)}
                        className={`flex-1 p-2 rounded-lg text-center transition-all ${
                          selectedLang === i
                            ? "bg-primary/10 border-2 border-primary shadow-sm"
                            : "bg-gray-50 border border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <p className="text-lg mb-0.5">{getFlagEmoji(lang.code)}</p>
                        <p className="text-[8px] font-semibold text-gray-800">{lang.name}</p>
                        <p className="text-[6px] text-gray-500">{lang.level}</p>
                      </button>
                    ))}
                </div>
                {languages[selectedLang] && (
                  <div className="bg-white rounded-lg border p-2 shadow-sm">
                    <div className="flex items-center gap-2">
                      <p className="text-lg">{getFlagEmoji(languages[selectedLang].code)}</p>
                      <div className="flex-1">
                        <p className="text-[9px] font-bold">{languages[selectedLang].name}</p>
                        <p className="text-[7px] text-primary">{languages[selectedLang].level}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center cursor-pointer hover:bg-primary/90">
                        <Play className="w-3 h-3 text-white ml-0.5" />
                      </div>
                      <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div className="h-full bg-primary rounded-full" initial={{ width: "0%" }} animate={{ width: "33%" }} transition={{ duration: 1, delay: 0.5 }} />
                      </div>
                      <span className="text-[7px] text-gray-500">1:23 / 3:45</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ==================== COMPÉTENCES ==================== */}
          <div className="p-4 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
            <FloatingDots color="59, 130, 246" opacity={0.15} density={8} />
            <div className="relative z-10">
              <h3 className="text-sm font-bold text-center text-gray-900 mb-1">Compétences Professionnelles</h3>
              <p className="text-[9px] text-gray-500 text-center mb-4">Compétences opérationnelles validées par des preuves concrètes</p>

              <div className="grid grid-cols-4 gap-2 mb-4 p-3 bg-white rounded-xl shadow-sm border">
                <div className="text-center"><GraduationCap className="w-3 h-3 mx-auto text-gray-600 mb-1" /><p className="text-[7px] text-gray-400 uppercase">Profil</p><p className="text-[8px] font-semibold">Étudiant</p></div>
                <div className="text-center"><Calendar className="w-3 h-3 mx-auto text-gray-600 mb-1" /><p className="text-[7px] text-gray-400 uppercase">Dispo</p><p className="text-[8px] font-semibold text-primary">Stage</p></div>
                <div className="text-center"><div className="w-2 h-2 bg-green-500 rounded-full mx-auto mb-1" /><p className="text-[7px] text-gray-400 uppercase">Niveau</p><p className="text-[8px] font-semibold">60%</p></div>
                <div className="text-center"><Clock className="w-3 h-3 mx-auto text-gray-600 mb-1" /><p className="text-[7px] text-gray-400 uppercase">Exp.</p><p className="text-[8px] font-semibold">+12 mois</p></div>
              </div>

              {skills.officeSuite && skills.officeSuite.length > 0 && (
                <div className="mb-4 space-y-3">
                  <div className="bg-white rounded-lg p-2 border shadow-sm">
                    <p className="text-[8px] font-bold text-gray-700 mb-2 flex items-center gap-1"><Monitor className="w-3 h-3" /> Suite Office</p>
                    <div className="space-y-1.5">
                      {skills.officeSuite.slice(0, 3).map((skill, i) => (
                        <div key={i}>
                          <div className="flex justify-between text-[7px] mb-0.5"><span className="font-medium">{skill.name}</span><span className="text-primary font-bold">{skill.percentage}%</span></div>
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <motion.div className="h-full bg-gradient-to-r from-primary to-red-400 rounded-full" initial={{ width: 0 }} animate={{ width: `${skill.percentage}%` }} transition={{ duration: 0.8, delay: i * 0.1 }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-2">
                {["Commerce & Vente", "Marketing & Communication", "Informatique & Numérique"].slice(0, viewMode === "mobile" ? 3 : 3).map((domain, i) => (
                  <motion.div key={domain} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-white p-2 rounded-xl shadow-sm border text-center hover:shadow-md transition-shadow cursor-pointer">
                    <div className={`w-8 h-8 mx-auto rounded-xl bg-gradient-to-br ${domainColors[domain]} flex items-center justify-center mb-1 shadow-sm`}>{domainIcons[domain]}</div>
                    <p className="text-[7px] font-medium text-gray-700 line-clamp-2 leading-tight">{domain}</p>
                    <p className="text-[10px] font-bold text-primary mt-0.5">{50 + i * 6}%</p>
                    <p className="text-[6px] text-gray-500">{2 + i} compétences</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* ==================== EXPÉRIENCES ==================== */}
          {experiences.length > 0 && (
            <div className="p-4 bg-white">
              <h3 className="text-sm font-bold text-center text-gray-900 mb-1">Expériences Professionnelles Acquises</h3>
              <p className="text-[9px] text-gray-500 text-center mb-4">Compétences démontrées dans des contextes réels</p>
              <div className="space-y-3">
                {experiences.slice(0, 2).map((exp, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }} className="relative rounded-xl overflow-hidden shadow-lg" style={{ backgroundImage: exp.image ? `url(${exp.image})` : "linear-gradient(135deg, hsl(215, 25%, 17%) 0%, hsl(215, 25%, 25%) 100%)", backgroundSize: "cover", backgroundPosition: "center" }}>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/30" />
                    <div className="relative p-4 text-white">
                      <div className="flex items-center justify-between mb-2">
                        <Badge className="bg-blue-500/90 text-white text-[7px] border-none shadow-sm">{exp.skills?.[0]?.name || "Compétence"}</Badge>
                        {exp.result && <Badge className="bg-primary/90 text-white text-[7px] border-none shadow-sm">Témoignages</Badge>}
                      </div>
                      <h4 className="font-bold text-[12px]">{exp.title || "Nom Entreprise"}</h4>
                      <p className="text-[10px] text-white/80">{exp.role || "Poste occupé"}</p>
                      <div className="flex items-center gap-3 mt-2 text-[8px] text-white/70">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {exp.period || "2023"}</span>
                      </div>
                      {exp.result && (
                        <div className="mt-3 bg-green-500/90 rounded-lg px-3 py-1.5 inline-flex items-center gap-1.5 shadow-sm">
                          <CheckCircle2 className="w-3 h-3" /><span className="text-[9px] font-semibold">→ Résultat : {exp.result}</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
              <div className="flex justify-center gap-4 mt-4 text-[7px] text-gray-500">
                <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-500 rounded-full" /> Avancé (90%+)</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 bg-blue-500 rounded-full" /> Autonome (75-89%)</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 bg-yellow-500 rounded-full" /> Opérationnel</span>
              </div>
            </div>
          )}

          {/* ==================== DOCUMENTS SECTION - AMÉLIORÉE ==================== */}
          <div className="p-5 bg-gray-50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-gray-900">Mes Documents Académiques</h3>
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <p className="text-[10px] text-gray-500 mb-4">Diplômes, attestations et certifications disponibles en téléchargement</p>

            <div className="space-y-3">
              {(documents.length > 0
                ? documents
                : [
                    { title: "Curriculum Vitae", type: "CV", badge: "Mis à jour", color: "from-red-400 to-orange-300", description: "CV complet avec parcours académique et projets", size: "245 KB", icon: FileText },
                    { title: "Lettre de Motivation", type: "Lettre", badge: "Modèle", color: "from-gray-400 to-gray-500", description: "Lettre personnalisable selon l'entreprise", size: "128 KB", icon: FileText },
                    { title: "Certifications", type: "Diplômes", badge: "Validé", color: "from-primary to-red-500", description: "Ensemble des certifications obtenues", size: "892 KB", icon: Award },
                  ]).map((doc, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-white rounded-xl p-4 shadow-sm border hover:shadow-md transition-all group"
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${doc.color} flex items-center justify-center shadow-md`}>
                          {doc.icon === Award ? <Award className="w-6 h-6 text-white" /> : <FileText className="w-6 h-6 text-white" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-sm text-gray-900">{doc.title}</h4>
                            <Badge className={`text-[8px] px-2 py-0.5 ${doc.badge === "Mis à jour" ? "bg-green-100 text-green-700" : doc.badge === "Validé" ? "bg-primary/20 text-primary" : "bg-gray-100 text-gray-600"}`}>
                              {doc.badge}
                            </Badge>
                          </div>
                          <p className="text-[10px] text-gray-500 mt-1">{doc.type}</p>
                          <p className="text-[9px] text-gray-400 mt-1 leading-relaxed">{doc.description}</p>
                          <p className="text-[8px] text-gray-400 mt-1">{doc.size}</p>
                        </div>
                        <Button size="sm" className="h-8 text-[10px] px-3 bg-primary hover:bg-primary/90 gap-1 rounded-lg">
                          <Download className="w-3 h-3" /> Télécharger
                        </Button>
                      </div>
                    </motion.div>
                  ))}
            </div>
          </div>

          {/* ==================== CONTACT & PRISE DE RENDEZ-VOUS - AMÉLIORÉE ==================== */}
          <div className="bg-gradient-to-br from-primary via-primary to-red-600 text-white p-6 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-32 h-32 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/5 rounded-full translate-x-1/2 translate-y-1/2" />
            <div className="relative z-10">
              <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 text-[9px] mb-3 gap-1">
                <Calendar className="w-3 h-3" /> Disponible pour entretiens
              </Badge>
              <h3 className="text-xl font-bold mb-2">Prêt à Me Rencontrer ?</h3>
              <p className="text-[11px] text-white/80 mb-5">Planifiez un entretien directement depuis mon portfolio</p>

              <div className="flex flex-wrap gap-3 justify-center">
                {contact.calendlyUrl ? (
                  <a href={contact.calendlyUrl} target="_blank" rel="noopener noreferrer">
                    <Button className="h-9 px-5 bg-white text-primary hover:bg-white/90 rounded-full font-semibold gap-2 shadow-lg">
                      <Calendar className="w-4 h-4" /> Réserver un Appel
                    </Button>
                  </a>
                ) : (
                  <Button className="h-9 px-5 bg-white text-primary rounded-full font-semibold gap-2 shadow-lg opacity-50 cursor-not-allowed" disabled>
                    <Calendar className="w-4 h-4" /> Réserver un Appel
                  </Button>
                )}

                {contact.whatsapp ? (
                  <a href={getWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="h-9 px-5 bg-white/20 border-white/30 text-white hover:bg-white/30 rounded-full gap-2">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                      Message WhatsApp
                    </Button>
                  </a>
                ) : (
                  <Button variant="outline" className="h-9 px-5 bg-white/20 border-white/30 text-white rounded-full gap-2 opacity-50 cursor-not-allowed" disabled>
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    Message WhatsApp
                  </Button>
                )}
              </div>

              {contact.notificationEmail && (
                <p className="text-[9px] text-white/60 mt-4 flex items-center justify-center gap-1">
                  <Mail className="w-3 h-3" /> Notifications envoyées à <span className="font-semibold text-white">{contact.notificationEmail}</span>
                </p>
              )}
            </div>
          </div>

          {/* ==================== FOOTER ==================== */}
          <div className="bg-[hsl(215,25%,12%)] text-white p-5">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary to-red-500 rounded-full flex items-center justify-center text-[9px] font-bold shadow-lg">
                    {hero.name ? hero.name.split(" ").map((n) => n[0]).join("").slice(0, 3) : "SLP"}
                  </div>
                  <span className="text-[11px] font-semibold">{hero.name || "Votre Nom"}</span>
                </div>
                <p className="text-[8px] text-white/60 mb-3 leading-relaxed">
                  {hero.description || "Étudiant passionné transformant mes compétences en opportunités professionnelles."}
                </p>
                <div className="flex gap-2">
                  {[
                    { icon: Linkedin, show: !!contact.linkedin },
                    { icon: Mail, show: true },
                    { icon: MessageCircle, show: !!contact.whatsapp },
                    { icon: MapPin, show: true },
                  ].filter((s) => s.show).map((social, i) => (
                    <div key={i} className="w-6 h-6 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors cursor-pointer">
                      <social.icon className="w-3 h-3" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-right">
                <h4 className="text-[10px] font-semibold mb-2">Contact</h4>
                <div className="space-y-1.5">
                  {contact.email && <div className="text-[8px]"><span className="text-white/40">Email</span><p className="text-white/80">{contact.email}</p></div>}
                  {contact.phone && <div className="text-[8px]"><span className="text-white/40">Téléphone</span><p className="text-white/80">{contact.phone}</p></div>}
                  {contact.location && <div className="text-[8px]"><span className="text-white/40">Localisation</span><p className="text-white/80">{contact.location}</p></div>}
                </div>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-white/10 text-center">
              <p className="text-[7px] text-white/40">© {new Date().getFullYear()} {hero.name || "Votre Nom"}. Tous droits réservés.</p>
              <p className="text-[7px] text-white/40 mt-0.5">Développé par <span className="text-primary">PorteCV Premium</span></p>
            </div>
          </div>

          {viewMode === "mobile" && (
            <div className="bg-gray-900 h-5 flex items-center justify-center">
              <div className="w-20 h-1 bg-gray-700 rounded-full" />
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* Statistiques rapides en bas */}
      <div className="grid grid-cols-4 gap-2 mt-4">
        {[
          { label: "Skills", value: hero.skillsCount || 0, color: "text-primary" },
          { label: "Langues", value: languages.length || 0, color: "text-blue-500" },
          { label: "Exp.", value: experiences.length || 0, color: "text-green-500" },
          { label: "Docs", value: documents.length || 0, color: "text-orange-500" },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-muted/50 rounded-lg p-2 text-center hover:bg-muted transition-colors">
            <p className={`text-sm font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-[8px] text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};