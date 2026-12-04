// src/pages/CVTheque.tsx
import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import { Flag } from "@/components/ui/flag";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorites } from "@/hooks/useFavorites";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/use-toast";
import { useCvAccess } from "@/hooks/useCvAccess";
import { useTx } from "@/contexts/LanguageContext";
import { Spoiler } from "@/components/ui/spoiler";
import {
  Search,
  Filter,
  MapPin,
  Calendar,
  CheckCircle2,
  ChevronDown,
  X,
  RotateCcw,
  Library,
  Heart,
  Play,
  Pause,
  Award,
  Briefcase,
  Globe,
  BarChart3,
  UserCheck,
  Eye,
  School,
  ShoppingCart,
  Loader2,
} from "lucide-react";
import { demoProfiles, DemoProfile as OriginalDemoProfile } from "@/data/demoProfiles";

// Prix unitaires selon le type de PorteCV
const INDIVIDUAL_CV_PRICE_MEDIUM = 5000;
const INDIVIDUAL_CV_PRICE_PREMIUM = 9000;

// Étendre le type DemoProfile pour inclure les propriétés supplémentaires
interface ExtendedDemoProfile extends OriginalDemoProfile {
  videoId?: string;
  ecole?: string;
  portecvType: "premium" | "medium";
}

const allProfiles = demoProfiles as ExtendedDemoProfile[];

const niveauTabs = ["Tous", "Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2"];
const filiereOptions = ["Toutes", "Informatique", "Commerce", "Gestion", "Marketing", "Droit", "Santé", "Finance", "RH", "Communication"];
const dispoOptions = ["Toutes", "Immédiate", "Stage", "Alternance", "CDI", "CDD"];
const locOptions = ["Toutes", "Libreville", "Port-Gentil", "Franceville", "Oyem", "Moanda"];
const ITEMS_PER_PAGE = 6;
const diplomeOptions = ["Tous", ...new Set(allProfiles.map((p) => p.diplome))];

// Composant de comparaison (inchangé)
const ComparisonModal = ({
  open,
  onClose,
  profiles,
}: {
  open: boolean;
  onClose: () => void;
  profiles: ExtendedDemoProfile[];
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const tx = useTx();

  const { viewProfile: handleViewProfile } = useCvAccess();

  const criteriaRows = [
    { label: "Formation", icon: <Award className="w-4 h-4" />, get: (p: ExtendedDemoProfile) => p.diplome },
    { label: "Filière", icon: <Briefcase className="w-4 h-4" />, get: (p: ExtendedDemoProfile) => p.filiere },
    { label: "Niveau", icon: <BarChart3 className="w-4 h-4" />, get: (p: ExtendedDemoProfile) => p.level },
    { label: "Localisation", icon: <MapPin className="w-4 h-4" />, get: (p: ExtendedDemoProfile) => p.localisation },
    { label: "Disponibilité", icon: <Calendar className="w-4 h-4" />, get: (p: ExtendedDemoProfile) => p.disponibilite },
    { label: "Certifié", icon: <CheckCircle2 className="w-4 h-4" />, get: (p: ExtendedDemoProfile) => (p.certifie ? tx("Oui", "Yes") : tx("Non", "No")) },
    { label: "Langues", icon: <Globe className="w-4 h-4" />, get: (p: ExtendedDemoProfile) => p.languages.map((l) => `${l.name} (${l.level})`).join(", ") },
    { label: "Domaines", icon: <Briefcase className="w-4 h-4" />, get: (p: ExtendedDemoProfile) => p.domaines.join(", ") },
    { label: "Expériences", icon: <UserCheck className="w-4 h-4" />, get: (p: ExtendedDemoProfile) => `${p.experiences.length} expérience(s)` },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-lg font-semibold flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-muted-foreground" />
            {tx("Comparaison de profils", "Profile comparison")}
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[75vh]">
          <div className="p-6 pt-4">
            <div className="grid gap-4" style={{ gridTemplateColumns: `180px repeat(${profiles.length}, 1fr)` }}>
              <div />
              {profiles.map((p) => (
                <div key={p.id} className="text-center">
                  <div className="w-16 h-16 mx-auto rounded-full overflow-hidden border border-border mb-2">
                    <img src={p.photo} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                  <p className="font-semibold text-sm text-foreground">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.diplome}</p>
                  {p.certifie && (
                    <Badge variant="secondary" className="mt-1 text-[10px]">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> {tx("Certifié", "Certified")}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-0">
              {criteriaRows.map((row, rowIdx) => {
                const values = profiles.map((p) => row.get(p));
                return (
                  <div
                    key={row.label}
                    className={`grid gap-4 py-3 px-3 rounded-lg ${rowIdx % 2 === 0 ? "bg-muted/30" : ""}`}
                    style={{ gridTemplateColumns: `180px repeat(${profiles.length}, 1fr)` }}
                  >
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">{row.icon}{row.label}</div>
                    {values.map((val, colIdx) => (
                      <div key={colIdx} className="text-sm text-center text-foreground">
                        {val}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
            <div className="flex gap-3 mt-6 justify-end">
              {profiles.map((p) => (
                <Button key={p.id} variant="outline" size="sm" className="gap-1 text-xs" onClick={() => handleViewProfile(p.id)}>
                  Voir {p.name.split(" ")[0]}
                </Button>
              ))}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

// Composant principal
const CVTheque = () => {
  const { user, primaryRole } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const tx = useTx();
  const { isSaved, toggleSave, getFavoriteCount } = useFavorites();
  const { addToCart } = useCart();

  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [niveau, setNiveau] = useState("Tous");
  const [filiere, setFiliere] = useState("Toutes");
  const [dispo, setDispo] = useState("Toutes");
  const [loc, setLoc] = useState("Toutes");
  const [selectedDiplome, setSelectedDiplome] = useState("Tous");
  const [displayCount, setDisplayCount] = useState(ITEMS_PER_PAGE);
  const [isLoading, setIsLoading] = useState(false);

  // Comparison state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showComparison, setShowComparison] = useState(false);

  // Individual CV selection for cart
  const [selectedCvIds, setSelectedCvIds] = useState<Set<string>>(new Set());
  const [selectedCvTypes, setSelectedCvTypes] = useState<Record<string, "medium" | "premium">>({});

  // Audio playback state
  const [playingLanguage, setPlayingLanguage] = useState<{ profileId: string; langCode: string } | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const isRecruiter = primaryRole === "recruiter";
  const favoriteCount = getFavoriteCount();

  // Chaque nouveau profil consulté par un recruteur consomme un crédit CV (décompté par la base)
  const { viewProfile: handleViewProfile, remaining: cvCreditsLeft } = useCvAccess();

  // Contenu réservé (effet Spoiler) : visiteurs et comptes non recruteurs, ou recruteur sans crédit CV.
  // null = base non migrée : on ne bloque pas un recruteur.
  const locked = !isRecruiter || cvCreditsLeft === 0;
  const lockedLabel = !user ? "Créez un compte recruteur pour voir ce profil" : isRecruiter ? "Achetez un pack CV pour voir ce profil" : "Réservé aux recruteurs";
  const onLockedClick = () => {
    if (!user) navigate(`/auth?mode=signup&role=recruiter&redirect=${encodeURIComponent("/cvtheque")}`);
    else if (isRecruiter) navigate("/tarifs?pour=recruteurs");
    else toast({ title: "Réservé aux recruteurs", description: "Les détails des profils sont visibles par les recruteurs inscrits." });
  };

  // Filtrage
  const filtered = allProfiles.filter((p) => {
    if (niveau !== "Tous" && p.level !== niveau) return false;
    if (filiere !== "Toutes" && p.filiere !== filiere) return false;
    if (dispo !== "Toutes" && p.disponibilite !== dispo) return false;
    if (loc !== "Toutes" && p.localisation !== loc) return false;
    if (selectedDiplome !== "Tous" && p.diplome !== selectedDiplome) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return p.name.toLowerCase().includes(q) || p.diplome.toLowerCase().includes(q) || p.domaines.some((d) => d.toLowerCase().includes(q));
    }
    return true;
  });

  const displayedProfiles = filtered.slice(0, displayCount);
  const hasMore = displayedProfiles.length < filtered.length;

  const resetFilters = () => {
    setNiveau("Tous");
    setFiliere("Toutes");
    setDispo("Toutes");
    setLoc("Toutes");
    setSelectedDiplome("Tous");
    setSearchQuery("");
    setDisplayCount(ITEMS_PER_PAGE);
  };

  const handleLoadMore = () => {
    setIsLoading(true);
    setTimeout(() => {
      setDisplayCount((prev) => prev + ITEMS_PER_PAGE);
      setIsLoading(false);
    }, 800);
  };

  const handleToggleFavorite = (profile: ExtendedDemoProfile, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast({ title: "Connexion requise", description: "Connectez-vous pour ajouter des profils aux favoris", variant: "destructive" });
      return;
    }
    if (!isRecruiter) {
      toast({ title: "Action réservée", description: "Seuls les recruteurs peuvent ajouter des profils aux favoris", variant: "destructive" });
      return;
    }
    toggleSave(profile.id, { title: profile.name, company: profile.diplome, location: profile.localisation, contractType: profile.disponibilite, salary: "À discuter" });
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else {
        if (next.size >= 4) {
          toast({ title: "Maximum atteint", description: "Vous pouvez comparer jusqu'à 4 profils", variant: "destructive" });
          return prev;
        }
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectForCart = (id: string, type: "medium" | "premium") => {
    if (!isRecruiter) {
      toast({ title: "Action réservée", description: "Seuls les recruteurs peuvent sélectionner des profils", variant: "destructive" });
      return;
    }
    setSelectedCvIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setSelectedCvTypes((prev) => ({ ...prev, [id]: type }));
  };

  const handleAddSelectedToCart = () => {
    if (!user) {
      toast({ title: "Connexion requise", description: "Connectez-vous pour ajouter au panier", variant: "destructive" });
      navigate("/auth");
      return;
    }
    if (!isRecruiter) {
      toast({ title: "Action réservée", description: "Seuls les recruteurs peuvent acheter des CV", variant: "destructive" });
      return;
    }
    if (selectedCvIds.size === 0) return;

    let totalPrice = 0;
    selectedCvIds.forEach((id) => {
      const profile = allProfiles.find((p) => p.id === id);
      if (profile) {
        const type = selectedCvTypes[id] || profile.portecvType;
        const price = type === "premium" ? INDIVIDUAL_CV_PRICE_PREMIUM : INDIVIDUAL_CV_PRICE_MEDIUM;
        addToCart("cv", profile.name, price, 1, type);
        totalPrice += price;
      }
    });

    toast({
      title: "Ajouté au panier",
      description: `${selectedCvIds.size} CV ont été ajoutés à votre panier. Total : ${totalPrice.toLocaleString("fr-FR")} FCFA`,
    });
    setSelectedCvIds(new Set());
    setSelectedCvTypes({});
  };

  const selectedProfiles = allProfiles.filter((p) => selectedIds.has(p.id));
  const handleLaunchComparison = () => {
    if (selectedIds.size < 2) {
      toast({ title: "Sélection insuffisante", description: "Sélectionnez au moins 2 profils pour comparer", variant: "destructive" });
      return;
    }
    setShowComparison(true);
  };

  const getLevelCount = (level: string) => {
    if (level === "Tous") return allProfiles.length;
    return allProfiles.filter((p) => p.level === level).length;
  };

  // Audio
  const stopSpeech = useCallback(() => {
    window.speechSynthesis.cancel();
    setPlayingLanguage(null);
  }, []);

  const playLanguage = (profile: ExtendedDemoProfile, lang: { code: string; name: string; level: string }) => {
    if (playingLanguage?.profileId === profile.id && playingLanguage?.langCode === lang.code) {
      stopSpeech();
      return;
    }
    stopSpeech();
    const text = `Bonjour, je m'appelle ${profile.name}. Je parle ${lang.name} au niveau ${lang.level}.`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang.code === "fr" ? "fr-FR" : lang.code === "en" ? "en-US" : lang.code === "es" ? "es-ES" : "fr-FR";
    utterance.rate = 0.9;
    utterance.onend = () => setPlayingLanguage(null);
    utterance.onerror = () => setPlayingLanguage(null);
    utteranceRef.current = utterance;
    setPlayingLanguage({ profileId: profile.id, langCode: lang.code });
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    return () => window.speechSynthesis.cancel();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Tabs de niveaux */}
        <div className="container mx-auto px-4 pt-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {niveauTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setNiveau(tab);
                  setDisplayCount(ITEMS_PER_PAGE);
                }}
                aria-pressed={niveau === tab}
                title={`${getLevelCount(tab)} profil${getLevelCount(tab) > 1 ? "s" : ""}`}
                className={`h-8 px-3 rounded-md text-sm font-medium whitespace-nowrap border transition-colors ${
                  niveau === tab ? "bg-foreground text-background border-foreground" : "bg-card text-foreground border-border hover:bg-muted"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Search + Filters */}
        <div className="container mx-auto px-4 mt-4">
          <div className="bg-card rounded-lg border border-border p-3">
            <div className="flex gap-3 items-center">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={tx("Profil, école, talent…", "Profile, school, talent…")}
                  aria-label={tx("Rechercher un profil", "Search profiles")}
                  className="w-full h-9 pl-9 pr-9 rounded-md border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} aria-label={tx("Effacer la recherche", "Clear search")} className="absolute right-0 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-md hover:bg-muted">
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                )}
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                aria-expanded={showFilters}
                className="flex items-center gap-1.5 px-3 h-9 rounded-md border border-border bg-card text-foreground font-medium hover:bg-muted/50 transition-colors shrink-0 text-sm"
              >
                <Filter className="w-4 h-4" />
                Filtres
                <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? "rotate-180" : ""}`} />
              </button>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border">
                    {[
                      { label: "Filière", value: filiere, setter: setFiliere, options: filiereOptions },
                      { label: "Disponibilité", value: dispo, setter: setDispo, options: dispoOptions },
                      { label: "Localisation", value: loc, setter: setLoc, options: locOptions },
                      { label: "Diplôme", value: selectedDiplome, setter: setSelectedDiplome, options: diplomeOptions },
                    ].map((f) => (
                      <div key={f.label}>
                        <label htmlFor={`cvt-${f.label}`} className="text-sm font-medium text-foreground mb-1.5 block">{f.label}</label>
                        <select
                          id={`cvt-${f.label}`}
                          value={f.value}
                          onChange={(e) => f.setter(e.target.value)}
                          className="w-full h-10 px-3 rounded-md border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none cursor-pointer"
                        >
                          {f.options.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end gap-3 mt-4">
                    <Button variant="ghost" size="sm" onClick={resetFilters} className="text-muted-foreground">
                      <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Réinitialiser
                    </Button>
                    <Button size="sm" onClick={() => setShowFilters(false)}>
                      Appliquer
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Favoris bar */}
        {isRecruiter && (
          <div className="container mx-auto px-4 mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-card rounded-lg p-3 border border-border">
              <div className="flex items-center gap-2">
                <Heart className={`w-4 h-4 ${favoriteCount > 0 ? "fill-current text-foreground" : "text-muted-foreground"}`} />
                <span className="text-sm font-medium">Mes favoris</span>
                {cvCreditsLeft !== null && (
                  <Link to="/tarifs?pour=recruteurs" className="ml-1 text-xs text-muted-foreground hover:text-foreground tabular-nums">
                    · <strong className={cvCreditsLeft === 0 ? "text-destructive" : "text-foreground"}>{cvCreditsLeft}</strong> profil{cvCreditsLeft > 1 ? "s" : ""} consultable{cvCreditsLeft > 1 ? "s" : ""}
                    {cvCreditsLeft === 0 && " — acheter un pack"}
                  </Link>
                )}
              </div>
              <Button asChild variant="outline" size="sm" className="gap-2">
                <Link to="/recruiter/favoris">
                  {tx("Voir mes favoris", "See saved")}
                  {favoriteCount > 0 && (
                    <Badge variant="secondary" className="ml-1 text-xs tabular-nums">
                      {favoriteCount}
                    </Badge>
                  )}
                </Link>
              </Button>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="container mx-auto px-4 mt-4 mb-2">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground tabular-nums">{filtered.length}</span> profils disponibles
              {selectedIds.size > 0 && <span className="ml-2 text-foreground font-medium tabular-nums">· {selectedIds.size} sélectionné(s)</span>}
            </p>
            <Badge variant="secondary" className="text-xs gap-1">
              <CheckCircle2 className="w-3 h-3" /> Talents vérifiés
            </Badge>
          </div>
        </div>

        {/* Grid des profils */}
        <div className="container mx-auto px-4 py-4">
          {displayedProfiles.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-lg border border-border">
              <Library className="w-5 h-5 mx-auto mb-3 text-muted-foreground" />
              <h3 className="text-base font-semibold mb-1">Aucun profil trouvé</h3>
              <p className="text-sm text-muted-foreground mb-4">Aucun profil ne correspond à vos critères.</p>
              <Button onClick={resetFilters} variant="outline" size="sm">
                Réinitialiser les filtres
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {displayedProfiles.map((p) => {
                  const isSelected = selectedIds.has(p.id);
                  const isSelectedForCart = selectedCvIds.has(p.id);
                  const profileType = p.portecvType;
                  return (
                    <div key={p.id} className="relative group">
                      {/* Checkbox de sélection pour la comparaison */}
                      <button
                        onClick={() => toggleSelect(p.id)}
                        aria-pressed={isSelected}
                        aria-label={isSelected ? tx("Retirer de la comparaison", "Remove from comparison") : tx("Ajouter à la comparaison", "Add to comparison")}
                        className={`absolute top-2 left-2 z-20 w-9 h-9 rounded-md flex items-center justify-center transition-colors border ${
                          isSelected
                            ? "bg-primary border-primary text-primary-foreground"
                            : "bg-card border-border text-muted-foreground/40 hover:text-foreground"
                        }`}
                        title={tx("Sélectionner pour comparer", "Select to compare")}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>

                      {/* Case à cocher pour l'achat individuel (visible uniquement pour les recruteurs) */}
                      {isRecruiter && (
                        <div className="absolute top-2 right-12 z-20">
                          <button
                            onClick={() => toggleSelectForCart(p.id, profileType)}
                            aria-pressed={isSelectedForCart}
                            aria-label={isSelectedForCart ? tx("Retirer de la sélection panier", "Remove from cart selection") : tx("Sélectionner pour le panier", "Select for cart")}
                            className={`w-9 h-9 rounded-md flex items-center justify-center transition-colors border ${
                              isSelectedForCart
                                ? "bg-primary border-primary text-primary-foreground"
                                : "bg-card border-border text-muted-foreground hover:text-foreground"
                            }`}
                            title={tx("Ajouter au panier", "Add to cart")}
                          >
                            <ShoppingCart className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      {/* Bouton favoris */}
                      {isRecruiter && (
                        <button
                          onClick={(e) => handleToggleFavorite(p, e)}
                          aria-pressed={isSaved(p.id)}
                          aria-label={isSaved(p.id) ? tx("Retirer des favoris", "Remove from saved") : tx("Ajouter aux favoris", "Save profile")}
                          className="absolute top-2 right-2 z-20 w-9 h-9 flex items-center justify-center rounded-md bg-card border border-border hover:bg-muted transition-colors"
                        >
                          <Heart className={`w-4 h-4 transition-colors ${isSaved(p.id) ? "fill-current text-foreground" : "text-muted-foreground"}`} />
                        </button>
                      )}

                      <div
                        className={`bg-card rounded-lg transition-colors border overflow-hidden ${
                          isSelected ? "border-primary ring-1 ring-primary" : "border-border hover:border-foreground/20"
                        }`}
                      >
                        {/* Section Vidéo */}
                        <div className="relative aspect-[5/2] bg-muted overflow-hidden group/video">
                          <img
                            src={p.photo}
                            alt=""
                            className="w-full h-full object-cover object-[50%_35%]" loading="lazy"
                          />
                          <div className="absolute inset-0 bg-black/20" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-10 h-10 bg-white/90 rounded-full flex items-center justify-center">
                              <Play className="h-4 w-4 text-foreground ml-0.5" />
                            </div>
                          </div>
                          {p.videoId && <iframe
                            className="absolute inset-0 w-full h-full opacity-0 group-hover/video:opacity-100 transition-opacity pointer-events-none group-hover/video:pointer-events-auto"
                            src={`https://www.youtube.com/embed/${p.videoId}`}
                            title="Présentation vidéo"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />}
                        </div>

                        <div className="p-4">
                          {/* En-tête avec photo, nom, filière, école */}
                          <div className="flex items-start gap-3 mb-3">
                            <div className="w-12 h-12 rounded-full overflow-hidden border border-border flex-shrink-0">
                              <img src={p.photo} alt={p.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-base text-foreground truncate">
                                {locked ? (
                                  <>{p.name.split(" ")[0]}{" "}<Spoiler locked onLockedClick={onLockedClick} label={lockedLabel} placeholder="Xxxxxxxx" /></>
                                ) : p.name}
                              </h3>
                              <p className="text-sm text-muted-foreground truncate">{p.filiere}</p>
                              {p.ecole && (
                                <div className="flex items-center gap-1 mt-0.5">
                                  <School className="w-3 h-3 text-muted-foreground" />
                                  <span className="text-xs text-muted-foreground truncate">{p.ecole}</span>
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col items-end gap-1">
                              {p.certifie && (
                                <Badge variant="secondary" className="text-[10px] px-2 py-0.5 font-medium">
                                  <CheckCircle2 className="w-3 h-3 mr-1" /> {tx("Certifié", "Certified")}
                                </Badge>
                              )}
                              <Badge
                                variant="outline"
                                className="text-[10px] px-2 py-0.5 font-medium"
                              >
                                {profileType === "premium" ? "Premium" : "Medium"}
                              </Badge>
                            </div>
                          </div>

                          {/* Section Langues */}
                          {p.languages && p.languages.length > 0 && (
                            <div className="mb-3 p-3 bg-muted/30 rounded-lg border border-border">
                              <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                                <Globe className="w-3 h-3" /> Langues
                              </p>
                              <div className="flex flex-wrap gap-2">
                                {p.languages.map((lang) => {
                                  const isPlaying = playingLanguage?.profileId === p.id && playingLanguage?.langCode === lang.code;
                                  return (
                                    <div key={lang.code} className="flex items-center gap-1 text-xs bg-card pl-2 rounded-md border border-border">
                                      <Flag code={lang.code} />
                                      <span className="text-foreground">{lang.code}</span>
                                      <span className="text-muted-foreground text-[10px]">{lang.level}</span>
                                      <button
                                        onClick={() => playLanguage(p, lang)}
                                        aria-pressed={isPlaying}
                                        aria-label={isPlaying ? tx(`Arrêter l'écoute (${lang.name})`, `Stop audio (${lang.name})`) : tx(`Écouter (${lang.name})`, `Listen (${lang.name})`)}
                                        className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-muted transition-colors"
                                      >
                                        {isPlaying ? <Pause className="w-3 h-3 text-foreground" /> : <Play className="w-3 h-3 text-foreground" />}
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Expériences professionnelles */}
                          {p.experiences && p.experiences.length > 0 && (
                            <div className="mb-3">
                              <p className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                                <Briefcase className="w-3 h-3" /> Expériences
                              </p>
                              {locked ? (
                                <Spoiler locked variant="block" onLockedClick={onLockedClick} label={lockedLabel}
                                  placeholder={<span className="block space-y-2 p-2 text-xs">Entreprise du candidat<br />Poste occupé — période<br />Résultat obtenu</span>} />
                              ) : (
                              <div className="space-y-2">
                                {p.experiences.slice(0, 2).map((exp, idx) => (
                                  <div key={idx} className="bg-muted/30 p-2 rounded-lg border border-border">
                                    <p className="text-xs font-medium text-foreground">{exp.company}</p>
                                    <p className="text-[10px] text-muted-foreground">
                                      {exp.role} — {exp.period}
                                    </p>
                                    {exp.result && (
                                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">{exp.result}</span>
                                    )}
                                  </div>
                                ))}
                              </div>
                              )}
                            </div>
                          )}

                          {/* Score et bouton Voir */}
                          <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                            <span className="text-xs text-muted-foreground">{p.disponibilite ? `Disponible : ${p.disponibilite}` : p.niveau}</span>
                            <Button size="sm" className="min-h-11 sm:min-h-0" onClick={() => handleViewProfile(p.id)}>
                              <Eye className="mr-1.5 h-4 w-4" /> {tx("Voir le profil", "View profile")}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bouton flottant de comparaison */}
              <AnimatePresence>
                {selectedIds.size > 0 && (
                <motion.div
                  className="fixed bottom-[calc(1.25rem+var(--tabbar-h,0px))] left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-lg border border-border bg-card p-1.5 pl-3 shadow-md"
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 12, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                >
                  <span className="text-sm text-muted-foreground tabular-nums">{selectedIds.size} sur 4 sélectionné{selectedIds.size > 1 ? "s" : ""}</span>
                  <Button size="sm" onClick={handleLaunchComparison} disabled={selectedIds.size < 2} className="gap-1.5">
                    <BarChart3 className="h-4 w-4" />
                    {selectedIds.size < 2 ? "Encore 1 profil" : "Comparer"}
                  </Button>
                </motion.div>
                )}
              </AnimatePresence>

              {/* Bouton flottant pour ajouter les sélectionnés au panier */}
              {isRecruiter && selectedCvIds.size > 0 && (
                <AnimatePresence>
                  <motion.div
                    className="fixed bottom-[calc(5rem+var(--tabbar-h,0px))] left-1/2 -translate-x-1/2 z-50"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 20, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  >
                    <Button
                      onClick={handleAddSelectedToCart}
                      size="sm"
                      className="shadow-sm gap-1.5"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Ajouter {selectedCvIds.size} CV au panier
                    </Button>
                  </motion.div>
                </AnimatePresence>
              )}

              {/* Bouton Charger plus */}
              {hasMore && (
                <div className="text-center mt-8 mb-16">
                  <Button onClick={handleLoadMore} disabled={isLoading} variant="outline">
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />{tx("Chargement…", "Loading…")}
                      </>
                    ) : (
                      <>Charger plus de profils ({filtered.length - displayedProfiles.length} restants)</>
                    )}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
      <ComparisonModal open={showComparison} onClose={() => setShowComparison(false)} profiles={selectedProfiles} />
    </div>
    </MotionConfig>
  );
};

export default CVTheque;