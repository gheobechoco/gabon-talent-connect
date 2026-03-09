import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, MapPin, Briefcase, ChevronDown, TrendingUp, Zap,
  UserPlus, FileText, Send, Clock, Star, ArrowRight, Plus,
  GraduationCap, Building2, Eye, Sparkles, X, ThumbsUp,
  Trophy, Heart, Lightbulb, User, Loader2
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

interface SearchBarProps {
  variant?: "hero" | "default";
}

interface Suggestion {
  icon: React.ReactNode;
  label: string;
  type: "popular" | "action" | "contextual";
  badge?: string;
  badgeColor?: string;
}

// ── Live search result types ──
interface LiveStudent {
  id: string;
  name: string;
  photo: string | null;
  field: string | null;
  level: string | null;
  school: string | null;
  score: number;
}

interface LiveCompany {
  id: string;
  name: string;
  logo: string | null;
  sector: string | null;
  city: string | null;
}

interface LiveJob {
  id: string;
  title: string;
  company: string;
  logo: string | null;
  location: string | null;
  contract: string | null;
}

// ── Indexed student catalog (platform data) ──
const studentCatalog: LiveStudent[] = [
  { id: "1", name: "Marie Ndong", photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=80", field: "Informatique", level: "Master 2", school: "ESTIC", score: 99 },
  { id: "2", name: "Geoff Mouelet", photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80", field: "Développement Web", level: "Master 2", school: "ESTIC", score: 97 },
  { id: "3", name: "Sandra Moussodji", photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80", field: "Marketing Digital", level: "Licence 3", school: "SUP DE COM", score: 96 },
  { id: "4", name: "Rilogue Barre", photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80", field: "Marketing", level: "Master 2", school: "SUP DE COM", score: 96 },
  { id: "5", name: "Jérémie Bonheur", photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80", field: "Économie", level: "Licence 1", school: "INSG", score: 95 },
  { id: "6", name: "Jordan Mouity", photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80", field: "Finance", level: "Master 1", school: "INSG", score: 95 },
  { id: "7", name: "Steeve Moussavou", photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80", field: "Informatique", level: "Licence 3", school: "ESTIC", score: 97 },
  { id: "8", name: "Souvi Diponne", photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=80", field: "Finance", level: "Master 2", school: "INSG", score: 94 },
  { id: "9", name: "Ange Mboumba", photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80", field: "Marketing", level: "Licence 2", school: "SUP DE COM", score: 94 },
  { id: "10", name: "Fredericka Mouelet", photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80", field: "Marketing", level: "Licence 1", school: "SUP DE COM", score: 92 },
  { id: "11", name: "Laetitia Ngoua", photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=80", field: "Marketing", level: "Master 1", school: "SUP DE COM", score: 92 },
  { id: "12", name: "Yannick Ndong", photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=80", field: "Réseaux", level: "Licence 2", school: "ESTIC", score: 91 },
  { id: "13", name: "Ellang Meza", photo: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=80", field: "Génie Civil", level: "Master 2", school: "IPM", score: 91 },
  { id: "14", name: "Ghislain Maganga", photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80", field: "Gestion", level: "Licence 3", school: "INSG", score: 90 },
  { id: "15", name: "Bricia Ekomi", photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=80", field: "Droit", level: "Licence 1", school: "SUP DE COM", score: 89 },
];

const companyCatalog: LiveCompany[] = [
  { id: "c1", name: "Total Energies Gabon", logo: null, sector: "Pétrole & Gaz", city: "Libreville" },
  { id: "c2", name: "SOGARA", logo: null, sector: "Raffinage", city: "Port-Gentil" },
  { id: "c3", name: "Air France Gabon", logo: null, sector: "Transport aérien", city: "Libreville" },
  { id: "c4", name: "Assala Energy", logo: null, sector: "Pétrole & Gaz", city: "Port-Gentil" },
  { id: "c5", name: "Ortec Group Gabon", logo: null, sector: "Ingénierie", city: "Libreville" },
  { id: "c6", name: "Gabon Oil Company", logo: null, sector: "Pétrole & Gaz", city: "Libreville" },
  { id: "c7", name: "Afrijet Business Service", logo: null, sector: "Aviation", city: "Libreville" },
  { id: "c8", name: "Gabonaise de Chimie", logo: null, sector: "Chimie industrielle", city: "Libreville" },
  { id: "c9", name: "SPE Gabon", logo: null, sector: "Énergie", city: "Libreville" },
  { id: "c10", name: "BGFIBank Gabon", logo: null, sector: "Banque & Finance", city: "Libreville" },
  { id: "c11", name: "Ciments du Gabon", logo: null, sector: "BTP, Construction", city: "Libreville" },
  { id: "c12", name: "Olam Gabon", logo: null, sector: "Agro-industrie", city: "Libreville" },
];

const SearchBar = ({ variant = "default" }: SearchBarProps) => {
  const [keyword, setKeyword] = useState("");
  const [region, setRegion] = useState("");
  const [secteur, setSecteur] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [liveStudents, setLiveStudents] = useState<LiveStudent[]>([]);
  const [liveCompanies, setLiveCompanies] = useState<LiveCompany[]>([]);
  const [liveJobs, setLiveJobs] = useState<LiveJob[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();
  const { user, primaryRole } = useAuth();
  const navigate = useNavigate();

  const regions = [
    "Toutes les régions", "Libreville", "Port-Gentil",
    "Franceville", "Oyem", "Moanda", "Lambaréné",
  ];

  const secteurs = [
    "Tous les secteurs", "Informatique, IT", "Commercial, vente",
    "Finance, comptabilité", "Management", "Marketing", "BTP, Construction",
  ];

  // ── Live search logic ──
  const performSearch = useCallback(async (query: string) => {
    const q = query.toLowerCase().trim();
    if (q.length < 2) {
      setLiveStudents([]);
      setLiveCompanies([]);
      setLiveJobs([]);
      return;
    }

    setIsSearching(true);

    // Local catalog search (instant)
    const matchedStudents = studentCatalog
      .filter(s =>
        s.name.toLowerCase().includes(q) ||
        (s.field && s.field.toLowerCase().includes(q)) ||
        (s.school && s.school.toLowerCase().includes(q)) ||
        (s.level && s.level.toLowerCase().includes(q))
      )
      .slice(0, 4);

    const matchedCompanies = companyCatalog
      .filter(c =>
        c.name.toLowerCase().includes(q) ||
        (c.sector && c.sector.toLowerCase().includes(q)) ||
        (c.city && c.city.toLowerCase().includes(q))
      )
      .slice(0, 3);

    setLiveStudents(matchedStudents);
    setLiveCompanies(matchedCompanies);

    // Supabase: search active job postings
    try {
      const { data: jobs } = await supabase
        .from("job_postings")
        .select("id, title, location, contract_type, company_id, companies(name, logo_url)")
        .eq("status", "active")
        .or(`title.ilike.%${q}%,location.ilike.%${q}%`)
        .limit(3);

      if (jobs) {
        setLiveJobs(jobs.map((j: any) => ({
          id: j.id,
          title: j.title,
          company: j.companies?.name || "Entreprise",
          logo: j.companies?.logo_url || null,
          location: j.location,
          contract: j.contract_type,
        })));
      }
    } catch {
      // Silently fail for jobs
    }

    setIsSearching(false);
  }, []);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => performSearch(keyword), 200);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [keyword, performSearch]);

  const hasLiveResults = liveStudents.length > 0 || liveCompanies.length > 0 || liveJobs.length > 0;
  const isTyping = keyword.trim().length >= 2;

  // Popular searches
  const popularSearches: Suggestion[] = [
    { icon: <TrendingUp className="w-4 h-4" />, label: "Développeur Full-Stack", type: "popular", badge: "🔥 Tendance" },
    { icon: <TrendingUp className="w-4 h-4" />, label: "Marketing Digital", type: "popular", badge: "+45%" },
    { icon: <TrendingUp className="w-4 h-4" />, label: "Chef de projet IT", type: "popular" },
    { icon: <Star className="w-4 h-4" />, label: "Finance & Comptabilité", type: "popular" },
    { icon: <Star className="w-4 h-4" />, label: "Ingénieur Pétrole & Gaz", type: "popular", badge: "Top" },
  ];

  // Quick actions
  const quickActions: Suggestion[] = useMemo(() => {
    if (primaryRole === "recruiter") {
      return [
        { icon: <Plus className="w-4 h-4" />, label: "Publier une offre d'emploi", type: "action", badge: "Action", badgeColor: "bg-primary/10 text-primary" },
        { icon: <UserPlus className="w-4 h-4" />, label: "Inviter un candidat", type: "action", badge: "Rapide" },
        { icon: <Eye className="w-4 h-4" />, label: "Voir la CVthèque", type: "action" },
        { icon: <FileText className="w-4 h-4" />, label: "Mes offres actives", type: "action" },
      ];
    }
    if (primaryRole === "student") {
      return [
        { icon: <FileText className="w-4 h-4" />, label: "Créer mon PorteCV", type: "action", badge: "Action", badgeColor: "bg-primary/10 text-primary" },
        { icon: <Send className="w-4 h-4" />, label: "Postuler à une offre", type: "action", badge: "Rapide" },
        { icon: <GraduationCap className="w-4 h-4" />, label: "Demander une certification", type: "action" },
        { icon: <Eye className="w-4 h-4" />, label: "Voir mes candidatures", type: "action" },
      ];
    }
    if (primaryRole === "school") {
      return [
        { icon: <UserPlus className="w-4 h-4" />, label: "Ajouter un étudiant", type: "action", badge: "Action", badgeColor: "bg-primary/10 text-primary" },
        { icon: <FileText className="w-4 h-4" />, label: "Valider une certification", type: "action", badge: "Rapide" },
        { icon: <Eye className="w-4 h-4" />, label: "Voir mes étudiants", type: "action" },
      ];
    }
    return [
      { icon: <FileText className="w-4 h-4" />, label: "Créer mon PorteCV", type: "action", badge: "Nouveau", badgeColor: "bg-accent/20 text-accent-foreground" },
      { icon: <Briefcase className="w-4 h-4" />, label: "Explorer les offres", type: "action" },
      { icon: <Building2 className="w-4 h-4" />, label: "Espace Recruteur", type: "action" },
      { icon: <GraduationCap className="w-4 h-4" />, label: "Espace École", type: "action" },
    ];
  }, [primaryRole]);

  // Contextual action suggestions
  const contextualSuggestions: Suggestion[] = useMemo(() => {
    const q = keyword.toLowerCase().trim();
    if (!q) return [];
    const map: Record<string, Suggestion[]> = {
      "ajout": [
        { icon: <Plus className="w-4 h-4" />, label: "Ajouter une expérience", type: "contextual", badge: "PorteCV" },
        { icon: <Plus className="w-4 h-4" />, label: "Ajouter une compétence", type: "contextual", badge: "PorteCV" },
        { icon: <UserPlus className="w-4 h-4" />, label: "Ajouter un étudiant", type: "contextual", badge: "École" },
      ],
      "invit": [
        { icon: <Send className="w-4 h-4" />, label: "Inviter un candidat à postuler", type: "contextual", badge: "Recruteur" },
        { icon: <UserPlus className="w-4 h-4" />, label: "Inviter un collègue recruteur", type: "contextual" },
      ],
      "publi": [
        { icon: <Plus className="w-4 h-4" />, label: "Publier une offre d'emploi", type: "contextual", badge: "Offre" },
        { icon: <FileText className="w-4 h-4" />, label: "Publier mon PorteCV", type: "contextual", badge: "Profil" },
      ],
      "certif": [
        { icon: <Sparkles className="w-4 h-4" />, label: "Demander une certification", type: "contextual", badge: "Étudiant" },
        { icon: <FileText className="w-4 h-4" />, label: "Valider une certification", type: "contextual", badge: "École" },
      ],
      "cv": [
        { icon: <FileText className="w-4 h-4" />, label: "Créer mon PorteCV", type: "contextual", badge: "Action" },
        { icon: <Eye className="w-4 h-4" />, label: "Parcourir la CVthèque", type: "contextual", badge: "Recherche" },
      ],
      "offre": [
        { icon: <Briefcase className="w-4 h-4" />, label: "Voir toutes les offres d'emploi", type: "contextual", badge: "Jobs" },
        { icon: <Plus className="w-4 h-4" />, label: "Publier une nouvelle offre", type: "contextual", badge: "Recruteur" },
      ],
      "stage": [
        { icon: <Briefcase className="w-4 h-4" />, label: "Stages disponibles à Libreville", type: "contextual", badge: "Stage" },
        { icon: <Briefcase className="w-4 h-4" />, label: "Stages en informatique", type: "contextual", badge: "IT" },
      ],
    };
    const results: Suggestion[] = [];
    for (const [key, suggestions] of Object.entries(map)) {
      if (q.includes(key)) results.push(...suggestions);
    }
    return results.slice(0, 3);
  }, [keyword]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSuggestionClick = (label: string) => {
    setKeyword(label);
    setIsFocused(false);
    inputRef.current?.blur();
  };

  const handleStudentClick = (student: LiveStudent) => {
    setIsFocused(false);
    navigate(`/portecv/${student.name.toLowerCase().replace(/\s+/g, "-")}`);
  };

  const handleCompanyClick = (company: LiveCompany) => {
    setIsFocused(false);
    // Navigate or set search
    setKeyword(company.name);
  };

  const handleJobClick = (job: LiveJob) => {
    setIsFocused(false);
    navigate(`/jobs`);
  };

  const showDropdown = isFocused;
  const isHero = variant === "hero";
  const displaySuggestions = keyword.trim() ? contextualSuggestions : [];

  // Highlight matching text
  const Highlight = ({ text, query }: { text: string; query: string }) => {
    if (!query || query.length < 2) return <>{text}</>;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return <>{text}</>;
    return (
      <>
        {text.slice(0, idx)}
        <span className="text-primary font-semibold">{text.slice(idx, idx + query.length)}</span>
        {text.slice(idx + query.length)}
      </>
    );
  };

  return (
    <div
      ref={containerRef}
      className={`relative ${isHero ? "bg-primary rounded-2xl p-6 lg:p-8 shadow-burgundy" : "bg-card rounded-xl p-4 border border-border shadow-md"}`}
    >
      {isHero && (
        <h2 className="text-primary-foreground font-display text-xl lg:text-2xl font-semibold mb-6 text-center">
          Trouvez votre futur talent parmi nos profils certifiés
        </h2>
      )}

      <div className="flex flex-col lg:flex-row gap-4">
        {/* Keyword input */}
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Rechercher un talent, une entreprise, une offre..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onFocus={() => setIsFocused(true)}
            className="w-full h-12 pl-12 pr-10 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent transition-shadow"
          />
          {keyword ? (
            <button
              onClick={() => { setKeyword(""); inputRef.current?.focus(); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted transition-colors"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          ) : isSearching ? (
            <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground animate-spin" />
          ) : null}
        </div>

        {/* Region select */}
        <div className="lg:w-48 relative">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
          <select value={region} onChange={(e) => setRegion(e.target.value)}
            className="w-full h-12 pl-12 pr-10 rounded-lg border border-border bg-card text-foreground appearance-none focus:outline-none focus:ring-2 focus:ring-accent cursor-pointer">
            {regions.map((r) => (
              <option key={r} value={r === "Toutes les régions" ? "" : r}>{r}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>

        {/* Secteur select */}
        <div className="lg:w-52 relative">
          <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
          <select value={secteur} onChange={(e) => setSecteur(e.target.value)}
            className="w-full h-12 pl-12 pr-10 rounded-lg border border-border bg-card text-foreground appearance-none focus:outline-none focus:ring-2 focus:ring-accent cursor-pointer">
            {secteurs.map((s) => (
              <option key={s} value={s === "Tous les secteurs" ? "" : s}>{s}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>

        <Button variant={isHero ? "gold" : "default"} size="lg" className="lg:w-auto gap-2">
          <Search className="w-5 h-5" />
          Rechercher
        </Button>
      </div>

      {/* ── Smart Dropdown ── */}
      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute left-0 right-0 mt-2 mx-4 lg:mx-6 z-50 rounded-xl border border-border bg-card shadow-xl overflow-hidden top-full"
          >
            <div className="max-h-[480px] overflow-y-auto p-2">

              {/* ════ LIVE RESULTS (2+ chars) ════ */}
              {isTyping && hasLiveResults && (
                <>
                  {/* Students / PorteCVs */}
                  {liveStudents.length > 0 && (
                    <div className="mb-1">
                      <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        <User className="w-3.5 h-3.5" />
                        Étudiants & PorteCVs
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 ml-auto">{liveStudents.length}</Badge>
                      </div>
                      {liveStudents.map((s) => (
                        <motion.button
                          key={s.id}
                          whileHover={{ x: 4 }}
                          transition={{ type: "spring" as const, stiffness: 400, damping: 25 }}
                          onClick={() => handleStudentClick(s)}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-primary/5 transition-colors group text-left"
                        >
                          <img
                            src={s.photo || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80"}
                            alt={s.name}
                            className="w-10 h-10 rounded-full object-cover ring-2 ring-primary/20 flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              <Highlight text={s.name} query={keyword.trim()} />
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {s.level} · <Highlight text={s.field || ""} query={keyword.trim()} /> · {s.school}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary font-bold">
                              {s.score}%
                            </Badge>
                            <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {/* Companies */}
                  {liveCompanies.length > 0 && (
                    <div className="mb-1">
                      {liveStudents.length > 0 && <div className="h-px bg-border mx-3 my-1" />}
                      <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        <Building2 className="w-3.5 h-3.5" />
                        Entreprises
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 ml-auto">{liveCompanies.length}</Badge>
                      </div>
                      {liveCompanies.map((c) => (
                        <motion.button
                          key={c.id}
                          whileHover={{ x: 4 }}
                          transition={{ type: "spring" as const, stiffness: 400, damping: 25 }}
                          onClick={() => handleCompanyClick(c)}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent/5 transition-colors group text-left"
                        >
                          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 border border-border">
                            {c.logo ? (
                              <img src={c.logo} alt={c.name} className="w-8 h-8 rounded object-contain" />
                            ) : (
                              <Building2 className="w-5 h-5 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              <Highlight text={c.name} query={keyword.trim()} />
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {c.sector && <><Highlight text={c.sector} query={keyword.trim()} /> · </>}{c.city}
                            </p>
                          </div>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 flex-shrink-0">
                            Entreprise
                          </Badge>
                          <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {/* Jobs */}
                  {liveJobs.length > 0 && (
                    <div className="mb-1">
                      <div className="h-px bg-border mx-3 my-1" />
                      <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        <Briefcase className="w-3.5 h-3.5" />
                        Offres d'emploi
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 ml-auto">{liveJobs.length}</Badge>
                      </div>
                      {liveJobs.map((j) => (
                        <motion.button
                          key={j.id}
                          whileHover={{ x: 4 }}
                          transition={{ type: "spring" as const, stiffness: 400, damping: 25 }}
                          onClick={() => handleJobClick(j)}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent/5 transition-colors group text-left"
                        >
                          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                            <Briefcase className="w-5 h-5 text-accent-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              <Highlight text={j.title} query={keyword.trim()} />
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {j.company}{j.location && ` · ${j.location}`}
                            </p>
                          </div>
                          {j.contract && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 flex-shrink-0">
                              {j.contract}
                            </Badge>
                          )}
                          <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </motion.button>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* ════ CONTEXTUAL SUGGESTIONS ════ */}
              {displaySuggestions.length > 0 && (
                <div className="mb-1">
                  {hasLiveResults && <div className="h-px bg-border mx-3 my-1" />}
                  <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    Actions suggérées
                  </div>
                  {displaySuggestions.map((s, i) => (
                    <SuggestionRow key={`ctx-${i}`} suggestion={s} onClick={handleSuggestionClick} highlight />
                  ))}
                </div>
              )}

              {/* ════ IDLE STATE: Quick Actions + Popular ════ */}
              {!keyword.trim() && (
                <>
                  <div className="mb-1">
                    <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      <Zap className="w-3.5 h-3.5" />
                      Actions rapides
                    </div>
                    {quickActions.map((s, i) => (
                      <SuggestionRow key={`act-${i}`} suggestion={s} onClick={handleSuggestionClick} />
                    ))}
                  </div>
                  <div className="h-px bg-border mx-3 my-1" />
                  <div>
                    <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      <TrendingUp className="w-3.5 h-3.5" />
                      Recherches populaires
                    </div>
                    {popularSearches.map((s, i) => (
                      <SuggestionRow key={`pop-${i}`} suggestion={s} onClick={handleSuggestionClick} />
                    ))}
                  </div>
                </>
              )}

              {/* ════ NO RESULTS FALLBACK ════ */}
              {isTyping && !hasLiveResults && !isSearching && displaySuggestions.length === 0 && (
                <NoResultsFallback keyword={keyword} onSuggestionClick={handleSuggestionClick} />
              )}

              {/* Loading state */}
              {isTyping && isSearching && !hasLiveResults && (
                <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Recherche en cours...
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2 border-t border-border bg-muted/30 flex items-center justify-between text-xs text-muted-foreground">
              {isTyping ? (
                <span>
                  {hasLiveResults
                    ? `${liveStudents.length + liveCompanies.length + liveJobs.length} résultat(s) trouvé(s)`
                    : "Tapez pour rechercher des profils, entreprises, offres..."
                  }
                </span>
              ) : (
                <span>Tapez <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-[10px]">2+ lettres</kbd> pour rechercher</span>
              )}
              <span className="hidden sm:inline">
                <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-[10px]">↵</kbd> Rechercher
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── No Results Fallback ── */
const featuredPorteCVs = [
  { name: "Marie Ndong", title: "Master Informatique", school: "ESTIC", score: 99, photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=80" },
  { name: "Geoff Mouelet", title: "Développement Web", school: "ESTIC", score: 97, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80" },
  { name: "Sandra Moussodji", title: "Marketing Digital", school: "SUP DE COM", score: 96, photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80" },
];

const relatedFeatures = [
  { icon: <Trophy className="w-5 h-5" />, label: "Top 25 Profils", desc: "Découvrez les meilleurs talents" },
  { icon: <Briefcase className="w-5 h-5" />, label: "Offres d'emploi", desc: "Offres disponibles au Gabon" },
  { icon: <GraduationCap className="w-5 h-5" />, label: "Écoles Partenaires", desc: "Explorez nos formations" },
];

const NoResultsFallback = ({ keyword, onSuggestionClick }: { keyword: string; onSuggestionClick: (l: string) => void }) => {
  const [voted, setVoted] = useState(false);
  const [voteCount, setVoteCount] = useState(() => Math.floor(Math.random() * 12) + 3);

  return (
    <div className="p-3 space-y-4">
      <div className="text-center py-2">
        <Search className="w-7 h-7 mx-auto mb-2 text-muted-foreground/40" />
        <p className="text-sm font-medium text-foreground">
          Aucun résultat pour « <span className="text-primary font-semibold">{keyword}</span> »
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">Voici ce qui pourrait vous intéresser</p>
      </div>

      {/* Top PorteCVs */}
      <div>
        <div className="flex items-center gap-2 px-1 pb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          <Star className="w-3.5 h-3.5" />
          PorteCVs les plus populaires
        </div>
        <div className="space-y-1">
          {featuredPorteCVs.map((p, i) => (
            <motion.button
              key={i}
              whileHover={{ x: 4 }}
              transition={{ type: "spring" as const, stiffness: 400, damping: 25 }}
              onClick={() => onSuggestionClick(p.name)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors group text-left"
            >
              <div className="relative flex-shrink-0">
                <img src={p.photo} alt={p.name} className="w-9 h-9 rounded-full object-cover ring-2 ring-border" />
                <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-[9px] font-bold">{i + 1}</div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                <p className="text-xs text-muted-foreground truncate">{p.title} · {p.school}</p>
              </div>
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary font-semibold">{p.score}%</Badge>
              <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.button>
          ))}
        </div>
      </div>

      <div className="h-px bg-border mx-1" />

      {/* Related features grid */}
      <div className="grid grid-cols-3 gap-2">
        {relatedFeatures.map((f, i) => (
          <motion.button
            key={i}
            whileHover={{ y: -2 }}
            onClick={() => onSuggestionClick(f.label)}
            className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-all text-center group"
          >
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary/20 transition-colors">{f.icon}</div>
            <span className="text-xs font-medium text-foreground leading-tight">{f.label}</span>
            <span className="text-[10px] text-muted-foreground leading-tight hidden sm:block">{f.desc}</span>
          </motion.button>
        ))}
      </div>

      <div className="h-px bg-border mx-1" />

      {/* Vote */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-xl border-2 border-dashed p-4 text-center transition-colors ${voted ? "border-primary/40 bg-primary/5" : "border-border hover:border-primary/20"}`}
      >
        <Lightbulb className={`w-6 h-6 mx-auto mb-1.5 ${voted ? "text-primary" : "text-muted-foreground/50"}`} />
        <p className="text-sm font-medium text-foreground">
          {voted ? "Merci pour votre vote ! 🎉" : <>On n'a pas encore « <span className="text-primary">{keyword}</span> »</>}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5 mb-3">
          {voted ? `${voteCount} personnes souhaitent cette fonctionnalité` : "Votez pour qu'on le développe en priorité !"}
        </p>
        <Button
          size="sm"
          variant={voted ? "outline" : "default"}
          onClick={(e) => { e.stopPropagation(); if (!voted) { setVoted(true); setVoteCount(c => c + 1); } }}
          disabled={voted}
          className="gap-2"
        >
          <ThumbsUp className={`w-4 h-4 ${voted ? "fill-primary text-primary" : ""}`} />
          {voted ? `Voté · ${voteCount}` : `Voter pour cette idée (${voteCount})`}
        </Button>
      </motion.div>
    </div>
  );
};

/* ── Suggestion Row ── */
const SuggestionRow = ({ suggestion, onClick, highlight = false }: { suggestion: Suggestion; onClick: (label: string) => void; highlight?: boolean }) => (
  <motion.button
    whileHover={{ x: 4 }}
    transition={{ type: "spring" as const, stiffness: 400, damping: 25 }}
    onClick={() => onClick(suggestion.label)}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-colors group
      ${highlight ? "bg-accent/10 hover:bg-accent/20 text-foreground" : "hover:bg-muted text-foreground"}`}
  >
    <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors
      ${suggestion.type === "action" ? "bg-primary/10 text-primary group-hover:bg-primary/20"
        : suggestion.type === "contextual" ? "bg-accent/15 text-accent-foreground group-hover:bg-accent/25"
          : "bg-muted text-muted-foreground group-hover:bg-muted"}`}>
      {suggestion.icon}
    </div>
    <span className="flex-1 truncate">{suggestion.label}</span>
    {suggestion.badge && (
      <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 font-medium ${suggestion.badgeColor || ""}`}>
        {suggestion.badge}
      </Badge>
    )}
    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
  </motion.button>
);

export default SearchBar;
