import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { 
  Calendar, Clock, MapPin, Video, Phone, 
  Users, Briefcase, CheckCircle2, X, Plus,
  ChevronLeft, ChevronRight, Filter, Bell
} from "lucide-react";

interface Event {
  id: string;
  title: string;
  type: "interview" | "meeting" | "reminder" | "deadline";
  date: string;
  time: string;
  duration: string;
  location?: string;
  link?: string;
  participants?: string[];
  description?: string;
  status: "upcoming" | "completed" | "cancelled";
  important: boolean;
  profile?: {
    name: string;
    photo: string;
    role: string;
  };
}

// Données mockées des événements
const mockEvents: Event[] = [
  {
    id: "1",
    title: "Entretien avec Sergent Lazare",
    type: "interview",
    date: "2026-02-26",
    time: "14:30",
    duration: "45 min",
    location: "Visioconférence",
    link: "https://meet.google.com/abc-defg-hij",
    participants: ["Sergent Lazare", "Marie Ndong (RH)"],
    description: "Entretien pour le poste de Développeur Fullstack",
    status: "upcoming",
    important: true,
    profile: {
      name: "Sergent Lazare",
      photo: "https://images.unsplash.com/photo-1605980776566-0486c3ac7617?w=200&h=200&fit=crop&crop=faces&q=80&auto=format",
      role: "Candidat - Génie Civil"
    }
  },
  {
    id: "2",
    title: "Réunion avec SUP DE COM",
    type: "meeting",
    date: "2026-02-27",
    time: "10:00",
    duration: "1h",
    location: "SUP DE COM - Libreville",
    participants: ["Directeur pédagogique", "Responsable stages"],
    description: "Partenariat école-entreprise",
    status: "upcoming",
    important: false
  },
  {
    id: "3",
    title: "Date limite candidature",
    type: "deadline",
    date: "2026-02-28",
    time: "23:59",
    duration: "-",
    description: "Offre Développeur Fullstack - Total Gabon",
    status: "upcoming",
    important: true
  },
  {
    id: "4",
    title: "Entretien avec Marie Ndong",
    type: "interview",
    date: "2026-02-25",
    time: "11:00",
    duration: "30 min",
    location: "Téléphone",
    participants: ["Marie Ndong"],
    description: "Premier contact",
    status: "completed",
    important: false,
    profile: {
      name: "Marie Ndong",
      photo: "https://images.unsplash.com/photo-1530785602389-07594beb8b73?w=200&h=200&fit=crop&crop=faces&q=80&auto=format",
      role: "Candidat - Management"
    }
  },
  {
    id: "5",
    title: "Rappel: Nouveaux profils",
    type: "reminder",
    date: "2026-02-25",
    time: "09:00",
    duration: "-",
    description: "5 nouveaux profils certifiés disponibles",
    status: "completed",
    important: false
  }
];

const typeIcons = {
  interview: Video,
  meeting: Users,
  reminder: Bell,
  deadline: Clock
};

const typeColors = {
  interview: "text-blue-500 bg-blue-50",
  meeting: "text-purple-500 bg-purple-50",
  reminder: "text-orange-500 bg-orange-50",
  deadline: "text-red-500 bg-red-50"
};

const statusColors = {
  upcoming: "bg-green-100 text-green-700 border-green-200",
  completed: "bg-gray-100 text-gray-600 border-gray-200",
  cancelled: "bg-red-100 text-red-700 border-red-200"
};

const Calendrier = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [filter, setFilter] = useState("upcoming");
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showAddEvent, setShowAddEvent] = useState(false);

  // Générer les jours du mois
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay(); // 0 = dimanche, 1 = lundi, etc.
    
    return { daysInMonth, startingDay };
  };

  const { daysInMonth, startingDay } = getDaysInMonth(selectedDate);
  
  const monthNames = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];

  const dayNames = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

  const previousMonth = () => {
    setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1));
  };

  const getEventsForDay = (day: number) => {
    const dateStr = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return mockEvents.filter(e => e.date === dateStr);
  };

  const filteredEvents = mockEvents.filter(e => 
    filter === "all" ? true : e.status === filter
  );

  const upcomingCount = mockEvents.filter(e => e.status === "upcoming").length;

  const tabs = [
    { label: "À venir", count: upcomingCount, icon: Clock },
    { label: "Tous", count: mockEvents.length, icon: Calendar },
    { label: "Terminés", count: mockEvents.filter(e => e.status === "completed").length, icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-6 max-w-4xl">
        {/* En-tête */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Calendar className="w-6 h-6 text-accent" />
            <h1 className="text-2xl font-bold text-foreground">Calendrier</h1>
          </div>
          <Button onClick={() => setShowAddEvent(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Nouvel événement
          </Button>
        </div>

        {/* Navigation du mois */}
        <Card className="p-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="icon" onClick={previousMonth}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-xl font-semibold">
                {monthNames[selectedDate.getMonth()]} {selectedDate.getFullYear()}
              </h2>
              <Button variant="outline" size="icon" onClick={nextMonth}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            <Button variant="outline" size="sm" onClick={() => setSelectedDate(new Date())}>
              Aujourd'hui
            </Button>
          </div>

          {/* Calendrier */}
          <div className="grid grid-cols-7 gap-1">
            {/* Jours de la semaine */}
            {dayNames.map(day => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}

            {/* Cases vides avant le premier jour */}
            {Array.from({ length: startingDay === 0 ? 6 : startingDay - 1 }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square p-1" />
            ))}

            {/* Jours du mois */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const events = getEventsForDay(day);
              const hasEvents = events.length > 0;
              const hasImportant = events.some(e => e.important && e.status === "upcoming");

              return (
                <div
                  key={day}
                  className={`aspect-square p-1 rounded-lg cursor-pointer transition-all hover:bg-muted/50 ${
                    hasEvents ? 'bg-muted/30' : ''
                  }`}
                  onClick={() => {
                    const newDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), day);
                    setSelectedDate(newDate);
                  }}
                >
                  <div className="h-full flex flex-col items-center justify-start">
                    <span className={`text-sm font-medium ${hasImportant ? 'text-accent font-bold' : ''}`}>
                      {day}
                    </span>
                    {hasEvents && (
                      <div className="flex gap-0.5 mt-1">
                        {events.slice(0, 3).map((e, idx) => {
                          const Icon = typeIcons[e.type];
                          return (
                            <div
                              key={idx}
                              className={`w-1.5 h-1.5 rounded-full ${
                                e.status === "upcoming" 
                                  ? e.important ? 'bg-accent' : 'bg-primary'
                                  : 'bg-gray-300'
                              }`}
                              title={e.title}
                            />
                          );
                        })}
                        {events.length > 3 && (
                          <span className="text-[8px] text-muted-foreground">+{events.length - 3}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Tabs des événements */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.label}
              onClick={() => setFilter(tab.label === "À venir" ? "upcoming" : tab.label === "Tous" ? "all" : "completed")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                (tab.label === "À venir" && filter === "upcoming") ||
                (tab.label === "Tous" && filter === "all") ||
                (tab.label === "Terminés" && filter === "completed")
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
        </div>

        {/* Liste des événements */}
        <div className="space-y-3">
          {filteredEvents.length === 0 ? (
            <Card className="p-8 text-center">
              <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-lg font-semibold mb-2">Aucun événement</h3>
              <p className="text-muted-foreground mb-4">
                Vous n'avez aucun événement pour le moment.
              </p>
              <Button onClick={() => setShowAddEvent(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Créer un événement
              </Button>
            </Card>
          ) : (
            filteredEvents.map((event, index) => {
              const Icon = typeIcons[event.type];
              const colorClass = typeColors[event.type];
              
              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card 
                    className={`p-4 hover:shadow-lg transition-all cursor-pointer ${
                      event.status === "upcoming" ? 'border-l-4 border-l-accent' : ''
                    }`}
                    onClick={() => setSelectedEvent(event)}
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
                              {event.title}
                              {event.important && (
                                <span className="w-2 h-2 rounded-full bg-accent" />
                              )}
                            </h3>
                            <p className="text-sm text-muted-foreground">{event.description}</p>
                          </div>
                          <Badge className={statusColors[event.status]}>
                            {event.status === "upcoming" ? "À venir" : 
                             event.status === "completed" ? "Terminé" : "Annulé"}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {event.time} ({event.duration})
                          </span>
                          {event.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {event.location}
                            </span>
                          )}
                        </div>

                        {/* Profil associé */}
                        {event.profile && (
                          <div className="mt-2 flex items-center gap-2 p-2 bg-muted/30 rounded-lg">
                            <img 
                              src={event.profile.photo} 
                              alt={event.profile.name}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                            <div className="flex-1">
                              <p className="text-sm font-medium">{event.profile.name}</p>
                              <p className="text-xs text-muted-foreground">{event.profile.role}</p>
                            </div>
                            <Link to={`/portecv/${event.id}`}>
                              <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                                <Users className="w-4 h-4" />
                              </Button>
                            </Link>
                          </div>
                        )}

                        {/* Participants */}
                        {event.participants && event.participants.length > 0 && (
                          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                            <Users className="w-3 h-3 text-muted-foreground" />
                            {event.participants.map((p, i) => (
                              <Badge key={i} variant="secondary" className="text-[10px]">
                                {p}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Calendrier;