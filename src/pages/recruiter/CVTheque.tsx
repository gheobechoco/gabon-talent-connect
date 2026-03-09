import { useState } from "react";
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
  ChevronDown, 
  X, 
  RotateCcw,
  Library,
  Heart,
  Play,
} from "lucide-react";

// Cover images for the cards
const coverImages = [
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&h=300&fit=crop",
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&h=300&fit=crop",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600&h=300&fit=crop",
  "https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=600&h=300&fit=crop",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=600&h=300&fit=crop",
  "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=600&h=300&fit=crop",
];

// Profils avec langues et expériences
const allProfiles = [
  { id: "marie-ndong", name: "Marie Ndong", diplome: "Master 2 Management", niveau: "Bac+5", localisation: "Libreville", disponibilite: "Immédiate", domaines: ["Management stratégique", "Audit Interne"], score: 92, certifie: true, photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200", filiere: "Commerce", level: "Master 2",
    languages: [{ code: "FR", name: "Français", level: "C2 · Natif" }, { code: "GB", name: "Anglais", level: "C1 · Avancé" }, { code: "DE", name: "Allemand", level: "A2 · Élém." }],
    experiences: [{ company: "Cabinet d'Audit Central", role: "Analyste Junior (Stage)", period: "2023", result: "+10% optimisation process" }],
  },
  { id: "jean-pierre-mba", name: "Jean-Pierre Mba", diplome: "Master 1 Ingénierie", niveau: "Bac+4", localisation: "Port-Gentil", disponibilite: "Juin 2025", domaines: ["Ingénierie Systèmes", "Cyber-sécurité"], score: 85, certifie: true, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200", filiere: "Informatique", level: "Master 1",
    languages: [{ code: "FR", name: "Français", level: "C2 · Natif" }, { code: "GB", name: "Anglais", level: "B2 · Interm." }],
    experiences: [{ company: "TechGabon SARL", role: "Développeur Systèmes", period: "2022-2023", result: "Architecture sécurisée déployée" }],
  },
  { id: "christelle-ondo", name: "Christelle Ondo", diplome: "Licence 3 Droit & RH", niveau: "Bac+3", localisation: "Franceville", disponibilite: "Immédiate", domaines: ["Droit & Fiscalité", "Ressources Humaines"], score: 78, certifie: true, photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200", filiere: "Droit", level: "Licence 3",
    languages: [{ code: "FR", name: "Français", level: "C2 · Natif" }, { code: "GB", name: "Anglais", level: "B1 · Interm." }, { code: "ES", name: "Espagnol", level: "A2 · Élém." }],
    experiences: [{ company: "Cabinet Juridique Mbeng", role: "Assistante Juridique (Stage)", period: "Été 2023", result: "Rédaction de 15 actes" }],
  },
  { id: "alain-akoure", name: "Alain Akouré", diplome: "Licence 2 Gestion", niveau: "Bac+2", localisation: "Libreville", disponibilite: "Stage", domaines: ["Communication", "Gestion de projet"], score: 80, certifie: true, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", filiere: "Gestion", level: "Licence 2",
    languages: [{ code: "FR", name: "Français", level: "C2 · Natif" }, { code: "GB", name: "Anglais", level: "B1 · Interm." }],
    experiences: [{ company: "Association Jeunesse Active", role: "Chargé de Communication", period: "2023", result: "+200 abonnés réseaux" }],
  },
  { id: "sarah-ntoul", name: "Sarah Ntoul", diplome: "Licence 1 Généraliste", niveau: "Bac+1", localisation: "Oyem", disponibilite: "Alternance", domaines: ["Excel", "Anglais", "Négociation"], score: 74, certifie: true, photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200", filiere: "Commerce", level: "Licence 1",
    languages: [{ code: "FR", name: "Français", level: "C2 · Natif" }, { code: "GB", name: "Anglais", level: "B2 · Interm." }, { code: "ES", name: "Espagnol", level: "B1 · Interm." }],
    experiences: [{ company: "Restaurant Chez Maman Gabonaise", role: "Serveur & Gestion de Salle", period: "Étés 2022-2023", result: "+15% de pourboires" }],
  },
  { id: "sergent-lazare", name: "Sergent Lazare", diplome: "Licence Génie Civil", niveau: "Bac+3", localisation: "Libreville", disponibilite: "Stage", domaines: ["AutoCAD", "BIM", "Métré"], score: 98, certifie: true, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", filiere: "Informatique", level: "Licence 3",
    languages: [{ code: "FR", name: "Français", level: "C2 · Natif" }, { code: "GB", name: "Anglais", level: "B2 · Interm." }, { code: "ES", name: "Espagnol", level: "A1 · Déb." }],
    experiences: [{ company: "BTP Gabon Construction", role: "Assistant Chef de Chantier", period: "2023", result: "Suivi de 3 chantiers" }],
  },
  { id: "ange-mboumba", name: "Ange Mboumba", diplome: "Master 1 Marketing", niveau: "Bac+4", localisation: "Libreville", disponibilite: "Immédiate", domaines: ["Marketing Digital", "Community Management"], score: 88, certifie: true, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", filiere: "Marketing", level: "Master 1",
    languages: [{ code: "FR", name: "Français", level: "C2 · Natif" }, { code: "GB", name: "Anglais", level: "C1 · Avancé" }],
    experiences: [{ company: "Digital Agency LBV", role: "Community Manager Junior", period: "2023-2024", result: "+45% engagement" }],
  },
  { id: "prisca-obiang", name: "Prisca Obiang", diplome: "Licence 3 Communication", niveau: "Bac+3", localisation: "Port-Gentil", disponibilite: "Stage", domaines: ["Communication", "Relations Publiques"], score: 82, certifie: true, photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200", filiere: "Communication", level: "Licence 3",
    languages: [{ code: "FR", name: "Français", level: "C2 · Natif" }, { code: "GB", name: "Anglais", level: "B1 · Interm." }],
    experiences: [{ company: "Radio Gabon", role: "Stagiaire Communication", period: "2023", result: "Rédaction de 20 communiqués" }],
  },
  { id: "franck-mihindou", name: "Franck Mihindou", diplome: "Master 2 Finance", niveau: "Bac+5", localisation: "Franceville", disponibilite: "CDI", domaines: ["Finance", "Comptabilité", "Audit"], score: 91, certifie: true, photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200", filiere: "Finance", level: "Master 2",
    languages: [{ code: "FR", name: "Français", level: "C2 · Natif" }, { code: "GB", name: "Anglais", level: "B2 · Interm." }, { code: "ES", name: "Espagnol", level: "A2 · Élém." }],
    experiences: [{ company: "Banque Populaire du Gabon", role: "Analyste Financier (Stage)", period: "2023", result: "Analyse de 50+ dossiers" }],
  },
  { id: "melanie-nguema", name: "Mélanie Nguema", diplome: "Licence 2 RH", niveau: "Bac+2", localisation: "Oyem", disponibilite: "Alternance", domaines: ["Ressources Humaines", "Recrutement"], score: 76, certifie: true, photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200", filiere: "RH", level: "Licence 2",
    languages: [{ code: "FR", name: "Français", level: "C2 · Natif" }, { code: "GB", name: "Anglais", level: "A2 · Élém." }],
    experiences: [{ company: "Cabinet RH Solutions", role: "Assistante RH", period: "Été 2023", result: "Tri de 100+ CV" }],
  },
  { id: "steeve-moussavou", name: "Steeve Moussavou", diplome: "Master 1 Informatique", niveau: "Bac+4", localisation: "Libreville", disponibilite: "CDI", domaines: ["Développement", "Base de données"], score: 89, certifie: true, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", filiere: "Informatique", level: "Master 1",
    languages: [{ code: "FR", name: "Français", level: "C2 · Natif" }, { code: "GB", name: "Anglais", level: "B2 · Interm." }],
    experiences: [{ company: "StartApp Gabon", role: "Développeur Full-Stack", period: "2022-2024", result: "3 apps en production" }],
  },
  { id: "sandra-moussodji", name: "Sandra Moussodji", diplome: "Master 2 Marketing", niveau: "Bac+5", localisation: "Port-Gentil", disponibilite: "Immédiate", domaines: ["Marketing Stratégique", "Branding"], score: 93, certifie: true, photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200", filiere: "Marketing", level: "Master 2",
    languages: [{ code: "FR", name: "Français", level: "C2 · Natif" }, { code: "GB", name: "Anglais", level: "C1 · Avancé" }, { code: "ES", name: "Espagnol", level: "B1 · Interm." }],
    experiences: [{ company: "Agence Créative POG", role: "Chargée de Branding", period: "2023-2024", result: "+30% notoriété marque" }],
  },
];

const niveauTabs = ["Tous", "Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2"];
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
            </p>
            <Badge variant="secondary" className="text-xs gap-1">
              <CheckCircle2 className="w-3 h-3" /> Talents vérifiés
            </Badge>
          </div>
        </div>

        {/* Grid - Nouveau design type image de référence */}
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
                {displayedProfiles.map((p, i) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.4, delay: i * 0.08 }}
                    className="relative group"
                  >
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

                    <div className="bg-card rounded-2xl shadow-md hover:shadow-xl transition-all border border-border overflow-hidden">
                      {/* Cover image with play button */}
                      <div className="relative h-44 overflow-hidden">
                        <img 
                          src={coverImages[i % coverImages.length]} 
                          alt="Cover" 
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                        {/* Play button */}
                        <button className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white hover:scale-110 transition-all">
                          <Play className="w-5 h-5 text-foreground ml-0.5" />
                        </button>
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
                                <p className="text-xs text-muted-foreground">
                                  {exp.role} — {exp.period}
                                </p>
                                <p className="text-xs text-accent flex items-center gap-1 mt-0.5">
                                  🏆 · Résultat: {exp.result}
                                </p>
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
                ))}
              </div>

              {/* Floating comparison button */}
              <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
                <button className="flex items-center gap-2 px-6 py-3 bg-accent text-accent-foreground rounded-full shadow-xl hover:shadow-2xl hover:scale-105 transition-all font-medium text-sm">
                  ⭐ Lancer la comparaison
                </button>
              </div>

              {/* Load more */}
              {hasMore && (
                <div className="text-center mt-8 mb-16">
                  <Button
                    onClick={handleLoadMore}
                    disabled={isLoading}
                    variant="outline"
                    className="px-8 py-5 rounded-full font-medium"
                  >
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
    </div>
  );
};

export default CVTheque;
