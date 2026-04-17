import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Badge } from "@/components/ui/badge";
import { Search, Star, ChevronDown, ChevronUp, X, CheckCircle2, Eye, Play, Globe, School, GraduationCap, Award, Users, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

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
  { name: "SUP DE COM", logo: SupComLogo, students: 45 },
  { name: "ES-COM", logo: ESCOMLogo, students: 38 },
  { name: "UOB", logo: UOBLogo, students: 120 },
  { name: "SUP Management", logo: SupManagementLogo, students: 32 },
  { name: "ISTA", logo: ISTALogo, students: 28 },
  { name: "AUM Gabon", logo: AUMLogo, students: 22 },
  { name: "BBS", logo: BBSLogo, students: 18 },
  { name: "EM Gabon", logo: EMLogo, students: 15 },
  { name: "ESGI", logo: ESGILogo, students: 42 },
  { name: "UPS", logo: UPSLogo, students: 35 },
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

// Hardcoded demo profiles
const demoProfiles: ProfileData[] = [
  { id: "sergent-lazare", nom: "Sergent Lazare", filiere: "Génie Civil", stats: { competences: "3+", projets: "12+" }, score: 98, certifie: true, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }, { code: "GB", langue: "Anglais", niveau: "B2 - Intérim." }], lien: "/portecv/sergent-lazare", level: "Licence 1", ecole: "ESTIC" },
  { id: "jeremie-bonheur", nom: "Jérémie Bonheur", filiere: "Économie Appliquée", stats: { competences: "3+", projets: "10+" }, score: 95, certifie: true, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }, { code: "GB", langue: "Anglais", niveau: "C1 - Avancé" }], lien: "/portecv/jeremie-bonheur", level: "Licence 1", ecole: "INSG" },
  { id: "fredericka-mouelet", nom: "Fredericka MOUELET", filiere: "Marketing Digital", stats: { competences: "3+", projets: "8+" }, score: 82, certifie: true, photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/fredericka-mouelet", level: "Licence 1", ecole: "SUP DE COM" },
  { id: "bricia-ekomi", nom: "Bricia Ekomi", filiere: "Droit des Affaires", stats: { competences: "4+", projets: "7+" }, score: 89, certifie: true, photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }, { code: "GB", langue: "Anglais", niveau: "C1 - Avancé" }], lien: "/portecv/bricia-ekomi", level: "Licence 1", ecole: "SUP DE COM" },
  { id: "pierre-mba", nom: "Pierre Mba", filiere: "Gestion", stats: { competences: "3+", projets: "6+" }, score: 84, certifie: true, photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/pierre-mba", level: "Licence 1", ecole: "IPM" },
  { id: "ange-mboumba", nom: "Ange Mboumba", filiere: "Marketing Digital", stats: { competences: "4+", projets: "8+" }, score: 91, certifie: true, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/ange-mboumba", level: "Licence 2", ecole: "SUP DE COM" },
  { id: "yannick-ndong", nom: "Yannick Ndong", filiere: "Réseaux & Télécoms", stats: { competences: "3+", projets: "5+" }, score: 88, certifie: true, photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/yannick-ndong", level: "Licence 2", ecole: "ESTIC" },
  { id: "prisca-obiang", nom: "Prisca Obiang", filiere: "Communication", stats: { competences: "3+", projets: "6+" }, score: 86, certifie: true, photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/prisca-obiang", level: "Licence 2", ecole: "INSG" },
  { id: "arnaud-mba", nom: "Arnaud Mba", filiere: "Comptabilité", stats: { competences: "3+", projets: "4+" }, score: 83, certifie: true, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/arnaud-mba", level: "Licence 2", ecole: "IPM" },
  { id: "melanie-nguema", nom: "Mélanie Nguema", filiere: "Ressources Humaines", stats: { competences: "3+", projets: "5+" }, score: 82, certifie: true, photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/melanie-nguema", level: "Licence 2", ecole: "INSG" },
  { id: "steeve-moussavou", nom: "Steeve Moussavou", filiere: "Informatique", stats: { competences: "5+", projets: "10+" }, score: 94, certifie: true, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }, { code: "GB", langue: "Anglais", niveau: "C1 - Avancé" }], lien: "/portecv/steeve-moussavou", level: "Licence 3", ecole: "ESTIC" },
  { id: "sandra-moussodji", nom: "Sandra Moussodji", filiere: "Marketing", stats: { competences: "4+", projets: "8+" }, score: 90, certifie: true, photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }, { code: "GB", langue: "Anglais", niveau: "C1 - Avancé" }], lien: "/portecv/sandra-moussodji", level: "Licence 3", ecole: "SUP DE COM" },
  { id: "ghislain-maganga", nom: "Ghislain Maganga", filiere: "Gestion", stats: { competences: "3+", projets: "7+" }, score: 85, certifie: true, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/ghislain-maganga", level: "Licence 3", ecole: "INSG" },
  { id: "charlene-bourdes", nom: "Charlène Bourdes", filiere: "Droit & RH", stats: { competences: "3+", projets: "6+" }, score: 78, certifie: true, photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/charlene-bourdes", level: "Licence 3", ecole: "SUP DE COM" },
  { id: "franck-mihindou", nom: "Franck Mihindou", filiere: "Commerce", stats: { competences: "3+", projets: "5+" }, score: 81, certifie: true, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/franck-mihindou", level: "Licence 3", ecole: "IPM" },
  { id: "jordan-mouity", nom: "Jordan Mouity", filiere: "Finance", stats: { competences: "4+", projets: "6+" }, score: 92, certifie: true, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }, { code: "GB", langue: "Anglais", niveau: "C1 - Avancé" }], lien: "/portecv/jordan-mouity", level: "Master 1", ecole: "INSG" },
  { id: "laetitia-ngoua", nom: "Laetitia Ngoua", filiere: "Marketing", stats: { competences: "4+", projets: "7+" }, score: 89, certifie: true, photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/laetitia-ngoua", level: "Master 1", ecole: "SUP DE COM" },
  { id: "ulrich-momba", nom: "Ulrich Momba", filiere: "Logistique", stats: { competences: "3+", projets: "5+" }, score: 85, certifie: true, photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/ulrich-momba", level: "Master 1", ecole: "IPM" },
  { id: "dorcas-moussavou", nom: "Dorcas Moussavou", filiere: "Management", stats: { competences: "4+", projets: "8+" }, score: 94, certifie: true, photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }, { code: "GB", langue: "Anglais", niveau: "C1 - Avancé" }], lien: "/portecv/dorcas-moussavou", level: "Master 1", ecole: "ESTIC" },
  { id: "kevin-meye", nom: "Kevin Meye", filiere: "Ingénierie", stats: { competences: "4+", projets: "6+" }, score: 87, certifie: true, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/kevin-meye", level: "Master 1", ecole: "ESTIC" },
  { id: "geoff-mouelet", nom: "Geoff MOUELET", filiere: "Développement Web", stats: { competences: "5+", projets: "12+" }, score: 94, certifie: true, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }, { code: "GB", langue: "Anglais", niveau: "C1 - Avancé" }], lien: "/portecv/geoff-mouelet", level: "Master 2", ecole: "ESTIC" },
  { id: "rilogue-barre", nom: "Rilogue Barre Innivha", filiere: "Marketing Digital", stats: { competences: "4+", projets: "10+" }, score: 92, certifie: true, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }, { code: "GB", langue: "Anglais", niveau: "C1 - Avancé" }], lien: "/portecv/rilogue-barre", level: "Master 2", ecole: "SUP DE COM" },
  { id: "souvi-diponne", nom: "Souvi Diponne", filiere: "Finance", stats: { competences: "4+", projets: "8+" }, score: 91, certifie: true, photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }, { code: "GB", langue: "Anglais", niveau: "C1 - Avancé" }], lien: "/portecv/souvi-diponne", level: "Master 2", ecole: "INSG" },
  { id: "ellang-meza", nom: "Ellang Meza Brice", filiere: "Génie Civil", stats: { competences: "3+", projets: "7+" }, score: 88, certifie: true, photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/ellang-meza", level: "Master 2", ecole: "IPM" },
  { id: "ogoula-malory", nom: "Ogoula Malory", filiere: "Commerce International", stats: { competences: "3+", projets: "6+" }, score: 86, certifie: true, photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200", video: true, langues: [{ code: "FR", langue: "Français", niveau: "C2 - Natif" }], lien: "/portecv/ogoula-malory", level: "Master 2", ecole: "SUP DE COM" },
];

const levels = ["Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2"];

const getFlagEmoji = (code: string) => {
  const flags: Record<string, string> = { FR: "🇫🇷", GB: "🇬🇧", ES: "🇪🇸", DE: "🇩🇪" };
  return flags[code] || "🌐";
};

const getScoreColor = (s: number) => {
  if (s >= 90) return "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400";
  if (s >= 80) return "text-blue-600 bg-blue-50 dark:bg-blue-950/50 dark:text-blue-400";
  return "text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400";
};

const Top25 = () => {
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
            certifie: true,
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
      } finally {
        setLoadingReal(false);
      }
    };

    fetchPublishedPorteCVs();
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
    { label: "Tous", count: filtered.length },
    ...levels.map((l) => ({ label: l, count: filtered.filter(p => p.level === l).length }))
  ];

  const renderCard = (p: ProfileData, i: number) => (
    <motion.div
      key={p.id}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: i * 0.06 }}
      whileHover={{ y: -4 }}
      className="bg-card rounded-2xl shadow-md hover:shadow-xl transition-all border border-border overflow-hidden group"
    >
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="relative shrink-0">
            <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-full overflow-hidden border-[3px] ${p.certifie ? 'border-accent ring-2 ring-accent/30' : 'border-card'} shadow-md`}>
              <img src={p.photo} alt={p.nom} className="w-full h-full object-cover" />
            </div>
            {p.video && (
              <div className="absolute -bottom-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg">
                <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" />
              </div>
            )}
            {p.isReal && (
              <div className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg" title="PorteCV publié">
                <CheckCircle2 className="w-3 h-3" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-1 sm:gap-2">
              <div className="min-w-0">
                <h3 className="font-bold text-foreground text-sm sm:text-base leading-tight group-hover:text-primary transition-colors truncate">{p.nom}</h3>
                <p className="text-xs sm:text-sm text-primary font-medium truncate">{p.filiere}</p>
                {p.ecole && (
                  <div className="flex items-center gap-1.5 mt-0.5 sm:mt-1">
                    {schoolLogos[p.ecole] ? (
                      <img src={schoolLogos[p.ecole]} alt={p.ecole} className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded object-contain" />
                    ) : (
                      <School className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-muted-foreground" />
                    )}
                    <span className="text-[10px] sm:text-xs text-muted-foreground truncate">{p.ecole}</span>
                  </div>
                )}
              </div>
              {p.certifie && (
                <Badge className="bg-accent text-accent-foreground border-0 text-[9px] sm:text-[10px] gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 rounded-full shrink-0 shadow-sm">
                  <CheckCircle2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> Certifié
                </Badge>
              )}
            </div>
            <div className="flex gap-1.5 sm:gap-2 mt-1.5 sm:mt-2 text-[10px] sm:text-[11px] text-muted-foreground">
              <span className="bg-muted px-1.5 sm:px-2 py-0.5 rounded-lg">{p.stats.competences} compétences</span>
              <span className="bg-muted px-1.5 sm:px-2 py-0.5 rounded-lg">{p.stats.projets} projets</span>
            </div>
          </div>
        </div>

        {/* Langues */}
        <div className="mt-3 sm:mt-4">
          <div className="flex items-center gap-1.5 mb-1.5 sm:mb-2">
            <Globe className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-muted-foreground" />
            <span className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Langues</span>
          </div>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {p.langues.slice(0, 3).map((l) => (
              <span key={l.code} className="flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs bg-muted px-2 py-0.5 sm:py-1 rounded-lg">
                <span>{getFlagEmoji(l.code)}</span>
                <span className="text-muted-foreground hidden sm:inline">{l.niveau}</span>
                <span className="text-muted-foreground sm:hidden">{l.langue}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 sm:px-5 pb-3 sm:pb-4 pt-2 border-t border-border flex items-center justify-between">
        <span className={`text-xs sm:text-sm font-bold px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full ${getScoreColor(p.score)}`}>{p.score}%</span>
        <Link to={p.lien}>
          <button className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-primary text-primary-foreground text-[10px] sm:text-xs font-medium hover:bg-primary/90 transition-colors flex items-center gap-1 sm:gap-1.5 shadow-sm">
            <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> Voir PorteCV
          </button>
        </Link>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="gradient-hero text-primary-foreground py-8 sm:py-12 md:py-16">
          <div className="container mx-auto px-4 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="inline-flex items-center gap-2 bg-accent/20 text-accent px-3 sm:px-4 py-1.5 rounded-full text-xs font-semibold mb-3 sm:mb-4">
                <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                PorteCVs certifiés par niveau
              </div>
              <h1 className="font-display text-2xl sm:text-3xl md:text-5xl font-bold mb-3 sm:mb-4">
                Les <span className="text-accent">25</span> Meilleurs PorteCV
              </h1>
              <p className="text-xs sm:text-sm md:text-base text-primary-foreground/80 max-w-xl mx-auto">
                Découvrez les talents les plus prometteurs du Gabon, certifiés par leurs écoles partenaires
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
              className="flex justify-center gap-4 sm:gap-6 md:gap-12 mt-6 sm:mt-8"
            >
              {[{ val: "25", lbl: "Talents" }, { val: "10+", lbl: "Écoles" }, { val: "100%", lbl: "Certifiés" }].map(s => (
                <div key={s.lbl} className="text-center">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-accent">{s.val}</div>
                  <div className="text-[10px] sm:text-xs text-primary-foreground/70">{s.lbl}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Écoles Partenaires */}
        <section className="py-6 sm:py-8 bg-card border-b border-border">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-4 sm:mb-5">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                <h2 className="text-xs sm:text-sm font-semibold text-foreground">Écoles Partenaires</h2>
              </div>
              <Link to="/ecoles-partenaires" className="text-[10px] sm:text-xs text-primary hover:underline">
                Voir toutes →
              </Link>
            </div>
            <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 scrollbar-hide">
              {partnerSchools.map((school, index) => (
                <motion.div
                  key={school.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ y: -4, scale: 1.02 }}
                  className="flex-shrink-0 bg-muted/50 rounded-xl p-3 sm:p-4 border border-border hover:border-primary/30 hover:shadow-md transition-all cursor-pointer group min-w-[100px] sm:min-w-[140px]"
                >
                  <div className="w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-1.5 sm:mb-2 rounded-lg overflow-hidden bg-white p-1 sm:p-1.5 shadow-sm group-hover:shadow-md transition-shadow">
                    <img src={school.logo} alt={school.name} className="w-full h-full object-contain" />
                  </div>
                  <p className="text-[10px] sm:text-xs font-medium text-foreground text-center truncate">{school.name}</p>
                  <div className="flex items-center justify-center gap-1 mt-0.5 sm:mt-1">
                    <Users className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-muted-foreground" />
                    <span className="text-[8px] sm:text-[10px] text-muted-foreground">{school.students}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Loading indicator for real data */}
        {loadingReal && (
          <div className="flex items-center justify-center py-4 gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            Chargement des PorteCV publiés...
          </div>
        )}

        {/* Search + Tabs */}
        <div className="bg-card border-b border-border sticky top-14 sm:top-16 lg:top-20 z-40">
          <div className="container mx-auto px-4 py-2.5 sm:py-3">
            <div className="relative mb-2.5 sm:mb-3">
              <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground" />
              <input 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)} 
                placeholder="Rechercher par nom, filière, école..." 
                className="w-full h-9 sm:h-11 pl-9 sm:pl-11 pr-8 sm:pr-10 rounded-full border border-border bg-muted/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 text-xs sm:text-sm" 
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 hover:bg-muted rounded-full p-0.5 sm:p-1">
                  <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground" />
                </button>
              )}
            </div>
            <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {tabs.map((tab) => (
                <button
                  key={tab.label}
                  onClick={() => setActiveTab(tab.label)}
                  className={`shrink-0 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[10px] sm:text-xs font-semibold transition-all ${
                    activeTab === tab.label 
                      ? "bg-primary text-primary-foreground shadow-md" 
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {tab.label} <span className="opacity-70">({tab.count})</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="container mx-auto px-4 py-4 sm:py-6">
          {activeTab === "Tous" ? (
            levels.map((level) => {
              const profiles = byLevel[level];
              if (!profiles || profiles.length === 0) return null;
              const isOpen = expandedLevels[level];
              return (
                <div key={level} className="mb-4 sm:mb-6">
                  <button
                    onClick={() => toggleLevel(level)}
                    className="w-full flex items-center justify-between p-3 sm:p-4 bg-card rounded-xl border border-border mb-2 sm:mb-3 hover:bg-muted/50 transition-colors shadow-sm"
                  >
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                      </div>
                      <span className="font-semibold text-foreground text-sm sm:text-base">
                        {level} <span className="text-muted-foreground font-normal">({profiles.length})</span>
                      </span>
                    </div>
                    <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors ${isOpen ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                      {isOpen ? <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5" /> : <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />}
                    </div>
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
                          {profiles.map((p, i) => renderCard(p, i))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {filtered.map((p, i) => renderCard(p, i))}
            </div>
          )}
          
          {filtered.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12 sm:py-16">
              <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 rounded-full bg-muted flex items-center justify-center">
                <Search className="w-6 h-6 sm:w-8 sm:h-8 text-muted-foreground" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-foreground mb-2">Aucun résultat</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">Essayez de modifier votre recherche ou vos filtres</p>
            </motion.div>
          )}
        </div>

        {/* Floating comparison */}
        <motion.div 
          initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}
          className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-50"
        >
          <button className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-full px-4 sm:px-6 py-2.5 sm:py-3 shadow-xl font-semibold flex items-center gap-2 text-xs sm:text-sm hover:scale-105 transition-transform">
            <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Lancer la comparaison
          </button>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default Top25;
