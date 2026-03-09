import { useState, useRef, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, MapPin, Briefcase, ChevronDown, TrendingUp, Zap,
  UserPlus, FileText, Send, Clock, Star, ArrowRight, Plus,
  GraduationCap, Building2, Eye, Sparkles, X, ThumbsUp,
  Trophy, Heart, Lightbulb
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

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

const SearchBar = ({ variant = "default" }: SearchBarProps) => {
  const [keyword, setKeyword] = useState("");
  const [region, setRegion] = useState("");
  const [secteur, setSecteur] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { user, primaryRole } = useAuth();

  const regions = [
    "Toutes les régions", "Libreville", "Port-Gentil",
    "Franceville", "Oyem", "Moanda", "Lambaréné",
  ];

  const secteurs = [
    "Tous les secteurs", "Informatique, IT", "Commercial, vente",
    "Finance, comptabilité", "Management", "Marketing", "BTP, Construction",
  ];

  // Popular searches
  const popularSearches: Suggestion[] = [
    { icon: <TrendingUp className="w-4 h-4" />, label: "Développeur Full-Stack", type: "popular", badge: "🔥 Tendance" },
    { icon: <TrendingUp className="w-4 h-4" />, label: "Marketing Digital", type: "popular", badge: "+45%" },
    { icon: <TrendingUp className="w-4 h-4" />, label: "Chef de projet IT", type: "popular" },
    { icon: <Star className="w-4 h-4" />, label: "Finance & Comptabilité", type: "popular" },
    { icon: <Star className="w-4 h-4" />, label: "Ingénieur Pétrole & Gaz", type: "popular", badge: "Top" },
  ];

  // Quick actions based on role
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

  // Contextual suggestions based on typed keyword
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

    // Fallback: fuzzy match popular searches
    if (results.length === 0) {
      return popularSearches
        .filter(s => s.label.toLowerCase().includes(q))
        .map(s => ({ ...s, type: "contextual" as const }));
    }

    return results.slice(0, 4);
  }, [keyword]);

  // Close dropdown on click outside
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

  const showDropdown = isFocused;
  const isHero = variant === "hero";
  const displaySuggestions = keyword.trim() ? contextualSuggestions : [];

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
            placeholder="Mots-clés, compétences, ou tapez une action..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onFocus={() => setIsFocused(true)}
            className="w-full h-12 pl-12 pr-10 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent transition-shadow"
          />
          {keyword && (
            <button
              onClick={() => { setKeyword(""); inputRef.current?.focus(); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-muted transition-colors"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* Region select */}
        <div className="lg:w-48 relative">
          <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="w-full h-12 pl-12 pr-10 rounded-lg border border-border bg-card text-foreground appearance-none focus:outline-none focus:ring-2 focus:ring-accent cursor-pointer"
          >
            {regions.map((r) => (
              <option key={r} value={r === "Toutes les régions" ? "" : r}>{r}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>

        {/* Secteur select */}
        <div className="lg:w-52 relative">
          <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
          <select
            value={secteur}
            onChange={(e) => setSecteur(e.target.value)}
            className="w-full h-12 pl-12 pr-10 rounded-lg border border-border bg-card text-foreground appearance-none focus:outline-none focus:ring-2 focus:ring-accent cursor-pointer"
          >
            {secteurs.map((s) => (
              <option key={s} value={s === "Tous les secteurs" ? "" : s}>{s}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>

        {/* Search button */}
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
            className={`absolute left-0 right-0 mt-2 mx-4 lg:mx-6 z-50 rounded-xl border border-border bg-card shadow-xl overflow-hidden ${isHero ? "top-full" : "top-full"}`}
          >
            <div className="max-h-[420px] overflow-y-auto p-2">

              {/* Contextual suggestions when typing */}
              {displaySuggestions.length > 0 && (
                <div className="mb-1">
                  <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    Suggestions pour « {keyword} »
                  </div>
                  {displaySuggestions.map((s, i) => (
                    <SuggestionRow key={`ctx-${i}`} suggestion={s} onClick={handleSuggestionClick} highlight />
                  ))}
                </div>
              )}

              {/* Quick Actions */}
              {!keyword.trim() && (
                <div className="mb-1">
                  <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    <Zap className="w-3.5 h-3.5" />
                    Actions rapides
                  </div>
                  {quickActions.map((s, i) => (
                    <SuggestionRow key={`act-${i}`} suggestion={s} onClick={handleSuggestionClick} />
                  ))}
                </div>
              )}

              {/* Separator */}
              {!keyword.trim() && <div className="h-px bg-border mx-3 my-1" />}

              {/* Popular Searches */}
              {!keyword.trim() && (
                <div>
                  <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    <TrendingUp className="w-3.5 h-3.5" />
                    Recherches populaires
                  </div>
                  {popularSearches.map((s, i) => (
                    <SuggestionRow key={`pop-${i}`} suggestion={s} onClick={handleSuggestionClick} />
                  ))}
                </div>
              )}

              {/* No results hint */}
              {keyword.trim() && displaySuggestions.length === 0 && (
                <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                  <Search className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  Aucune suggestion pour « {keyword} »<br />
                  <span className="text-xs">Appuyez Entrée pour rechercher</span>
                </div>
              )}
            </div>

            {/* Footer shortcut hint */}
            <div className="px-4 py-2 border-t border-border bg-muted/30 flex items-center justify-between text-xs text-muted-foreground">
              <span>Tapez <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-[10px]">ajout</kbd>, <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-[10px]">inviter</kbd>, <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-[10px]">publier</kbd> pour des actions</span>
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

/* ── Suggestion Row Component ── */
const SuggestionRow = ({
  suggestion,
  onClick,
  highlight = false,
}: {
  suggestion: Suggestion;
  onClick: (label: string) => void;
  highlight?: boolean;
}) => (
  <motion.button
    whileHover={{ x: 4 }}
    transition={{ type: "spring", stiffness: 400, damping: 25 }}
    onClick={() => onClick(suggestion.label)}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-colors group
      ${highlight
        ? "bg-accent/10 hover:bg-accent/20 text-foreground"
        : "hover:bg-muted text-foreground"
      }`}
  >
    <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors
      ${suggestion.type === "action"
        ? "bg-primary/10 text-primary group-hover:bg-primary/20"
        : suggestion.type === "contextual"
          ? "bg-accent/15 text-accent-foreground group-hover:bg-accent/25"
          : "bg-muted text-muted-foreground group-hover:bg-muted"
      }`}>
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
