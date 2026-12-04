import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, MapPin, Briefcase, ChevronDown, TrendingUp, MousePointerClick,
  UserPlus, FileText, Send, Star, ArrowRight, Plus,
  GraduationCap, Building2, Eye, X, ThumbsUp,
  ListOrdered, Lightbulb, User, Loader2, CheckCircle, PlayCircle,
  BarChart2, BookOpen, Award, Bell, Settings
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

interface SearchBarProps {
  variant?: "hero" | "default";
}

interface QuickAction {
  icon: React.ReactNode;
  label: string;
  description: string;
  badge?: string;
  badgeColor?: string;
  href: string;
}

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
  jobCount?: number;
}

interface LiveJob {
  id: string;
  title: string;
  company: string;
  logo: string | null;
  location: string | null;
  contract: string | null;
}

// ── Catalog data ──
const studentCatalog: LiveStudent[] = [
  { id: "1", name: "Marie Ndong", photo: "https://images.unsplash.com/photo-1530785602389-07594beb8b73?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Informatique", level: "Master 2", school: "ESTIC", score: 99 },
  { id: "2", name: "Geoff Mouelet", photo: "https://images.unsplash.com/photo-1605980776566-0486c3ac7617?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Développement Web", level: "Master 2", school: "ESTIC", score: 97 },
  { id: "3", name: "Sandra Moussodji", photo: "https://images.unsplash.com/photo-1561406636-b80293969660?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Marketing Digital", level: "Licence 3", school: "SUP DE COM", score: 96 },
  { id: "4", name: "Rilogue Barre", photo: "https://images.unsplash.com/photo-1595211877493-41a4e5f236b3?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Marketing", level: "Master 2", school: "SUP DE COM", score: 96 },
  { id: "5", name: "Jérémie Bonheur", photo: "https://images.unsplash.com/photo-1610903866883-c280999dcc0e?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Économie", level: "Licence 1", school: "INSG", score: 95 },
  { id: "6", name: "Jordan Mouity", photo: "https://images.unsplash.com/photo-1588178454780-441fa5b99fa5?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Finance", level: "Master 1", school: "INSG", score: 95 },
  { id: "7", name: "Steeve Moussavou", photo: "https://images.unsplash.com/photo-1596529257881-85dfcdc8f880?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Informatique", level: "Licence 3", school: "ESTIC", score: 97 },
  { id: "8", name: "Souvi Diponne", photo: "https://images.unsplash.com/photo-1573497491765-dccce02b29df?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Finance", level: "Master 2", school: "INSG", score: 94 },
  { id: "9", name: "Ange Mboumba", photo: "https://images.unsplash.com/photo-1620932934121-64b011924f08?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Marketing", level: "Licence 2", school: "SUP DE COM", score: 94 },
  { id: "10", name: "Fredericka Mouelet", photo: "https://images.unsplash.com/photo-1592520113018-180c8bc831c9?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Marketing", level: "Licence 1", school: "SUP DE COM", score: 92 },
  { id: "11", name: "Laetitia Ngoua", photo: "https://images.unsplash.com/photo-1645736353780-e70a7d508088?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Marketing", level: "Master 1", school: "SUP DE COM", score: 92 },
  { id: "12", name: "Yannick Ndong", photo: "https://images.unsplash.com/photo-1605980776566-0486c3ac7617?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Réseaux", level: "Licence 2", school: "ESTIC", score: 91 },
  { id: "13", name: "Ellang Meza", photo: "https://images.unsplash.com/photo-1595211877493-41a4e5f236b3?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Génie Civil", level: "Master 2", school: "IPM", score: 91 },
  { id: "14", name: "Ghislain Maganga", photo: "https://images.unsplash.com/photo-1610903866883-c280999dcc0e?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Gestion", level: "Licence 3", school: "INSG", score: 90 },
  { id: "15", name: "Bricia Ekomi", photo: "https://images.unsplash.com/photo-1611432579402-7037e3e2c1e4?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Droit", level: "Licence 1", school: "SUP DE COM", score: 89 },
  { id: "16", name: "Ulrich Momba", photo: "https://images.unsplash.com/photo-1588178454780-441fa5b99fa5?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Logistique", level: "Master 1", school: "IPM", score: 89 },
  { id: "17", name: "Dorcas Moussavou", photo: "https://images.unsplash.com/photo-1530785602389-07594beb8b73?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Management", level: "Master 1", school: "ESTIC", score: 87 },
  { id: "18", name: "Mélanie Nguema", photo: "https://images.unsplash.com/photo-1561406636-b80293969660?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Ressources Humaines", level: "Licence 2", school: "INSG", score: 85 },
  { id: "19", name: "Pierre Mba", photo: "https://images.unsplash.com/photo-1596529257881-85dfcdc8f880?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Gestion", level: "Licence 1", school: "IPM", score: 87 },
  { id: "20", name: "Charlène Bourdes", photo: "https://images.unsplash.com/photo-1573497491765-dccce02b29df?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", field: "Ressources Humaines", level: "Licence 3", school: "SUP DE COM", score: 88 },
];

const companyCatalog: LiveCompany[] = [
  { id: "c1", name: "Total Energies Gabon", logo: null, sector: "Pétrole & Gaz", city: "Libreville", jobCount: 8 },
  { id: "c2", name: "SOGARA", logo: null, sector: "Raffinage", city: "Port-Gentil", jobCount: 3 },
  { id: "c3", name: "Air France Gabon", logo: null, sector: "Transport aérien", city: "Libreville", jobCount: 5 },
  { id: "c4", name: "Assala Energy", logo: null, sector: "Pétrole & Gaz", city: "Port-Gentil", jobCount: 6 },
  { id: "c5", name: "Ortec Group Gabon", logo: null, sector: "Ingénierie", city: "Libreville", jobCount: 4 },
  { id: "c6", name: "Gabon Oil Company", logo: null, sector: "Pétrole & Gaz", city: "Libreville", jobCount: 7 },
  { id: "c7", name: "Afrijet Business Service", logo: null, sector: "Aviation", city: "Libreville", jobCount: 2 },
  { id: "c8", name: "Gabonaise de Chimie", logo: null, sector: "Chimie industrielle", city: "Libreville", jobCount: 3 },
  { id: "c9", name: "SPE Gabon", logo: null, sector: "Énergie électrique", city: "Libreville", jobCount: 4 },
  { id: "c10", name: "BGFIBank Gabon", logo: null, sector: "Banque & Finance", city: "Libreville", jobCount: 9 },
  { id: "c11", name: "Ciments du Gabon", logo: null, sector: "BTP & Construction", city: "Libreville", jobCount: 3 },
  { id: "c12", name: "Olam Gabon", logo: null, sector: "Agro-industrie", city: "Libreville", jobCount: 5 },
];

// Quick actions with actual navigation hrefs per role
const QUICK_ACTIONS: Record<string, QuickAction[]> = {
  recruiter: [
    { icon: <Plus className="w-4 h-4" />, label: "Publier une offre", description: "Diffusez votre poste en 5 min", badge: "Rapide", badgeColor: "bg-primary/10 text-primary", href: "/recruiter/post-job" },
    { icon: <Eye className="w-4 h-4" />, label: "Parcourir la CVthèque", description: "2 500+ profils certifiés", href: "/recruiter/cvtheque" },
    { icon: <ListOrdered className="w-4 h-4" />, label: "Top 25 Talents", description: "Les meilleurs profils du mois", badge: "Sélection", href: "/recruiter/top25" },
    { icon: <BarChart2 className="w-4 h-4" />, label: "Mon tableau de bord", description: "Suivre mes candidatures", href: "/recruiter/dashboard" },
    { icon: <Bell className="w-4 h-4" />, label: "Mes candidatures reçues", description: "Voir les nouvelles postulations", href: "/recruiter/dashboard" },
  ],
  student: [
    { icon: <FileText className="w-4 h-4" />, label: "Créer mon PorteCV", description: "Démarrez en 30 min guidé", badge: "Gratuit", badgeColor: "bg-primary/10 text-primary", href: "/student/portecv/select" },
    { icon: <Briefcase className="w-4 h-4" />, label: "Postuler à une offre", description: "Offres disponibles maintenant", badge: "12 nouvelles", href: "/jobs" },
    { icon: <Award className="w-4 h-4" />, label: "Demander une certification", description: "Faire valider mon profil", href: "/student/certifications" },
    { icon: <Eye className="w-4 h-4" />, label: "Voir mes candidatures", description: "Statut de mes postulations", href: "/dashboard/applications" },
    { icon: <PlayCircle className="w-4 h-4" />, label: "Ajouter une vidéo CV", description: "Démarquez-vous avec une vidéo", href: "/student/portecv/edit" },
  ],
  school: [
    { icon: <UserPlus className="w-4 h-4" />, label: "Ajouter un étudiant", description: "Importer ou créer manuellement", badge: "Action", badgeColor: "bg-primary/10 text-primary", href: "/school/students" },
    { icon: <CheckCircle className="w-4 h-4" />, label: "Valider une certification", description: "Certifications en attente", badge: "3 en attente", href: "/school/certifications" },
    { icon: <BarChart2 className="w-4 h-4" />, label: "Statistiques d'insertion", description: "Taux de placement par filière", href: "/school/dashboard" },
    { icon: <BookOpen className="w-4 h-4" />, label: "Gérer mes étudiants", description: "Voir les profils de ma promo", href: "/school/students" },
  ],
  guest: [
    { icon: <FileText className="w-4 h-4" />, label: "Créer mon PorteCV", description: "Gratuit, en 30 minutes", badge: "Nouveau", badgeColor: "bg-accent/20 text-accent-foreground", href: "/student/portecv/select" },
    { icon: <Briefcase className="w-4 h-4" />, label: "Explorer les offres d'emploi", description: "Postes ouverts au Gabon", href: "/jobs" },
    { icon: <Building2 className="w-4 h-4" />, label: "Espace Recruteur", description: "Accéder à la CVthèque", href: "/espace-recruteur" },
    { icon: <GraduationCap className="w-4 h-4" />, label: "Espace École", description: "Suivre vos étudiants", href: "/espace-ecole" },
  ],
};

// Contextual actions per keyword + navigation
const CONTEXTUAL_MAP: Array<{ keys: string[]; actions: QuickAction[] }> = [
  {
    keys: ["ajout", "ajouter", "créer", "nouveau", "créa"],
    actions: [
      { icon: <Plus className="w-4 h-4" />, label: "Ajouter une expérience", description: "Dans mon PorteCV", badge: "PorteCV", href: "/student/portecv/edit" },
      { icon: <Plus className="w-4 h-4" />, label: "Ajouter une compétence", description: "Compléter mon profil", badge: "PorteCV", href: "/student/portecv/edit" },
      { icon: <UserPlus className="w-4 h-4" />, label: "Ajouter un étudiant", description: "Espace École", badge: "École", href: "/school/students" },
    ],
  },
  {
    keys: ["invit", "inviter", "candidat"],
    actions: [
      { icon: <Send className="w-4 h-4" />, label: "Inviter un candidat à postuler", description: "Envoyer un lien d'offre", badge: "Recruteur", href: "/recruiter/post-job" },
      { icon: <UserPlus className="w-4 h-4" />, label: "Partager mon PorteCV", description: "Envoyer le lien QR code", badge: "Profil", href: "/student/portecv/select" },
    ],
  },
  {
    keys: ["publi", "publier", "poster", "offre"],
    actions: [
      { icon: <Plus className="w-4 h-4" />, label: "Publier une offre d'emploi", description: "Recruter maintenant", badge: "Offre", href: "/recruiter/post-job" },
      { icon: <Eye className="w-4 h-4" />, label: "Toutes les offres actives", description: "Parcourir les postes", badge: "Jobs", href: "/jobs" },
    ],
  },
  {
    keys: ["certif", "certifier", "valider", "badge"],
    actions: [
      { icon: <Award className="w-4 h-4" />, label: "Demander une certification", description: "Faire valider mon PorteCV", badge: "Étudiant", href: "/student/certifications" },
      { icon: <CheckCircle className="w-4 h-4" />, label: "Valider une certification", description: "Espace école", badge: "École", href: "/school/certifications" },
    ],
  },
  {
    keys: ["stage", "alternance", "cdi", "cdd"],
    actions: [
      { icon: <Briefcase className="w-4 h-4" />, label: "Stages disponibles à Libreville", description: "Voir les offres de stage", badge: "Stage", href: "/jobs" },
      { icon: <FileText className="w-4 h-4" />, label: "Publier un stage", description: "Déposer une offre de stage", badge: "Recruteur", href: "/recruiter/post-job" },
    ],
  },
  {
    keys: ["cv", "portecv", "profil", "portfolio"],
    actions: [
      { icon: <FileText className="w-4 h-4" />, label: "Créer mon PorteCV", description: "Profil certifié en 30 min", badge: "Action", href: "/student/portecv/select" },
      { icon: <Eye className="w-4 h-4" />, label: "Parcourir la CVthèque", description: "2 500+ profils vérifiés", badge: "Recherche", href: "/recruiter/cvtheque" },
    ],
  },
  {
    keys: ["market", "finance", "info", "develop", "génie", "rh", "ressource", "logist"],
    actions: [
      { icon: <User className="w-4 h-4" />, label: "Profils par spécialité", description: "Filtrer la CVthèque", badge: "Recherche", href: "/recruiter/cvtheque" },
      { icon: <ListOrdered className="w-4 h-4" />, label: "Top 25 Talents", description: "Meilleurs profils certifiés", badge: "Sélection", href: "/recruiter/top25" },
    ],
  },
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

  const regions = ["Toutes les régions", "Libreville", "Port-Gentil", "Franceville", "Oyem", "Moanda", "Lambaréné"];
  const secteurs = ["Tous les secteurs", "Informatique, IT", "Commercial, vente", "Finance, comptabilité", "Management", "Marketing", "BTP, Construction", "Pétrole & Gaz", "Banque"];

  // ── Live search ──
  const performSearch = useCallback(async (query: string) => {
    const q = query.toLowerCase().trim();
    if (q.length < 2) {
      setLiveStudents([]);
      setLiveCompanies([]);
      setLiveJobs([]);
      return;
    }
    setIsSearching(true);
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
    } catch { /* silent */ }
    setIsSearching(false);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => performSearch(keyword), 180);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [keyword, performSearch]);

  const hasLiveResults = liveStudents.length > 0 || liveCompanies.length > 0 || liveJobs.length > 0;
  const isTyping = keyword.trim().length >= 2;

  // Role-based quick actions
  const quickActions = useMemo<QuickAction[]>(() => {
    if (!user) return QUICK_ACTIONS.guest;
    return QUICK_ACTIONS[primaryRole as string] ?? QUICK_ACTIONS.guest;
  }, [user, primaryRole]);

  // Contextual suggestions matching query
  const contextualActions = useMemo<QuickAction[]>(() => {
    const q = keyword.toLowerCase().trim();
    if (!q) return [];
    const results: QuickAction[] = [];
    for (const { keys, actions } of CONTEXTUAL_MAP) {
      if (keys.some(k => q.includes(k))) {
        results.push(...actions);
      }
    }
    return results.slice(0, 4);
  }, [keyword]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setIsFocused(false);
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setIsFocused(false); inputRef.current?.blur(); }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, []);

  const handleActionClick = (action: QuickAction) => {
    setIsFocused(false);
    navigate(action.href);
  };

  const handleStudentClick = (student: LiveStudent) => {
    setIsFocused(false);
    navigate(`/portecv/${student.id}`);
  };

  const handleCompanyClick = (company: LiveCompany) => {
    setIsFocused(false);
    navigate(`/recruiter/cvtheque`);
  };

  const handleJobClick = (job: LiveJob) => {
    setIsFocused(false);
    navigate(`/jobs`);
  };

  const handleSearch = () => {
    setIsFocused(false);
    navigate(`/jobs?q=${encodeURIComponent(keyword)}&region=${encodeURIComponent(region)}&sector=${encodeURIComponent(secteur)}`);
  };

  const showDropdown = isFocused;
  const isHero = variant === "hero";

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
      // AJOUT du z-20 pour créer un contexte d'empilement local
      className={`relative z-20 ${isHero ? "bg-primary rounded-2xl p-6 lg:p-8 shadow-burgundy" : "bg-card rounded-xl p-4 border border-border shadow-md"}`}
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
            placeholder="Nom, filière, entreprise, poste, école..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="w-full h-12 pl-12 pr-10 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent transition-shadow"
          />
          {keyword ? (
            <button onClick={() => { setKeyword(""); inputRef.current?.focus(); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted transition-colors">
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
            {regions.map((r) => <option key={r} value={r === "Toutes les régions" ? "" : r}>{r}</option>)}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>

        {/* Secteur select */}
        <div className="lg:w-52 relative">
          <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
          <select value={secteur} onChange={(e) => setSecteur(e.target.value)}
            className="w-full h-12 pl-12 pr-10 rounded-lg border border-border bg-card text-foreground appearance-none focus:outline-none focus:ring-2 focus:ring-accent cursor-pointer">
            {secteurs.map((s) => <option key={s} value={s === "Tous les secteurs" ? "" : s}>{s}</option>)}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>

        <Button onClick={handleSearch} variant={isHero ? "gold" : "default"} size="lg" className="lg:w-auto gap-2">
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
            transition={{ duration: 0.18 }}
            className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 rounded-xl border border-border bg-card shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/40">
              <span className="text-xs font-medium text-muted-foreground">Recherche · Search</span>
              <button
                type="button"
                aria-label="Fermer la recherche"
                onClick={() => { setIsFocused(false); setKeyword(""); inputRef.current?.blur(); }}
                className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground px-2 py-1 rounded-md hover:bg-muted transition-colors"
              >
                <X className="w-3.5 h-3.5" /> Fermer
              </button>
            </div>
            <div className="max-h-[520px] overflow-y-auto p-2">

              {/* ════ LIVE RESULTS (2+ chars typed) ════ */}
              {isTyping && hasLiveResults && (
                <>
                  {/* Students */}
                  {liveStudents.length > 0 && (
                    <div className="mb-1">
                      <SectionHeader icon={<User className="w-3.5 h-3.5" />} label="Étudiants & PorteCVs" count={liveStudents.length} />
                      {liveStudents.map((s) => (
                        <motion.button key={s.id} whileHover={{ x: 4 }}
                          transition={{ type: "spring", stiffness: 400, damping: 25 }}
                          onClick={() => handleStudentClick(s)}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-primary/5 transition-colors group text-left">
                          <img src={s.photo || ""} alt={s.name}
                            className="w-10 h-10 rounded-full object-cover ring-2 ring-primary/20 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              <Highlight text={s.name} query={keyword.trim()} />
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {s.level} · <Highlight text={s.field || ""} query={keyword.trim()} /> · {s.school}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary font-bold">{s.score}%</Badge>
                            {/* Quick action buttons on hover */}
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                              <button onClick={(e) => { e.stopPropagation(); navigate(`/portecv/${s.name.toLowerCase().replace(/\s+/g, "-")}`); setIsFocused(false); }}
                                className="text-[10px] bg-primary/10 hover:bg-primary/20 text-primary px-1.5 py-0.5 rounded font-medium transition-colors">
                                Voir profil
                              </button>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {/* Companies */}
                  {liveCompanies.length > 0 && (
                    <div className="mb-1">
                      {liveStudents.length > 0 && <Divider />}
                      <SectionHeader icon={<Building2 className="w-3.5 h-3.5" />} label="Entreprises" count={liveCompanies.length} />
                      {liveCompanies.map((c) => (
                        <motion.button key={c.id} whileHover={{ x: 4 }}
                          transition={{ type: "spring", stiffness: 400, damping: 25 }}
                          onClick={() => handleCompanyClick(c)}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent/5 transition-colors group text-left">
                          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 border border-border">
                            {c.logo ? <img src={c.logo} alt={c.name} className="w-8 h-8 rounded object-contain" />
                              : <Building2 className="w-5 h-5 text-muted-foreground" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              <Highlight text={c.name} query={keyword.trim()} />
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              <Highlight text={c.sector || ""} query={keyword.trim()} /> · {c.city}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            {c.jobCount && c.jobCount > 0 && (
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-accent/15 text-accent-foreground">
                                {c.jobCount} offres
                              </Badge>
                            )}
                            {/* Quick actions on hover */}
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                              <button onClick={(e) => { e.stopPropagation(); navigate("/jobs"); setIsFocused(false); }}
                                className="text-[10px] bg-accent/10 hover:bg-accent/20 text-accent-foreground px-1.5 py-0.5 rounded font-medium transition-colors">
                                Voir offres
                              </button>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {/* Jobs */}
                  {liveJobs.length > 0 && (
                    <div className="mb-1">
                      <Divider />
                      <SectionHeader icon={<Briefcase className="w-3.5 h-3.5" />} label="Offres d'emploi" count={liveJobs.length} />
                      {liveJobs.map((j) => (
                        <motion.button key={j.id} whileHover={{ x: 4 }}
                          transition={{ type: "spring", stiffness: 400, damping: 25 }}
                          onClick={() => handleJobClick(j)}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-accent/5 transition-colors group text-left">
                          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                            <Briefcase className="w-5 h-5 text-accent-foreground" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              <Highlight text={j.title} query={keyword.trim()} />
                            </p>
                            <p className="text-xs text-muted-foreground truncate">{j.company}{j.location && ` · ${j.location}`}</p>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            {j.contract && <Badge variant="outline" className="text-[10px] px-1.5 py-0">{j.contract}</Badge>}
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                              <button onClick={(e) => { e.stopPropagation(); navigate("/jobs"); setIsFocused(false); }}
                                className="text-[10px] bg-primary/10 hover:bg-primary/20 text-primary px-1.5 py-0.5 rounded font-medium transition-colors">
                                Postuler
                              </button>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {/* Contextual actions when typing */}
                  {contextualActions.length > 0 && (
                    <>
                      <Divider />
                      <SectionHeader icon={<Lightbulb className="w-3.5 h-3.5" />} label="Actions suggérées" />
                      {contextualActions.map((a, i) => (
                        <ActionRow key={`ctx-${i}`} action={a} onClick={handleActionClick} highlight />
                      ))}
                    </>
                  )}
                </>
              )}

              {/* ════ TYPING but NO live results yet ════ */}
              {isTyping && !hasLiveResults && !isSearching && contextualActions.length > 0 && (
                <>
                  <SectionHeader icon={<Lightbulb className="w-3.5 h-3.5" />} label="Actions suggérées" />
                  {contextualActions.map((a, i) => (
                    <ActionRow key={`ctx2-${i}`} action={a} onClick={handleActionClick} highlight />
                  ))}
                </>
              )}

              {/* ════ NO RESULTS FALLBACK ════ */}
              {isTyping && !hasLiveResults && !isSearching && contextualActions.length === 0 && (
                <NoResultsFallback keyword={keyword} onActionClick={handleActionClick} onNavigate={(path) => { setIsFocused(false); navigate(path); }} />
              )}

              {/* ════ LOADING ════ */}
              {isTyping && isSearching && !hasLiveResults && (
                <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Recherche en cours...
                </div>
              )}

              {/* ════ IDLE: Quick Actions + Popular ════ */}
              {!keyword.trim() && (
                <>
                  <div className="mb-1">
                    <SectionHeader icon={<MousePointerClick className="w-3.5 h-3.5" />} label="Actions rapides" />
                    <div className="grid grid-cols-1 gap-0.5">
                      {quickActions.map((a, i) => (
                        <ActionRow key={`qa-${i}`} action={a} onClick={handleActionClick} />
                      ))}
                    </div>
                  </div>
                  <Divider />
                  <div>
                    <SectionHeader icon={<TrendingUp className="w-3.5 h-3.5" />} label="Recherches populaires" />
                    {[
                      { label: "Développeur Full-Stack", badge: "🔥 Tendance", href: "/recruiter/cvtheque" },
                      { label: "Marketing Digital", badge: "+45% ce mois", href: "/recruiter/cvtheque" },
                      { label: "Ingénieur Pétrole & Gaz", badge: "Top recruteurs", href: "/recruiter/cvtheque" },
                      { label: "Finance & Comptabilité", badge: undefined, href: "/recruiter/cvtheque" },
                      { label: "Chef de projet IT", badge: undefined, href: "/jobs" },
                    ].map((p, i) => (
                      <motion.button key={`pop-${i}`} whileHover={{ x: 4 }}
                        transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        onClick={() => { setKeyword(p.label); inputRef.current?.focus(); }}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted text-sm text-left transition-colors group">
                        <div className="flex-shrink-0 w-7 h-7 rounded-md flex items-center justify-center bg-muted text-muted-foreground">
                          <TrendingUp className="w-3.5 h-3.5" />
                        </div>
                        <span className="flex-1 text-foreground truncate">{p.label}</span>
                        {p.badge && (
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-medium">{p.badge}</Badge>
                        )}
                        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </motion.button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2 border-t border-border bg-muted/30 flex items-center justify-between text-xs text-muted-foreground">
              {isTyping ? (
                <span>
                  {hasLiveResults
                    ? `${liveStudents.length + liveCompanies.length + liveJobs.length} résultat(s) — cliquez pour ouvrir ou tapez ↵`
                    : "Aucun résultat direct"}
                </span>
              ) : (
                <span>Tapez <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-[10px]">2+ lettres</kbd> pour une recherche live</span>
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

/* ── Sub-components ── */

const SectionHeader = ({ icon, label, count }: { icon: React.ReactNode; label: string; count?: number }) => (
  <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
    {icon}
    {label}
    {count !== undefined && (
      <Badge variant="secondary" className="text-[10px] px-1.5 py-0 ml-auto">{count}</Badge>
    )}
  </div>
);

const Divider = () => <div className="h-px bg-border mx-3 my-1" />;

const ActionRow = ({ action, onClick, highlight = false }: { action: QuickAction; onClick: (a: QuickAction) => void; highlight?: boolean }) => (
  <motion.button
    whileHover={{ x: 4 }}
    transition={{ type: "spring", stiffness: 400, damping: 25 }}
    onClick={() => onClick(action)}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-colors group
      ${highlight ? "bg-accent/8 hover:bg-accent/15" : "hover:bg-muted"}`}
  >
    <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors
      ${action.badge === "Action" ? "bg-primary/10 text-primary group-hover:bg-primary/20"
        : highlight ? "bg-accent/15 text-accent-foreground group-hover:bg-accent/25"
        : "bg-muted text-muted-foreground group-hover:bg-muted"}`}>
      {action.icon}
    </div>
    <div className="flex-1 min-w-0">
      <span className="text-foreground font-medium truncate block">{action.label}</span>
      <span className="text-[11px] text-muted-foreground truncate block">{action.description}</span>
    </div>
    {action.badge && (
      <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 font-medium flex-shrink-0 ${action.badgeColor || ""}`}>
        {action.badge}
      </Badge>
    )}
    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
  </motion.button>
);

/* ── No Results Fallback ── */
const featuredPorteCVs = [
  { name: "Marie Ndong", title: "Master Informatique", school: "ESTIC", score: 99, photo: "https://images.unsplash.com/photo-1592520113018-180c8bc831c9?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", href: "/portecv/marie-ndong" },
  { name: "Geoff Mouelet", title: "Développement Web", school: "ESTIC", score: 97, photo: "https://images.unsplash.com/photo-1620932934121-64b011924f08?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", href: "/portecv/geoff-mouelet" },
  { name: "Sandra Moussodji", title: "Marketing Digital", school: "SUP DE COM", score: 96, photo: "https://images.unsplash.com/photo-1645736353780-e70a7d508088?w=80&h=80&fit=crop&crop=faces&q=80&auto=format", href: "/portecv/sandra-moussodji" },
];

const relatedFeatures: Array<{ icon: React.ReactNode; label: string; desc: string; href: string }> = [
  { icon: <ListOrdered className="w-5 h-5" />, label: "Top 25 Talents", desc: "Meilleurs profils certifiés", href: "/recruiter/top25" },
  { icon: <Briefcase className="w-5 h-5" />, label: "Offres d'emploi", desc: "Postes ouverts au Gabon", href: "/jobs" },
  { icon: <GraduationCap className="w-5 h-5" />, label: "Écoles partenaires", desc: "Formations reconnues", href: "/ecoles-partenaires" },
];

const NoResultsFallback = ({
  keyword,
  onActionClick,
  onNavigate,
}: {
  keyword: string;
  onActionClick: (a: QuickAction) => void;
  onNavigate: (path: string) => void;
}) => {
  const [voted, setVoted] = useState(false);
  const [voteCount] = useState(() => Math.floor(Math.random() * 14) + 4);
  const [localCount, setLocalCount] = useState(voteCount);

  return (
    <div className="p-3 space-y-3">
      <div className="text-center py-2">
        <Search className="w-7 h-7 mx-auto mb-2 text-muted-foreground/40" />
        <p className="text-sm font-medium text-foreground">
          Aucun résultat pour « <span className="text-primary font-semibold">{keyword}</span> »
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">Voici ce qui pourrait vous intéresser</p>
      </div>

      {/* Top PorteCVs */}
      <div>
        <SectionHeader icon={<Star className="w-3.5 h-3.5" />} label="PorteCVs les plus populaires" />
        <div className="space-y-0.5">
          {featuredPorteCVs.map((p, i) => (
            <motion.button key={i} whileHover={{ x: 4 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              onClick={() => onNavigate(p.href)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors group text-left">
              <div className="relative flex-shrink-0">
                <img src={p.photo} alt={p.name} className="w-9 h-9 rounded-full object-cover ring-2 ring-border" />
                <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent text-accent-foreground flex items-center justify-center text-[9px] font-bold">{i + 1}</div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                <p className="text-xs text-muted-foreground truncate">{p.title} · {p.school}</p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary font-semibold">{p.score}%</Badge>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={(e) => { e.stopPropagation(); onNavigate(p.href); }}
                    className="text-[10px] bg-primary/10 hover:bg-primary/20 text-primary px-1.5 py-0.5 rounded font-medium">
                    Voir profil
                  </button>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      <Divider />

      {/* Related features */}
      <div>
        <div className="px-1 pb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">À découvrir</div>
        <div className="grid grid-cols-3 gap-2 mt-1">
          {relatedFeatures.map((f, i) => (
            <motion.button key={i} whileHover={{ y: -2 }}
              onClick={() => onNavigate(f.href)}
              className="flex flex-col items-center gap-1.5 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-primary/5 transition-all text-center group">
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary/20 transition-colors">{f.icon}</div>
              <span className="text-xs font-medium text-foreground leading-tight">{f.label}</span>
              <span className="text-[10px] text-muted-foreground leading-tight hidden sm:block">{f.desc}</span>
            </motion.button>
          ))}
        </div>
      </div>

      <Divider />

      {/* Vote */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-xl border-2 border-dashed p-4 text-center transition-colors ${voted ? "border-primary/40 bg-primary/5" : "border-border hover:border-primary/20"}`}>
        <Lightbulb className={`w-6 h-6 mx-auto mb-1.5 ${voted ? "text-primary" : "text-muted-foreground/50"}`} />
        <p className="text-sm font-medium text-foreground">
          {voted ? "Merci pour votre vote ! 🎉" : <>On n'a pas encore « <span className="text-primary">{keyword}</span> »</>}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5 mb-3">
          {voted ? `${localCount} personnes souhaitent cette fonctionnalité` : "Votez pour qu'on le développe en priorité !"}
        </p>
        <Button size="sm" variant={voted ? "outline" : "default"}
          onClick={(e) => { e.stopPropagation(); if (!voted) { setVoted(true); setLocalCount(c => c + 1); } }}
          disabled={voted} className="gap-2">
          <ThumbsUp className={`w-4 h-4 ${voted ? "fill-primary text-primary" : ""}`} />
          {voted ? `Voté · ${localCount}` : `Voter pour cette idée (${localCount})`}
        </Button>
      </motion.div>
    </div>
  );
};

export default SearchBar;