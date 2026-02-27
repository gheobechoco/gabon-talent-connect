import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Heart, Plus, Star, MapPin, CheckCircle2, Trash2 } from "lucide-react";

interface FavProfile {
  id: string;
  nom: string;
  photo: string;
  diplome: string;
  localisation: string;
  score: number;
  certifie: boolean;
  liste: string;
  note: string;
}

const mockFavs: FavProfile[] = [
  { id: "sergent-lazare", nom: "Sergent Lazare", photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", diplome: "Licence Génie Civil", localisation: "Libreville", score: 50, certifie: true, liste: "Talents prioritaires", note: "Bon potentiel" },
  { id: "marie-claire", nom: "Marie-Claire Obiang", photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200", diplome: "Master Économie", localisation: "Libreville", score: 95, certifie: true, liste: "À recontacter", note: "Profil excellent" },
];

const tabs = [
  { label: "Tous", count: 6 },
  { label: "News", count: 0 },
  { label: "Calendrier", count: 0 },
];

const lists = [
  { name: "Talents prioritaires", count: 3 },
  { name: "À recontacter", count: 2 },
  { name: "Profil technique", count: 1 },
];

const Favorites = () => {
  const [activeTab, setActiveTab] = useState("Tous");
  const [newList, setNewList] = useState("");

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-6 max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <Heart className="w-6 h-6 text-accent fill-accent" />
          <h1 className="text-2xl font-bold text-foreground">Mes listes personnalisées</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {tabs.map((t) => (
            <button
              key={t.label}
              onClick={() => setActiveTab(t.label)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeTab === t.label ? "bg-accent text-accent-foreground" : "bg-card border border-border text-muted-foreground"
              }`}
            >
              {t.label} {t.count > 0 && <span className="ml-1">({t.count})</span>}
            </button>
          ))}
        </div>

        {/* Lists */}
        <Card className="p-4 rounded-xl mb-6">
          <h3 className="font-semibold text-foreground mb-3">Mes listes</h3>
          <div className="space-y-2 mb-3">
            {lists.map((l) => (
              <div key={l.name} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors">
                <span className="text-sm text-foreground">{l.name}</span>
                <Badge variant="outline" className="text-xs">{l.count}</Badge>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input value={newList} onChange={(e) => setNewList(e.target.value)} placeholder="Nouvelle liste..." className="text-sm rounded-lg" />
            <Button size="sm" variant="outline" className="gap-1 shrink-0"><Plus className="w-3 h-3" /> Ajouter</Button>
          </div>
        </Card>

        {/* Profiles */}
        <div className="space-y-4">
          {mockFavs.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className="p-4 rounded-xl">
                <div className="flex items-start gap-3">
                  <img src={p.photo} alt={p.nom} className="w-14 h-14 rounded-full object-cover ring-2 ring-border" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-foreground">{p.nom}</h3>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs bg-primary/5 text-primary border-primary/20 font-bold">{p.score}%</Badge>
                        <Heart className="w-4 h-4 fill-accent text-accent" />
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{p.diplome}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" /> {p.localisation}
                    </p>
                    {p.certifie && (
                      <p className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-1">
                        <CheckCircle2 className="w-3 h-3" /> Certifié
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="text-[10px]">{p.liste}</Badge>
                      <span className="text-xs text-muted-foreground italic">{p.note}</span>
                    </div>
                    <Link to={`/portecv/${p.id}`}>
                      <Button size="sm" className="mt-3 bg-accent hover:bg-accent/90 text-accent-foreground rounded-lg text-xs gap-1 font-semibold">
                        Voir le PorteCV
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Favorites;
