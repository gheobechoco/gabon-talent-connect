import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorites } from "@/hooks/useFavorites";
import { useToast } from "@/hooks/use-toast";
import GlassIcon from "@/components/ui/GlassIcon";
import { 
  Search, Filter, MapPin, Calendar, CheckCircle2, ChevronDown, X, RotateCcw,
  Library, Heart, Play, Star, Award, Briefcase, Globe, BarChart3, UserCheck,
} from "lucide-react";
import { demoProfiles, DemoProfile } from "@/data/demoProfiles";

const coverImages = [
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&h=300&fit=crop",
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&h=300&fit=crop",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600&h=300&fit=crop",
  "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=600&h=300&fit=crop",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=600&h=300&fit=crop",
  "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=600&h=300&fit=crop",
];

const allProfiles = demoProfiles;
const niveauTabs = ["Tous", "Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2"];
const filiereOptions = ["Toutes", "Informatique", "Commerce", "Gestion", "Marketing", "Droit", "Santé", "Finance", "RH", "Communication"];
const dispoOptions = ["Toutes", "Immédiate", "Stage", "Alternance", "CDI", "CDD"];
const locOptions = ["Toutes", "Libreville", "Port-Gentil", "Franceville", "Oyem", "Moanda"];
const ITEMS_PER_PAGE = 6;

// ─── Comparison Modal ─────────────────────────────────────────────────
const ComparisonModal = ({ open, onClose, profiles }: { open: boolean; onClose: () => void; profiles: DemoProfile[] }) => {
  const criteriaRows = [
    { label: "Formation", icon: <Award className="w-4 h-4" />, get: (p: DemoProfile) => p.diplome },
    { label: "Filière", icon: <Briefcase className="w-4 h-4" />, get: (p: DemoProfile) => p.filiere },
    { label: "Niveau", icon: <BarChart3 className="w-4 h-4" />, get: (p: DemoProfile) => p.level },
    { label: "Localisation", icon: <MapPin className="w-4 h-4" />, get: (p: DemoProfile) => p.localisation },
    { label: "Disponibilité", icon: <Calendar className="w-4 h-4" />, get: (p: DemoProfile) => p.disponibilite },
    { label: "Score", icon: <Star className="w-4 h-4" />, get: (p: DemoProfile) => `${p.score}%` },
    { label: "Certifié", icon: <CheckCircle2 className="w-4 h-4" />, get: (p: DemoProfile) => p.certifie ? "✅ Oui" : "❌ Non" },
    { label: "Langues", icon: <Globe className="w-4 h-4" />, get: (p: DemoProfile) => p.languages.map(l => `${l.name} (${l.level})`).join(", ") },
    { label: "Domaines", icon: <Briefcase className="w-4 h-4" />, get: (p: DemoProfile) => p.domaines.join(", ") },
    { label: "Expériences", icon: <UserCheck className="w-4 h-4" />, get: (p: DemoProfile) => `${p.experiences.length} expérience(s)` },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <GlassIcon icon={<BarChart3 />} color="blue" size="sm" animate={false} />
            Comparaison de profils
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[75vh]">
          <div className="p-6 pt-4">
            {/* Profile headers */}
            <div className="grid gap-4" style={{ gridTemplateColumns: `180px repeat(${profiles.length}, 1fr)` }}>
              <div />
              {profiles.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center"
                >
                  <div className="w-16 h-16 mx-auto rounded-full overflow-hidden border-4 border-primary/20 shadow-lg mb-2">
                    <img src={p.photo} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                  <p className="font-bold text-sm text-foreground">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.diplome}</p>
                  {p.certifie && (
                    <Badge className="mt-1 bg-green-500/10 text-green-600 border-green-500/20 text-[10px]">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Certifié
                    </Badge>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Comparison rows */}
            <div className="mt-6 space-y-0">
              {criteriaRows.map((row, rowIdx) => {
                const values = profiles.map(p => row.get(p));
                // Highlight the "best" for score
                const bestIdx = row.label === "Score" && values.length > 0
                  ? values.indexOf(values.reduce((a, b) => (parseInt(a) > parseInt(b) ? a : b)))
                  : -1;

                return (
                  <motion.div
                    key={row.label}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + rowIdx * 0.04 }}
                    className={`grid gap-4 py-3 px-3 rounded-lg ${rowIdx % 2 === 0 ? "bg-muted/30" : ""}`}
                    style={{ gridTemplateColumns: `180px repeat(${profiles.length}, 1fr)` }}
                  >
                    <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      {row.icon}
                      {row.label}
                    </div>
                    {values.map((val, colIdx) => (
                      <div
                        key={colIdx}
                        className={`text-sm text-center ${
                          bestIdx === colIdx ? "font-bold text-primary" : "text-foreground"
                        }`}
                      >
                        {val}
                        {bestIdx === colIdx && (
                          <span className="ml-1 text-xs text-primary">⭐</span>
                        )}
                      </div>
                    ))}
                  </motion.div>
                );
              })}
            </div>

            {/* Score visualization */}
            <div className="mt-6 p-4 rounded-xl bg-muted/30 border border-border">
              <p className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Star className="w-4 h-4 text-accent" />
                Score global
              </p>
              <div className="space-y-3">
                {profiles.map((p, i) => (
                  <motion.div
                    key={p.id}
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "100%" }}
                    transition={{ delay: 0.5 + i * 0.15 }}
                  >
                    <span className="text-xs font-medium text-foreground w-28 truncate">{p.name}</span>
                    <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                        initial={{ width: 0 }}
                        animate={{ width: `${p.score}%` }}
                        transition={{ delay: 0.7 + i * 0.15, duration: 0.8, ease: "easeOut" }}
                      />
                    </div>
                    <span className="text-sm font-bold text-foreground w-12 text-right">{p.score}%</span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6 justify-end">
              {profiles.map(p => (
                <Link key={p.id} to={`/portecv/${p.id}`}>
                  <Button variant="outline" size="sm" className="rounded-full gap-1 text-xs">
                    Voir {p.name.split(" ")[0]}
                  </Button>
                </Link>
              ))}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

// ─── Main Component ───────────────────────────────────────────────────
const CVTheque = () => {
  const { user, primaryRole } = useAuth();
  const { toast } = useToast();
  const { isSaved, toggleSave, getFavoriteCount } = useFavorites();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [niveau, setNiveau] = useState("Tous");
  const [filiere, setFiliere] = useState("Toutes");
  const [dispo, setDispo] = useState("Toutes");
  const [loc, setLoc] = useState("Toutes");
  const [displayCount, setDisplayCount] = useState(ITEMS_PER_PAGE);
  const [isLoading, setIsLoading] = useState(false);

  // Comparison state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showComparison, setShowComparison] = useState(false);

  const isRecruiter = primaryRole === "recruiter";
  const favoriteCount = getFavoriteCount();

  const filtered = allProfiles.filter((p) => {
    if (niveau !== "Tous" && p.level !== niveau) return false;
    if (filiere !== "Toutes" && p.filiere !== filiere) return false;
    if (dispo !== "Toutes" && p.disponibilite !== dispo) return false;
    if (loc !== "Toutes" && p.localisation !== loc) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return p.name.toLowerCase().includes(q) || 
             p.diplome.toLowerCase().includes(q) || 
             p.domaines.some((d) => d.toLowerCase().includes(q));
    }
    return true;
  });

  const displayedProfiles = filtered.slice(0, displayCount);
  const hasMore = displayedProfiles.length < filtered.length;

  const resetFilters = () => { 
    setNiveau("Tous"); setFiliere("Toutes"); setDispo("Toutes"); setLoc("Toutes"); 
    setSearchQuery(""); setDisplayCount(ITEMS_PER_PAGE);
  };

  const handleLoadMore = () => {
    setIsLoading(true);
    setTimeout(() => { setDisplayCount(prev => prev + ITEMS_PER_PAGE); setIsLoading(false); }, 800);
  };

  const handleToggleFavorite = (profile: typeof allProfiles[0], e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { toast({ title: "Connexion requise", description: "Connectez-vous pour ajouter des profils aux favoris", variant: "destructive" }); return; }
    if (!isRecruiter) { toast({ title: "Action réservée", description: "Seuls les recruteurs peuvent ajouter des profils aux favoris", variant: "destructive" }); return; }
    toggleSave(profile.id, { title: profile.name, company: profile.diplome, location: profile.localisation, contractType: profile.disponibilite, salary: "À discuter" });
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (next.size >= 4) {
          toast({ title: "Maximum atteint", description: "Vous pouvez comparer jusqu'à 4 profils", variant: "destructive" });
          return prev;
        }
        next.add(id);
      }
      return next;
    });
  };

  const selectedProfiles = allProfiles.filter(p => selectedIds.has(p.id));

  const handleLaunchComparison = () => {
    if (selectedIds.size < 2) {
      toast({ title: "Sélection insuffisante", description: "Sélectionnez au moins 2 profils pour comparer", variant: "destructive" });
      return;
    }
    setShowComparison(true);
  };

  const getLevelCount = (level: string) => {
    if (level === "Tous") return allProfiles.length;
    return allProfiles.filter(p => p.level === level).length;
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Tabs de niveaux */}
        <div className="container mx-auto px-4 pt-6">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {niveauTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => { setNiveau(tab); setDisplayCount(ITEMS_PER_PAGE); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap border transition-all ${
                  niveau === tab
                    ? "bg-accent text-accent-foreground border-accent shadow-sm"
                    : "bg-card text-foreground border-border hover:bg-muted"
                }`}
              >
                {tab}
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  niveau === tab ? "bg-white/20" : "bg-muted text-muted-foreground"
                }`}>
                  {getLevelCount(tab)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Search + Filters */}
        <div className="container mx-auto px-4 mt-4">
          <div className="bg-card rounded-2xl shadow-sm border border-border p-4">
            <div className="flex gap-3 items-center">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Profil, école, talent..."
                  className="w-full h-11 pl-12 pr-10 rounded-full border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2">
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                )}
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-5 h-11 rounded-full border border-border bg-card text-foreground font-medium hover:bg-muted/50 transition-colors shrink-0 text-sm"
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
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mt-4 pt-4 border-t border-border">
                    {[
                      { label: "Filière", value: filiere, setter: setFiliere, options: filiereOptions },
                      { label: "Disponibilité", value: dispo, setter: setDispo, options: dispoOptions },
                      { label: "Localisation", value: loc, setter: setLoc, options: locOptions },
                    ].map((f) => (
                      <div key={f.label}>
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">{f.label}</label>
                        <select
                          value={f.value}
                          onChange={(e) => f.setter(e.target.value)}
                          className="w-full h-10 px-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 appearance-none cursor-pointer"
                        >
                          {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                        </select>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end gap-3 mt-4">
                    <button onClick={resetFilters} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1.5">
                      <RotateCcw className="w-3.5 h-3.5" /> Réinitialiser
                    </button>
                    <Button size="sm" className="rounded-full px-5" onClick={() => setShowFilters(false)}>Appliquer</Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Favoris bar */}
        {isRecruiter && (
          <div className="container mx-auto px-4 mt-4">
            <div className="flex items-center justify-between bg-card rounded-xl p-3 shadow-sm border border-border">
              <div className="flex items-center gap-2">
                <Heart className={`w-4 h-4 ${favoriteCount > 0 ? 'fill-accent text-accent' : 'text-muted-foreground'}`} />
                <span className="text-sm font-medium">Mes favoris</span>
              </div>
              <Link to="/recruiter/favoris">
                <Button variant="outline" size="sm" className="gap-2 rounded-full text-xs">
                  Voir mes favoris
                  {favoriteCount > 0 && <Badge variant="secondary" className="ml-1 bg-accent text-white text-xs">{favoriteCount}</Badge>}
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="container mx-auto px-4 mt-4 mb-2">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{filtered.length}</span> profils disponibles
              {selectedIds.size > 0 && (
                <span className="ml-2 text-primary font-medium">
                  · {selectedIds.size} sélectionné(s)
                </span>
              )}
            </p>
            <Badge variant="secondary" className="text-xs gap-1">
              <CheckCircle2 className="w-3 h-3" /> Talents vérifiés
            </Badge>
          </div>
        </div>

        {/* Grid */}
        <div className="container mx-auto px-4 py-4">
          {displayedProfiles.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-2xl border border-border">
              <Library className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-xl font-semibold mb-2">Aucun profil trouvé</h3>
              <p className="text-muted-foreground mb-4">Aucun profil ne correspond à vos critères.</p>
              <Button onClick={resetFilters} variant="outline">Réinitialiser les filtres</Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {displayedProfiles.map((p, i) => {
                  const isSelected = selectedIds.has(p.id);
                  return (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ duration: 0.4, delay: i * 0.08 }}
                      className="relative group"
                    >
                      {/* Selection checkbox */}
                      <button
                        onClick={() => toggleSelect(p.id)}
                        className={`absolute top-3 left-3 z-10 w-7 h-7 rounded-lg flex items-center justify-center transition-all border-2 ${
                          isSelected
                            ? "bg-primary border-primary text-primary-foreground shadow-md"
                            : "bg-white/90 backdrop-blur-sm border-border hover:border-primary/50 text-transparent hover:text-primary/50"
                        }`}
                        title="Sélectionner pour comparer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>

                      {/* Favoris button */}
                      {isRecruiter && (
                        <button
                          onClick={(e) => handleToggleFavorite(p, e)}
                          className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 backdrop-blur-sm shadow-md hover:bg-white transition-all border border-border"
                          title={isSaved(p.id) ? "Retirer des favoris" : "Ajouter aux favoris"}
                        >
                          <Heart className={`w-4 h-4 transition-colors ${isSaved(p.id) ? "fill-accent text-accent" : "text-muted-foreground hover:text-accent"}`} />
                        </button>
                      )}

                      <div className={`bg-card rounded-2xl shadow-md hover:shadow-xl transition-all border-2 overflow-hidden ${
                        isSelected ? "border-primary ring-2 ring-primary/20" : "border-border"
                      }`}>
                        {/* Cover image with play button */}
                        <div className="relative h-44 overflow-hidden">
                          <img src={coverImages[i % coverImages.length]} alt="Cover" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                          <button className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white hover:scale-110 transition-all">
                            <Play className="w-5 h-5 text-foreground ml-0.5" />
                          </button>
                          {/* Selection indicator overlay */}
                          {isSelected && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="absolute inset-0 bg-primary/10 pointer-events-none"
                            />
                          )}
                        </div>

                        <div className="p-5">
                          {/* Language competencies */}
                          <div className="mb-4">
                            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-3">
                              Mes compétences linguistiques
                            </p>
                            <div className="grid grid-cols-3 gap-2">
                              {p.languages.map((lang) => (
                                <div key={lang.code} className="border border-border rounded-xl p-2.5 text-center hover:border-primary/30 transition-colors">
                                  <p className="font-bold text-sm text-foreground">{lang.code}</p>
                                  <p className="text-[10px] text-muted-foreground">{lang.name}</p>
                                  <p className="text-[10px] text-primary font-medium">{lang.level}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Professional experience */}
                          <div className="mb-5">
                            <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">
                              Expériences professionnelles
                            </p>
                            {p.experiences.map((exp, idx) => (
                              <div key={idx} className="flex items-start gap-2">
                                <div className="w-2 h-2 rounded-full bg-accent mt-1.5 shrink-0" />
                                <div>
                                  <p className="font-semibold text-sm text-foreground">{exp.company}</p>
                                  <p className="text-xs text-muted-foreground">{exp.role} — {exp.period}</p>
                                  <p className="text-xs text-accent flex items-center gap-1 mt-0.5">🏆 · Résultat: {exp.result}</p>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* CTA Button */}
                          <Link to={`/portecv/${p.id}`}>
                            <button className="w-full py-3 rounded-full bg-accent text-accent-foreground font-semibold text-sm hover:bg-accent/90 transition-colors shadow-sm">
                              Consulter le PorteCV
                            </button>
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Floating comparison button */}
              <AnimatePresence>
                <motion.div
                  className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: "spring" as const, stiffness: 300, damping: 25 }}
                >
                  <motion.button
                    onClick={handleLaunchComparison}
                    className={`flex items-center gap-2 px-6 py-3 rounded-full shadow-xl font-medium text-sm transition-all ${
                      selectedIds.size >= 2
                        ? "bg-primary text-primary-foreground hover:shadow-2xl hover:scale-105"
                        : "bg-accent text-accent-foreground hover:shadow-2xl hover:scale-105"
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <BarChart3 className="w-4 h-4" />
                    {selectedIds.size >= 2
                      ? `Comparer ${selectedIds.size} profils`
                      : selectedIds.size === 1
                      ? "Sélectionnez 1 profil de plus"
                      : "⭐ Sélectionnez des profils à comparer"
                    }
                    {selectedIds.size > 0 && (
                      <Badge className="bg-white/20 text-inherit border-0 ml-1">
                        {selectedIds.size}/4
                      </Badge>
                    )}
                  </motion.button>
                </motion.div>
              </AnimatePresence>

              {/* Load more */}
              {hasMore && (
                <div className="text-center mt-8 mb-16">
                  <Button onClick={handleLoadMore} disabled={isLoading} variant="outline" className="px-8 py-5 rounded-full font-medium">
                    {isLoading ? (
                      <><span className="animate-spin mr-2">⏳</span>Chargement...</>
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

      {/* Comparison Modal */}
      <ComparisonModal
        open={showComparison}
        onClose={() => setShowComparison(false)}
        profiles={selectedProfiles}
      />
    </div>
  );
};

export default CVTheque;