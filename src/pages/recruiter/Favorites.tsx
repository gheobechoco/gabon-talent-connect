import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useFavorites } from "@/hooks/useFavorites";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { 
  Heart, 
  Plus, 
  MapPin, 
  CheckCircle2, 
  Briefcase,
  DollarSign,
  Trash2,
  Star,
  Bell,
  Calendar,
  X
} from "lucide-react";

// Interface pour les listes personnalisées
interface CustomList {
  id: string;
  name: string;
  count: number;
  createdAt: string;
}

const tabs = [
  { label: "Tous", value: "all", icon: Heart, path: "/recruiter/favoris" },
  { label: "News", value: "news", icon: Bell, path: "/news" },
  { label: "Calendrier", value: "calendar", icon: Calendar, path: "/calendrier" },
];

// Données initiales des listes
const initialLists: CustomList[] = [
  { id: "1", name: "Talents prioritaires", count: 3, createdAt: new Date().toISOString() },
  { id: "2", name: "À recontacter", count: 2, createdAt: new Date().toISOString() },
  { id: "3", name: "Profil technique", count: 1, createdAt: new Date().toISOString() },
];

const Favorites = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { favoriteJobs, loading, toggleSave, refresh } = useFavorites();
  
  const [activeTab, setActiveTab] = useState("all");
  const [newListName, setNewListName] = useState("");
  const [lists, setLists] = useState<CustomList[]>(() => {
    // Charger les listes depuis localStorage
    const saved = localStorage.getItem(`custom-lists-${user?.id}`);
    return saved ? JSON.parse(saved) : initialLists;
  });
  const [selectedList, setSelectedList] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      refresh();
      // Charger les listes depuis localStorage
      const saved = localStorage.getItem(`custom-lists-${user.id}`);
      if (saved) {
        setLists(JSON.parse(saved));
      }
    }
  }, [user]);

  // Sauvegarder les listes dans localStorage quand elles changent
  useEffect(() => {
    if (user) {
      localStorage.setItem(`custom-lists-${user.id}`, JSON.stringify(lists));
    }
  }, [lists, user]);

  const handleRemoveFromFavorites = async (jobId: string) => {
    await toggleSave(jobId);
  };

  const handleTabClick = (tabValue: string, path: string) => {
    setActiveTab(tabValue);
    if (tabValue !== "all") {
      navigate(path);
    }
  };

  const handleAddList = () => {
    if (!newListName.trim()) {
      toast({
        title: "Nom requis",
        description: "Veuillez entrer un nom pour la liste",
        variant: "destructive",
      });
      return;
    }

    // Vérifier si le nom existe déjà
    if (lists.some(list => list.name.toLowerCase() === newListName.trim().toLowerCase())) {
      toast({
        title: "Nom déjà utilisé",
        description: "Une liste avec ce nom existe déjà",
        variant: "destructive",
      });
      return;
    }

    const newList: CustomList = {
      id: Date.now().toString(),
      name: newListName.trim(),
      count: 0,
      createdAt: new Date().toISOString(),
    };

    setLists([...lists, newList]);
    setNewListName("");

    toast({
      title: "Liste créée",
      description: `La liste "${newList.name}" a été créée`,
    });
  };

  const handleDeleteList = (listId: string, listName: string) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer la liste "${listName}" ?`)) {
      setLists(lists.filter(list => list.id !== listId));
      if (selectedList === listId) {
        setSelectedList(null);
      }
      toast({
        title: "Liste supprimée",
        description: `La liste "${listName}" a été supprimée`,
      });
    }
  };

  const handleAddToSelectedList = (jobId: string) => {
    if (!selectedList) {
      toast({
        title: "Liste non sélectionnée",
        description: "Veuillez sélectionner une liste d'abord",
        variant: "destructive",
      });
      return;
    }

    // Ici, vous pourriez implémenter la logique pour ajouter un job à une liste spécifique
    // Pour l'instant, on simule juste une notification
    const list = lists.find(l => l.id === selectedList);
    toast({
      title: "Ajouté à la liste",
      description: `Profil ajouté à "${list?.name}"`,
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-muted/30 flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-6 max-w-2xl">
          <Card className="p-8 text-center">
            <Heart className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">Connectez-vous pour voir vos favoris</h2>
            <p className="text-muted-foreground mb-4">
              Vous devez être connecté pour accéder à vos listes personnalisées.
            </p>
            <Link to="/auth">
              <Button className="bg-accent hover:bg-accent/90">Se connecter</Button>
            </Link>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-6 max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <Heart className="w-6 h-6 text-accent fill-accent" />
          <h1 className="text-2xl font-bold text-foreground">Mes listes personnalisées</h1>
        </div>

        {/* Tabs avec navigation */}
        <div className="flex gap-2 mb-6">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.value}
                onClick={() => handleTabClick(t.value, t.path)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeTab === t.value 
                    ? "bg-accent text-accent-foreground" 
                    : "bg-card border border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                <Icon className={`w-4 h-4 ${activeTab === t.value ? "fill-current" : ""}`} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Lists - avec fonctionnalité d'ajout */}
        <Card className="p-4 rounded-xl mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">Mes listes</h3>
            {selectedList && (
              <Badge variant="secondary" className="bg-accent/10 text-accent">
                Liste sélectionnée
              </Badge>
            )}
          </div>
          
          <div className="space-y-2 mb-3">
            {lists.map((list) => (
              <div
                key={list.id}
                className={`flex items-center justify-between p-2 rounded-lg transition-colors cursor-pointer ${
                  selectedList === list.id 
                    ? 'bg-accent/10 border border-accent/30' 
                    : 'hover:bg-muted/50'
                }`}
                onClick={() => setSelectedList(list.id)}
              >
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-sm text-foreground">{list.name}</span>
                  {selectedList === list.id && (
                    <Badge variant="outline" className="text-[10px] bg-accent/5">
                      Sélectionné
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{list.count}</Badge>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteList(list.id, list.name);
                    }}
                    className="p-1 hover:bg-destructive/10 rounded-full transition-colors"
                    title="Supprimer la liste"
                  >
                    <X className="w-3 h-3 text-muted-foreground hover:text-destructive" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Formulaire d'ajout de liste */}
          <div className="flex gap-2">
            <Input 
              value={newListName} 
              onChange={(e) => setNewListName(e.target.value)} 
              placeholder="Nouvelle liste..." 
              className="text-sm rounded-lg"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleAddList();
                }
              }}
            />
            <Button 
              size="sm" 
              variant="outline" 
              className="gap-1 shrink-0"
              onClick={handleAddList}
            >
              <Plus className="w-3 h-3" /> 
              Ajouter
            </Button>
          </div>

          {/* Message d'aide */}
          <p className="text-xs text-muted-foreground mt-3">
            Cliquez sur une liste pour la sélectionner, puis sur le bouton cœur d'un profil pour l'ajouter.
          </p>
        </Card>

        {/* Profiles */}
        <div className="space-y-4">
          <h2 className="font-semibold text-foreground">
            Talents sauvegardés ({favoriteJobs.length})
            {selectedList && (
              <span className="ml-2 text-sm text-accent">
                (Ajouter à la liste sélectionnée)
              </span>
            )}
          </h2>
          
          {loading ? (
            // Skeleton loading
            Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="p-4 rounded-xl">
                <div className="flex gap-3">
                  <Skeleton className="w-14 h-14 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                </div>
              </Card>
            ))
          ) : favoriteJobs.length === 0 ? (
            <Card className="p-8 text-center">
              <Heart className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-semibold mb-2">Aucun favori pour le moment</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Commencez à sauvegarder des offres d'emploi pour les retrouver ici.
              </p>
              <Link to="/jobs">
                <Button variant="outline">Parcourir les offres</Button>
              </Link>
            </Card>
          ) : (
            favoriteJobs.map((job, index) => (
              <motion.div 
                key={job.id} 
                initial={{ opacity: 0, y: 10 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-4 rounded-xl hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-xl shrink-0">
                      {job.company.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-foreground">{job.title}</h3>
                          <p className="text-sm text-muted-foreground">{job.company}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs bg-primary/5 text-primary border-primary/20 font-bold">
                            92%
                          </Badge>
                          <button 
                            onClick={() => handleRemoveFromFavorites(job.id)}
                            className="p-1.5 hover:bg-muted rounded-full transition-colors"
                            title="Retirer des favoris"
                          >
                            <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <Badge variant="outline" className="gap-1 text-xs">
                          <Briefcase className="w-3 h-3" /> {job.contractType}
                        </Badge>
                        <Badge variant="outline" className="gap-1 text-xs">
                          <MapPin className="w-3 h-3" /> {job.location}
                        </Badge>
                        <Badge className="bg-accent/10 text-accent border-accent/30 gap-1 text-xs">
                          <DollarSign className="w-3 h-3" /> {job.salary}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2 mt-3">
                        <Badge variant="secondary" className="text-[10px] bg-primary/10">
                          Talents prioritaires
                        </Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Star className="w-3 h-3 fill-accent text-accent" />
                          Sauvegardé le {new Date(job.savedAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mt-3">
                        <Link to={`/jobs/${job.id}`}>
                          <Button size="sm" className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-lg text-xs gap-1 font-semibold">
                            Voir l'offre
                          </Button>
                        </Link>
                        <Badge className="bg-emerald-100 text-emerald-700 border-0 text-[10px] flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Certifié
                        </Badge>
                        {selectedList && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="ml-auto text-accent border-accent/30 hover:bg-accent/10"
                            onClick={() => handleAddToSelectedList(job.id)}
                            title="Ajouter à la liste sélectionnée"
                          >
                            <Plus className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))
          )}
        </div>

        {/* Navigation rapide vers les autres sections */}
        <div className="grid grid-cols-2 gap-3 mt-8">
          <Link to="/news">
            <Card className="p-4 text-center hover:shadow-md transition-all cursor-pointer">
              <Bell className="w-6 h-6 mx-auto mb-2 text-accent" />
              <p className="text-sm font-medium">Actualités</p>
              <p className="text-xs text-muted-foreground">Voir les notifications</p>
            </Card>
          </Link>
          <Link to="/calendrier">
            <Card className="p-4 text-center hover:shadow-md transition-all cursor-pointer">
              <Calendar className="w-6 h-6 mx-auto mb-2 text-accent" />
              <p className="text-sm font-medium">Calendrier</p>
              <p className="text-xs text-muted-foreground">Gérer vos rendez-vous</p>
            </Card>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Favorites;