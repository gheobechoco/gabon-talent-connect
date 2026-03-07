import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorites } from "@/hooks/useFavorites";
import { useToast } from "@/hooks/use-toast";
import { 
  Search, 
  Filter, 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  Eye, 
  ChevronDown, 
  X, 
  RotateCcw,
  Library,
  Heart,
  Star,
  Bookmark
} from "lucide-react";

// Tous les profils disponibles (inchangé)
const allProfiles = [
  { id: "marie-ndong", name: "Marie Ndong", diplome: "Master 2 Management", niveau: "Bac+5", localisation: "Libreville", disponibilite: "Immédiate", domaines: ["Management stratégique", "Audit Interne"], score: 92, certifie: true, photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200", filiere: "Commerce", level: "Master 2" },
  { id: "jean-pierre-mba", name: "Jean-Pierre Mba", diplome: "Master 1 Ingénierie", niveau: "Bac+4", localisation: "Port-Gentil", disponibilite: "Juin 2025", domaines: ["Ingénierie Systèmes", "Cyber-sécurité"], score: 85, certifie: true, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200", filiere: "Informatique", level: "Master 1" },
  { id: "christelle-ondo", name: "Christelle Ondo", diplome: "Licence 3 Droit & RH", niveau: "Bac+3", localisation: "Franceville", disponibilite: "Immédiate", domaines: ["Droit & Fiscalité", "Ressources Humaines"], score: 78, certifie: true, photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200", filiere: "Droit", level: "Licence 3" },
  { id: "alain-akoure", name: "Alain Akouré", diplome: "Licence 2 Gestion", niveau: "Bac+2", localisation: "Libreville", disponibilite: "Stage", domaines: ["Communication", "Gestion de projet"], score: 80, certifie: true, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", filiere: "Gestion", level: "Licence 2" },
  { id: "sarah-ntoul", name: "Sarah Ntoul", diplome: "Licence 1 Généraliste", niveau: "Bac+1", localisation: "Oyem", disponibilite: "Alternance", domaines: ["Excel", "Anglais", "Négociation"], score: 74, certifie: true, photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200", filiere: "Commerce", level: "Licence 1" },
  { id: "sergent-lazare", name: "Sergent Lazare", diplome: "Licence Génie Civil", niveau: "Bac+3", localisation: "Libreville", disponibilite: "Stage", domaines: ["AutoCAD", "BIM", "Métré"], score: 98, certifie: true, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", filiere: "Informatique", level: "Licence 3" },
  { id: "ange-mboumba", name: "Ange Mboumba", diplome: "Master 1 Marketing", niveau: "Bac+4", localisation: "Libreville", disponibilite: "Immédiate", domaines: ["Marketing Digital", "Community Management"], score: 88, certifie: true, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", filiere: "Marketing", level: "Master 1" },
  { id: "prisca-obiang", name: "Prisca Obiang", diplome: "Licence 3 Communication", niveau: "Bac+3", localisation: "Port-Gentil", disponibilite: "Stage", domaines: ["Communication", "Relations Publiques"], score: 82, certifie: true, photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200", filiere: "Communication", level: "Licence 3" },
  { id: "franck-mihindou", name: "Franck Mihindou", diplome: "Master 2 Finance", niveau: "Bac+5", localisation: "Franceville", disponibilite: "CDI", domaines: ["Finance", "Comptabilité", "Audit"], score: 91, certifie: true, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200", filiere: "Finance", level: "Master 2" },
  { id: "melanie-nguema", name: "Mélanie Nguema", diplome: "Licence 2 RH", niveau: "Bac+2", localisation: "Oyem", disponibilite: "Alternance", domaines: ["Ressources Humaines", "Recrutement"], score: 76, certifie: true, photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200", filiere: "RH", level: "Licence 2" },
  { id: "steeve-moussavou", name: "Steeve Moussavou", diplome: "Master 1 Informatique", niveau: "Bac+4", localisation: "Libreville", disponibilite: "CDI", domaines: ["Développement", "Base de données"], score: 89, certifie: true, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", filiere: "Informatique", level: "Master 1" },
  { id: "sandra-moussodji", name: "Sandra Moussodji", diplome: "Master 2 Marketing", niveau: "Bac+5", localisation: "Port-Gentil", disponibilite: "Immédiate", domaines: ["Marketing Stratégique", "Branding"], score: 93, certifie: true, photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200", filiere: "Marketing", level: "Master 2" },
];

const niveauOptions = ["Tous", "Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2", "BTS", "DUT"];
const filiereOptions = ["Toutes", "Informatique", "Commerce", "Gestion", "Marketing", "Droit", "Santé", "Finance", "RH", "Communication"];
const dispoOptions = ["Toutes", "Immédiate", "Stage", "Alternance", "CDI", "CDD"];
const locOptions = ["Toutes", "Libreville", "Port-Gentil", "Franceville", "Oyem", "Moanda"];

const ITEMS_PER_PAGE = 6;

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

  const isRecruiter = primaryRole === "recruiter";
  const favoriteCount = getFavoriteCount();

  // Filtrer les profils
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

  // Profils à afficher (paginés)
  const displayedProfiles = filtered.slice(0, displayCount);
  const hasMore = displayedProfiles.length < filtered.length;

  const resetFilters = () => { 
    setNiveau("Tous"); 
    setFiliere("Toutes"); 
    setDispo("Toutes"); 
    setLoc("Toutes"); 
    setSearchQuery("");
    setDisplayCount(ITEMS_PER_PAGE);
  };

  const handleLoadMore = () => {
    setIsLoading(true);
    // Simuler un chargement
    setTimeout(() => {
      setDisplayCount(prev => prev + ITEMS_PER_PAGE);
      setIsLoading(false);
    }, 800);
  };

  const handleToggleFavorite = (profile: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Connectez-vous pour ajouter des profils aux favoris",
        variant: "destructive",
      });
      return;
    }

    if (!isRecruiter) {
      toast({
        title: "Action réservée",
        description: "Seuls les recruteurs peuvent ajouter des profils aux favoris",
        variant: "destructive",
      });
      return;
    }

    toggleSave(profile.id, {
      title: profile.name,
      company: profile.diplome,
      location: profile.localisation,
      contractType: profile.disponibilite,
      salary: "À discuter"
    });
  };

  const getScoreColor = (s: number) => {
    if (s >= 85) return "text-emerald-600 bg-emerald-50";
    if (s >= 70) return "text-blue-600 bg-blue-50";
    return "text-muted-foreground bg-muted";
  };

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Header */}
        <section className="gradient-hero text-primary-foreground py-12 text-center">
          <div className="container mx-auto px-4">
            <Library className="w-12 h-12 mx-auto mb-3 text-primary-foreground" />
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">CVthèque PorteCV</h1>
            <p className="text-primary-foreground/80 max-w-xl mx-auto text-sm">
              Accédez à une base de talents qualifiés du Gabon et d'Afrique Centrale
            </p>
          </div>
        </section>

        {/* Barre d'actions - DÉPLACÉE PLUS HAUT POUR ÊTRE VISIBLE */}
        <div className="container mx-auto px-4 mt-4">
          <div className="flex items-center justify-between bg-card rounded-xl p-4 shadow-sm border border-border">
            <div className="flex items-center gap-2">
              <Heart className={`w-5 h-5 ${favoriteCount > 0 ? 'fill-accent text-accent' : 'text-muted-foreground'}`} />
              <span className="text-sm font-medium">Mes favoris</span>
            </div>
            <Link to="/recruiter/favoris">
              <Button 
                variant="outline" 
                size="sm" 
                className="gap-2 rounded-full"
              >
                Voir mes favoris
                {favoriteCount > 0 && (
                  <Badge variant="secondary" className="ml-1 bg-accent text-white">
                    {favoriteCount}
                  </Badge>
                )}
              </Button>
            </Link>
          </div>
        </div>

        {/* Search + Filters - DÉPLACÉ PLUS BAS AVEC UN ESPACEMENT */}
        <div className="container mx-auto px-4 mt-6 relative z-10">
          <div className="bg-card rounded-2xl shadow-lg border border-border p-5">
            <div className="flex gap-3 items-center">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Profil, école, talent..."
                  className="w-full h-12 pl-12 pr-10 rounded-full border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="absolute right-4 top-1/2 -translate-y-1/2">
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                )}
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-6 h-12 rounded-full border border-border bg-card text-foreground font-medium hover:bg-muted/50 transition-colors shrink-0"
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
                      { label: "Niveau", value: niveau, setter: setNiveau, options: niveauOptions },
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

        {/* Stats */}
        <div className="container mx-auto px-4 mt-6 mb-2">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{filtered.length}</span> profils disponibles
              {displayedProfiles.length < filtered.length && (
                <span className="ml-2 text-xs">(affichage {displayedProfiles.length})</span>
              )}
            </p>
            <Badge variant="secondary" className="text-xs gap-1">
              <CheckCircle2 className="w-3 h-3" /> Talents vérifiés
            </Badge>
          </div>
        </div>

        {/* Grid (inchangé) */}
        <div className="container mx-auto px-4 py-4">
          {displayedProfiles.length === 0 ? (
            <div className="text-center py-12 bg-card rounded-2xl border border-border">
              <Library className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-xl font-semibold mb-2">Aucun profil trouvé</h3>
              <p className="text-muted-foreground mb-4">
                Aucun profil ne correspond à vos critères de recherche.
              </p>
              <Button onClick={resetFilters} variant="outline">
                Réinitialiser les filtres
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayedProfiles.map((p, i) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.4, delay: i * 0.08 }}
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    className="relative group"
                  >
                    {/* Bouton favoris pour les recruteurs - TOUJOURS VISIBLE */}
                    {isRecruiter && (
                      <button
                        onClick={(e) => handleToggleFavorite(p, e)}
                        className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 backdrop-blur-sm shadow-md hover:bg-white transition-all border border-gray-200"
                        title={isSaved(p.id) ? "Retirer des favoris" : "Ajouter aux favoris"}
                      >
                        <Heart 
                          className={`w-5 h-5 transition-colors ${
                            isSaved(p.id) ? "fill-accent text-accent" : "text-muted-foreground hover:text-accent"
                          }`} 
                        />
                      </button>
                    )}

                    <div className="bg-card rounded-[20px] shadow-md hover:shadow-xl transition-all border border-border p-5 text-center">
                      {/* Photo */}
                      <div className="w-20 h-20 rounded-full mx-auto mb-3 overflow-hidden border-[3px] border-card shadow-md relative">
                        <img src={p.photo} alt={p.name} className="w-full h-full object-cover" />
                        {p.certifie && (
                          <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-0.5 border-2 border-white">
                            <CheckCircle2 className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </div>

                      {/* Certified badge */}
                      {p.certifie && (
                        <div className="flex justify-center mb-2">
                          <Badge className="bg-foreground text-background border-0 text-[11px] gap-1 px-3 py-0.5 rounded-full">
                            <CheckCircle2 className="w-3 h-3" /> Certifié
                          </Badge>
                        </div>
                      )}

                      {/* Name & diploma */}
                      <h3 className="font-bold text-lg text-foreground mb-1">{p.name}</h3>
                      <p className="text-sm text-primary mb-3">{p.diplome}</p>

                      {/* Location + availability */}
                      <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground mb-4">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{p.localisation}</span>
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{p.disponibilite}</span>
                      </div>

                      {/* Domains */}
                      <div className="flex flex-wrap justify-center gap-1.5 mb-4">
                        {p.domaines.slice(0, 3).map((d) => (
                          <span key={d} className="bg-muted text-muted-foreground text-[11px] px-2.5 py-1 rounded-xl">{d}</span>
                        ))}
                      </div>

                      {/* Score */}
                      <div className="flex items-center justify-between mb-4 px-2">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Star className="w-3 h-3" /> Compatibilité
                        </span>
                        <span className={`text-sm font-semibold px-3 py-1 rounded-full ${getScoreColor(p.score)}`}>{p.score}%</span>
                      </div>

                      {/* CTA */}
                      <Link to={`/portecv/${p.id}`}>
                        <button className="w-full py-2.5 rounded-full bg-foreground text-background text-sm font-medium hover:bg-foreground/90 transition-colors flex items-center justify-center gap-2">
                          <Eye className="w-4 h-4" /> Voir le PorteCV
                        </button>
                      </Link>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Load more */}
              {hasMore && (
                <div className="text-center mt-8 mb-12">
                  <Button
                    onClick={handleLoadMore}
                    disabled={isLoading}
                    className="px-8 py-6 rounded-full bg-card border border-border text-foreground font-medium hover:bg-muted/50 transition-colors shadow-md hover:shadow-lg"
                  >
                    {isLoading ? (
                      <>
                        <span className="animate-spin mr-2">⏳</span>
                        Chargement...
                      </>
                    ) : (
                      <>
                        Charger plus de profils ({filtered.length - displayedProfiles.length} restants)
                      </>
                    )}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CVTheque;