import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { 
  Bell, Heart, Eye, MapPin, CheckCircle2, 
  Clock, UserPlus, Briefcase, School, Award,
  Filter, ChevronDown, X, Star
} from "lucide-react";

interface NewsItem {
  id: string;
  type: "new_profile" | "new_job" | "certification" | "message";
  title: string;
  description: string;
  time: string;
  date: string;
  read: boolean;
  important: boolean;
  profile?: {
    name: string;
    photo: string;
    diplome: string;
    ecole?: string;
  };
  job?: {
    title: string;
    company: string;
    location: string;
  };
}

// Données mockées des notifications
const mockNews: NewsItem[] = [
  {
    id: "1",
    type: "new_profile",
    title: "Nouveau profil certifié",
    description: "Sergent Lazare a rejoint la CVthèque",
    time: "Il y a 2 heures",
    date: "2026-02-25",
    read: false,
    important: true,
    profile: {
      name: "Sergent Lazare",
      photo: "https://images.unsplash.com/photo-1605980776566-0486c3ac7617?w=200&h=200&fit=crop&crop=faces&q=80&auto=format",
      diplome: "Licence Génie Civil",
      ecole: "ESTIC"
    }
  },
  {
    id: "2",
    type: "new_job",
    title: "Nouvelle offre d'emploi",
    description: "Développeur Fullstack chez Total Gabon",
    time: "Il y a 5 heures",
    date: "2026-02-25",
    read: false,
    important: false,
    job: {
      title: "Développeur Fullstack",
      company: "Total Gabon",
      location: "Libreville"
    }
  },
  {
    id: "3",
    type: "certification",
    title: "Certification obtenue",
    description: "Marie Ndong a obtenu sa certification Master 2",
    time: "Hier",
    date: "2026-02-24",
    read: true,
    important: true,
    profile: {
      name: "Marie Ndong",
      photo: "https://images.unsplash.com/photo-1530785602389-07594beb8b73?w=200&h=200&fit=crop&crop=faces&q=80&auto=format",
      diplome: "Master 2 Management",
      ecole: "SUP DE COM"
    }
  },
  {
    id: "4",
    type: "new_profile",
    title: "Nouveau talent disponible",
    description: "Jean-Pierre Mba est disponible pour un stage",
    time: "Hier",
    date: "2026-02-24",
    read: true,
    important: false,
    profile: {
      name: "Jean-Pierre Mba",
      photo: "https://images.unsplash.com/photo-1595211877493-41a4e5f236b3?w=200&h=200&fit=crop&crop=faces&q=80&auto=format",
      diplome: "Master 1 Ingénierie",
      ecole: "ESTIC"
    }
  },
  {
    id: "5",
    type: "message",
    title: "Message d'un recruteur",
    description: "BGFI Bank souhaite vous rencontrer",
    time: "Il y a 2 jours",
    date: "2026-02-23",
    read: true,
    important: true
  },
  {
    id: "6",
    type: "new_job",
    title: "Offre correspondant à votre profil",
    description: "Chef de projet chez BGFI Bank",
    time: "Il y a 3 jours",
    date: "2026-02-22",
    read: true,
    important: false,
    job: {
      title: "Chef de projet",
      company: "BGFI Bank",
      location: "Libreville"
    }
  }
];

const typeIcons = {
  new_profile: UserPlus,
  new_job: Briefcase,
  certification: Award,
  message: Bell
};

const typeColors = {
  new_profile: "text-blue-500 bg-blue-50",
  new_job: "text-green-500 bg-green-50",
  certification: "text-purple-500 bg-purple-50",
  message: "text-orange-500 bg-orange-50"
};

const News = () => {
  const [filter, setFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [news, setNews] = useState(mockNews);

  const unreadCount = news.filter(n => !n.read).length;

  const markAsRead = (id: string) => {
    setNews(news.map(item => 
      item.id === id ? { ...item, read: true } : item
    ));
  };

  const markAllAsRead = () => {
    setNews(news.map(item => ({ ...item, read: true })));
  };

  const deleteNews = (id: string) => {
    if (window.confirm("Supprimer cette notification ?")) {
      setNews(news.filter(item => item.id !== id));
    }
  };

  const filteredNews = news.filter(item => {
    if (filter === "unread") return !item.read;
    if (filter === "important") return item.important;
    return true;
  });

  const tabs = [
    { label: "Toutes", count: news.length, icon: Bell },
    { label: "Non lues", count: unreadCount, icon: Eye },
    { label: "Importantes", count: news.filter(n => n.important).length, icon: Star },
  ];

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-6 max-w-2xl">
        {/* En-tête */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Bell className="w-6 h-6 text-accent" />
            <h1 className="text-2xl font-bold text-foreground">Actualités</h1>
            {unreadCount > 0 && (
              <Badge className="bg-accent text-white">{unreadCount} non lue(s)</Badge>
            )}
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            Tout marquer comme lu
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.label}
              onClick={() => setFilter(tab.label === "Toutes" ? "all" : tab.label === "Non lues" ? "unread" : "important")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                (tab.label === "Toutes" && filter === "all") ||
                (tab.label === "Non lues" && filter === "unread") ||
                (tab.label === "Importantes" && filter === "important")
                  ? "bg-accent text-accent-foreground shadow-md" 
                  : "bg-card border border-border text-muted-foreground hover:bg-muted/50"
              }`}
            >
              <tab.icon className={`w-4 h-4 ${filter === tab.label ? "fill-current" : ""}`} />
              {tab.label}
              {tab.count > 0 && (
                <Badge variant={filter === tab.label ? "default" : "outline"} className="ml-1">
                  {tab.count}
                </Badge>
              )}
            </button>
          ))}

          {/* Filtre */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card text-muted-foreground hover:bg-muted/50 transition-colors"
          >
            <Filter className="w-4 h-4" />
            Filtres
            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? "rotate-180" : ""}`} />
          </button>
        </div>

        {/* Filtres avancés */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-6"
            >
              <Card className="p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                      Type
                    </label>
                    <select className="w-full h-10 px-3 rounded-lg border border-input bg-background">
                      <option>Tous</option>
                      <option>Nouveaux profils</option>
                      <option>Offres d'emploi</option>
                      <option>Certifications</option>
                      <option>Messages</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                      Période
                    </label>
                    <select className="w-full h-10 px-3 rounded-lg border border-input bg-background">
                      <option>Toutes</option>
                      <option>Aujourd'hui</option>
                      <option>Cette semaine</option>
                      <option>Ce mois</option>
                    </select>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Liste des actualités */}
        <AnimatePresence mode="popLayout">
          {filteredNews.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Card className="p-8 text-center">
                <Bell className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-lg font-semibold mb-2">Aucune actualité</h3>
                <p className="text-muted-foreground">
                  Vous n'avez aucune notification pour le moment.
                </p>
              </Card>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {filteredNews.map((item, index) => {
                const Icon = typeIcons[item.type];
                const colorClass = typeColors[item.type];
                
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ delay: index * 0.05 }}
                    layout
                  >
                    <Card 
                      className={`p-4 hover:shadow-lg transition-all cursor-pointer group ${
                        !item.read ? 'border-l-4 border-l-accent' : ''
                      }`}
                      onClick={() => markAsRead(item.id)}
                    >
                      <div className="flex items-start gap-3">
                        {/* Icône */}
                        <div className={`w-10 h-10 rounded-full ${colorClass} flex items-center justify-center shrink-0`}>
                          <Icon className="w-5 h-5" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-semibold text-foreground flex items-center gap-2">
                                {item.title}
                                {item.important && (
                                  <Star className="w-4 h-4 fill-accent text-accent" />
                                )}
                                {!item.read && (
                                  <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                                )}
                              </h3>
                              <p className="text-sm text-muted-foreground">{item.description}</p>
                            </div>
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                              {item.time}
                            </span>
                          </div>

                          {/* Profil associé */}
                          {item.profile && (
                            <div className="mt-2 flex items-center gap-2 p-2 bg-muted/30 rounded-lg">
                              <img 
                                src={item.profile.photo} 
                                alt={item.profile.name}
                                className="w-8 h-8 rounded-full object-cover"
                              />
                              <div className="flex-1">
                                <p className="text-sm font-medium">{item.profile.name}</p>
                                <p className="text-xs text-muted-foreground">{item.profile.diplome}</p>
                              </div>
                              {item.profile.ecole && (
                                <Badge variant="outline" className="text-[10px]">
                                  <School className="w-3 h-3 mr-1" />
                                  {item.profile.ecole}
                                </Badge>
                              )}
                              <Link to={`/portecv/${item.id}`}>
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                                  <Eye className="w-4 h-4" />
                                </Button>
                              </Link>
                            </div>
                          )}

                          {/* Offre d'emploi associée */}
                          {item.job && (
                            <div className="mt-2 p-2 bg-muted/30 rounded-lg">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="text-sm font-medium">{item.job.title}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {item.job.company} • {item.job.location}
                                  </p>
                                </div>
                                <Link to={`/jobs/${item.id}`}>
                                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                </Link>
                              </div>
                            </div>
                          )}

                          {/* Pied de carte */}
                          <div className="flex items-center justify-between mt-2 pt-2 border-t border-border">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Clock className="w-3 h-3" />
                              {item.time}
                            </div>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              {!item.read && (
                                <Button 
                                  size="sm" 
                                  variant="ghost" 
                                  className="h-7 w-7 p-0"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    markAsRead(item.id);
                                  }}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                              )}
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNews(item.id);
                                }}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
};

export default News;