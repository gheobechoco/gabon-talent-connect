import { useState, useEffect } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import { Flag } from "@/components/ui/flag";
import Footer from "@/components/layout/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTx } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { Search, ChevronDown, ChevronUp, X, CheckCircle2, Eye, Play, Globe, School, GraduationCap, Award, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { demoProfiles as sharedDemoProfiles } from "@/data/demoProfiles";

// Import des logos d'écoles
import SupComLogo from "@/assets/Ecole-img/Sup-Com-Logo.jpg";
import ESCOMLogo from "@/assets/Ecole-img/ES-COM-Logo.jpg";
import UOBLogo from "@/assets/Ecole-img/UOB-Logo.webp";
import SupManagementLogo from "@/assets/Ecole-img/SupManagement.png";
import ISTALogo from "@/assets/Ecole-img/ISTA-Logo.jpg";
import AUMLogo from "@/assets/Ecole-img/AUM-Logo.jpg";
import BBSLogo from "@/assets/Ecole-img/BBS-Logo.jpg";
import EMLogo from "@/assets/Ecole-img/EM-Gabon-Logo.jpg";
import ESGILogo from "@/assets/Ecole-img/ESGI-Logo.png";
import UPSLogo from "@/assets/Ecole-img/UPS-Logo.jpg";

const schoolLogos: Record<string, string> = {
  "ESTIC": ESGILogo, "INSG": UOBLogo, "SUP DE COM": SupComLogo,
  "IPM": SupManagementLogo, "ES-COM": ESCOMLogo, "UOB": UOBLogo,
  "ISTA": ISTALogo, "AUM": AUMLogo, "BBS": BBSLogo, "EM": EMLogo, "UPS": UPSLogo,
};

const partnerSchools = [
  { name: "SUP DE COM", logo: SupComLogo },
  { name: "ES-COM", logo: ESCOMLogo },
  { name: "UOB", logo: UOBLogo },
  { name: "SUP Management", logo: SupManagementLogo },
  { name: "ISTA", logo: ISTALogo },
  { name: "AUM Gabon", logo: AUMLogo },
  { name: "BBS", logo: BBSLogo },
  { name: "EM Gabon", logo: EMLogo },
  { name: "ESGI", logo: ESGILogo },
  { name: "UPS", logo: UPSLogo },
];

interface ProfileData {
  id: string;
  nom: string;
  filiere: string;
  stats: { competences: string; projets: string };
  score: number;
  certifie: boolean;
  photo: string;
  video: boolean;
  langues: { code: string; langue: string; niveau: string }[];
  experiences?: { titre: string; poste: string; periode: string; resultat: string }[];
  lien: string;
  level: string;
  ecole?: string;
  isReal?: boolean;
}

// Use the same identity and portrait as the linked public PorteCV.
const demoProfiles: ProfileData[] = sharedDemoProfiles.map((profile) => ({
  id: profile.id,
  nom: profile.name,
  filiere: profile.filiere,
  stats: { competences: `${profile.skills?.length || 0}+`, projets: `${profile.experiences.length}+` },
  score: profile.score,
  // Profil d'exemple : jamais présenté comme certifié
  certifie: false,
  photo: profile.photo,
  video: Boolean(profile.videoUrl),
  langues: profile.languages.map((language) => ({ code: language.code, langue: language.name, niveau: language.level })),
  lien: `/portecv/${profile.id}`,
  level: profile.level,
  ecole: profile.schoolName,
}));

const levels = ["Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2"];

const Top25 = () => {
  const tx = useTx();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("Tous");
  const [expandedLevels, setExpandedLevels] = useState<Record<string, boolean>>({ 
    "Licence 1": true, "Licence 2": false, "Licence 3": false, "Master 1": false, "Master 2": false 
  });
  const [allProfiles, setAllProfiles] = useState<ProfileData[]>(demoProfiles);
  const [loadingReal, setLoadingReal] = useState(true);

  // Fetch real published PorteCVs from Supabase
  useEffect(() => {
    const fetchPublishedPorteCVs = async () => {
      try {
        const { data: portecvs, error } = await supabase
          .from("portecv")
          .select(`
            id, title, summary, completion_percentage, student_id, status,
            students!inner (
              id, user_id, level, field_of_study, school_id,
              schools ( name, logo_url )
            )
          `)
          .eq("is_public", true)
          .eq("status", "published")
          .order("completion_percentage", { ascending: false })
          .limit(25);

        if (error) throw error;
        if (!portecvs || portecvs.length === 0) {
          setLoadingReal(false);
          return;
        }

        // Fetch profiles for these students
        const userIds = portecvs.map((p: any) => p.students.user_id);
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, first_name, last_name, avatar_url")
          .in("id", userIds);

        // Fetch skills counts
        const portecvIds = portecvs.map((p: any) => p.id);
        const { data: skillsCounts } = await supabase
          .from("portecv_skills")
          .select("portecv_id")
          .in("portecv_id", portecvIds);

        const { data: expCounts } = await supabase
          .from("portecv_experience")
          .select("portecv_id")
          .in("portecv_id", portecvIds);

        const { data: langData } = await supabase
          .from("portecv_languages")
          .select("portecv_id, name, level")
          .in("portecv_id", portecvIds);

        const profileMap = new Map((profiles || []).map((p: any) => [p.id, p]));
        const skillsMap = new Map<string, number>();
        const expMap = new Map<string, number>();

        (skillsCounts || []).forEach((s: any) => {
          skillsMap.set(s.portecv_id, (skillsMap.get(s.portecv_id) || 0) + 1);
        });
        (expCounts || []).forEach((e: any) => {
          expMap.set(e.portecv_id, (expMap.get(e.portecv_id) || 0) + 1);
        });

        const langsByPortecv = new Map<string, any[]>();
        (langData || []).forEach((l: any) => {
          if (!langsByPortecv.has(l.portecv_id)) langsByPortecv.set(l.portecv_id, []);
          langsByPortecv.get(l.portecv_id)!.push(l);
        });

        const realProfiles: ProfileData[] = portecvs.map((p: any) => {
          const student = p.students;
          const profile = profileMap.get(student.user_id) as any;
          const schoolName = student.schools?.name || "";
          const skills = skillsMap.get(p.id) || 0;
          const exps = expMap.get(p.id) || 0;
          const langs = langsByPortecv.get(p.id) || [];

          const nom = profile ? `${profile.first_name || ""} ${profile.last_name || ""}`.trim() : (p.title || "Étudiant");
          
          return {
            id: p.id,
            nom,
            filiere: student.field_of_study || p.title || "Non spécifié",
            stats: { competences: `${skills}+`, projets: `${exps}+` },
            score: p.completion_percentage || 0,
            // Pas de certification supposée : le badge « Publié » distingue ces profils réels
            certifie: false,
            photo: profile?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(nom)}&background=6366f1&color=fff&size=200`,
            video: false,
            langues: langs.map((l: any) => ({
              code: l.name.slice(0, 2).toUpperCase(),
              langue: l.name,
              niveau: l.level,
            })),
            lien: `/portecv/${student.id}`,
            level: student.level || "Non spécifié",
            ecole: schoolName,
            isReal: true,
          };
        });

        // Merge: real profiles first, then demo profiles (avoiding duplicates)
        const realIds = new Set(realProfiles.map(p => p.id));
        const merged = [
          ...realProfiles,
          ...demoProfiles.filter(p => !realIds.has(p.id)),
        ];
        setAllProfiles(merged);
      } catch (err) {
        console.error("Error fetching published PorteCVs:", err);
        toast({ title: tx("Chargement impossible", "Could not load"), description: tx("Les PorteCV publiés n'ont pas pu être chargés.", "Published PorteCVs could not be loaded."), variant: "destructive" });
      } finally {
        setLoadingReal(false);
      }
    };

    fetchPublishedPorteCVs();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chargement unique
  }, []);

  const toggleLevel = (level: string) => setExpandedLevels((p) => ({ ...p, [level]: !p[level] }));

  const filtered = allProfiles.filter((p) => {
    if (activeTab !== "Tous" && p.level !== activeTab) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return p.nom.toLowerCase().includes(q) || 
             p.filiere.toLowerCase().includes(q) ||
             p.ecole?.toLowerCase().includes(q) ||
             p.langues.some(l => l.langue.toLowerCase().includes(q));
    }
    return true;
  });

  const byLevel = levels.reduce((acc, l) => {
    acc[l] = filtered.filter((p) => p.level === l);
    return acc;
  }, {} as Record<string, ProfileData[]>);

  const tabs = [
    { label: "Tous", display: tx("Tous", "All"), count: filtered.length },
    ...levels.map((l) => ({ label: l, display: l, count: filtered.filter(p => p.level === l).length }))
  ];

  const renderCard = (p: ProfileData) => (
    <div key={p.id} className="bg-card rounded-lg border border-border overflow-hidden flex flex-col">
      <div className="p-4 flex-1">
        <div className="flex items-start gap-3">
          <div className="relative shrink-0">
            <div className="w-12 h-12 rounded-full overflow-hidden border border-border">
              <img src={p.photo} alt={p.nom} className="w-full h-full object-cover" loading="lazy" />
            </div>
            {p.video && (
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center ring-2 ring-card" title={tx("Vidéo de présentation", "Intro video")}>
                <Play className="w-2.5 h-2.5 fill-current" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-semibold text-foreground text-sm sm:text-base leading-tight truncate">{p.nom}</h3>
                <p className="text-sm text-muted-foreground truncate">{p.filiere}</p>
                {p.ecole && (
                  <div className="flex items-center gap-1.5 mt-1">
                    {schoolLogos[p.ecole] ? (
                      <img src={schoolLogos[p.ecole]} alt="" className="w-4 h-4 rounded object-contain" />
                    ) : (
                      <School className="w-3.5 h-3.5 text-muted-foreground" />
                    )}
                    <span className="text-xs text-muted-foreground truncate">{p.ecole}</span>
                  </div>
                )}
              </div>
              {!p.isReal ? (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 shrink-0 font-medium text-muted-foreground">
                  {tx("Exemple", "Sample")}
                </Badge>
              ) : p.certifie ? (
                <Badge variant="secondary" className="text-[10px] gap-1 px-1.5 py-0.5 shrink-0 font-medium">
                  <CheckCircle2 className="w-3 h-3" /> {tx("Certifié", "Certified")}
                </Badge>
              ) : (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0.5 shrink-0 font-medium">
                  {tx("Publié", "Published")}
                </Badge>
              )}
            </div>
            <div className="flex gap-2 mt-2 text-xs text-muted-foreground tabular-nums">
              <span>{p.stats.competences} {tx("compétences", "skills")}</span>
              <span aria-hidden="true">·</span>
              <span>{p.stats.projets} {tx("projets", "projects")}</span>
            </div>
          </div>
        </div>

        {/* Langues */}
        {p.langues.length > 0 && (
          <div className="mt-3">
            <p className="flex items-center gap-1.5 mb-1.5 text-xs font-medium text-muted-foreground">
              <Globe className="w-3.5 h-3.5" /> {tx("Langues", "Languages")}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {p.langues.slice(0, 3).map((l) => (
                <span key={l.code} className="flex items-center gap-1.5 text-xs bg-muted px-2 py-0.5 rounded-md">
                  <Flag code={l.code} />
                  <span className="text-muted-foreground hidden sm:inline">{l.niveau}</span>
                  <span className="text-muted-foreground sm:hidden">{l.langue}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="px-4 py-3 border-t border-border flex items-center justify-end">
        <Button asChild size="sm" variant="outline" className="min-h-11 sm:min-h-0">
          <Link to={p.lien}><Eye className="mr-1.5 h-4 w-4" />{tx("Voir le PorteCV", "View PorteCV")}</Link>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1">
        {/* En-tête */}
        <section className="border-b border-border py-8 sm:py-12">
          <div className="container mx-auto px-4">
            <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-primary">
              <Award className="w-4 h-4" /> {tx("PorteCV classés par niveau d'études", "PorteCVs by study level")}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
              {tx("Les 25 meilleurs PorteCV", "The top 25 PorteCVs")}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-xl">
              {tx("Les profils publics les plus complets, du Licence 1 au Master 2.", "The most complete public profiles, from first-year to master's level.")}
            </p>
          </div>
        </section>

        {/* Écoles partenaires */}
        <section className="py-6 border-b border-border">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <GraduationCap className="w-4 h-4 text-muted-foreground" />
                {tx("Écoles partenaires", "Partner schools")}
              </h2>
              <Link to="/ecoles-partenaires" className="text-sm text-primary hover:underline">
                {tx("Voir toutes", "See all")}
              </Link>
            </div>
            <ul className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {partnerSchools.map((school) => (
                <li key={school.name} className="flex-shrink-0 rounded-lg border border-border bg-card p-3 min-w-[104px]">
                  <div className="w-10 h-10 mx-auto mb-1.5 rounded-md overflow-hidden bg-white p-1">
                    <img src={school.logo} alt="" className="w-full h-full object-contain" />
                  </div>
                  <p className="text-xs font-medium text-foreground text-center truncate">{school.name}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Search + Tabs */}
        <div className="bg-card border-b border-border sticky top-14 sm:top-16 lg:top-20 z-40">
          <div className="container mx-auto px-4 py-3">
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)} 
                placeholder={tx("Rechercher par nom, filière, école…", "Search by name, field, school…")}
                aria-label={tx("Rechercher un profil", "Search profiles")}
                className="w-full h-10 pl-9 pr-10 rounded-md border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring text-sm" 
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  aria-label={tx("Effacer la recherche", "Clear search")}
                  className="absolute right-0 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-md hover:bg-muted"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              )}
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide" role="group" aria-label={tx("Filtrer par niveau", "Filter by level")}>
              {tabs.map((tab) => (
                <button
                  key={tab.label}
                  onClick={() => setActiveTab(tab.label)}
                  aria-pressed={activeTab === tab.label}
                  title={tx(`${tab.count} profil(s)`, `${tab.count} profile(s)`)}
                  className={`shrink-0 h-8 px-3 rounded-md border text-xs font-medium transition-colors ${
                    activeTab === tab.label 
                      ? "border-primary bg-primary text-primary-foreground" 
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.display}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading indicator for real data */}
        {loadingReal && (
          <div className="flex items-center justify-center py-4 gap-2 text-sm text-muted-foreground" role="status">
            <Loader2 className="w-4 h-4 animate-spin" />
            {tx("Chargement des PorteCV publiés…", "Loading published PorteCVs…")}
          </div>
        )}

        {/* Content */}
        <MotionConfig reducedMotion="user">
        <div className="container mx-auto px-4 py-6">
          {activeTab === "Tous" ? (
            levels.map((level) => {
              const profiles = byLevel[level];
              if (!profiles || profiles.length === 0) return null;
              const isOpen = expandedLevels[level];
              return (
                <div key={level} className="mb-4">
                  <button
                    onClick={() => toggleLevel(level)}
                    aria-expanded={isOpen}
                    className="w-full min-h-11 flex items-center justify-between px-4 py-3 bg-card rounded-lg border border-border mb-3 hover:bg-muted/50 transition-colors"
                  >
                    <span className="flex items-center gap-2 font-semibold text-foreground text-sm sm:text-base">
                      <GraduationCap className="w-4 h-4 text-muted-foreground" />
                      {level}
                      <span className="text-xs font-normal text-muted-foreground tabular-nums">· {tx(`${profiles.length} profil${profiles.length > 1 ? "s" : ""}`, `${profiles.length} profile${profiles.length > 1 ? "s" : ""}`)}</span>
                    </span>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 400, damping: 40 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                          {profiles.map((p) => renderCard(p))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {filtered.map((p) => renderCard(p))}
            </div>
          )}
          
          {filtered.length === 0 && (
            <div className="text-center py-12">
              <Search className="w-5 h-5 mx-auto mb-3 text-muted-foreground" />
              <h2 className="text-base font-semibold text-foreground mb-1">{tx("Aucun résultat", "No results")}</h2>
              <p className="text-sm text-muted-foreground mb-4">{tx("Essayez un autre mot ou un autre niveau.", "Try another word or level.")}</p>
              <Button size="sm" variant="outline" onClick={() => { setSearchQuery(""); setActiveTab("Tous"); }}>
                {tx("Effacer les filtres", "Clear filters")}
              </Button>
            </div>
          )}
        </div>
        </MotionConfig>
      </main>
      <Footer />
    </div>
  );
};

export default Top25;
