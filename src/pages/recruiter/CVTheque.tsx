import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProfileCard from "@/components/ProfileCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Star, ChevronDown, ChevronUp, X } from "lucide-react";

const allProfiles = [
  { id: "marie-ndong", name: "Marie Ndong", photoUrl: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200", formation: "Master 2 Management & Audit", niveau: "Bac+5", region: "Libreville", disponibilite: "Immédiate", competences: ["Management stratégique", "Audit Interne"], score: 92, certifie: true, level: "Master 2" },
  { id: "jean-pierre-mba", name: "Jean-Pierre Mba", photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200", formation: "Master 1 Ingénierie & Sécurité", niveau: "Bac+4", region: "Port-Gentil", disponibilite: "Juin 2025", competences: ["Ingénierie Systèmes", "Cyber-sécurité"], score: 85, certifie: true, level: "Master 1" },
  { id: "christelle-ondo", name: "Christelle Ondo", photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200", formation: "Licence 3 Droit & RH", niveau: "Bac+3", region: "Franceville", disponibilite: "Immédiate", competences: ["Droit & Fiscalité", "Ressources Humaines"], score: 78, certifie: true, level: "Licence 3" },
  { id: "alain-akoure", name: "Alain Akouré", photoUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200", formation: "Licence 2 Gestion & Com", niveau: "Bac+2", region: "Libreville", disponibilite: "Stage", competences: ["Communication", "Gestion de projet"], score: 80, certifie: true, level: "Licence 2" },
  { id: "sarah-ntoutoume", name: "Sarah Ntoutoume", photoUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200", formation: "Licence 1 Généraliste", niveau: "Bac+1", region: "Oyem", disponibilite: "Alternance", competences: ["Excel", "Anglais", "Négociation"], score: 74, certifie: true, level: "Licence 1" },
  { id: "geoff-mouelet", name: "Geoff Mouelet", photoUrl: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200", formation: "Master 2 Développement Web", niveau: "Bac+5", region: "Libreville", disponibilite: "Immédiate", competences: ["React", "Node.js", "TypeScript"], score: 94, certifie: true, level: "Master 2" },
];

const levels = ["Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2"];

const CVTheque = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("Tous");
  const [expandedLevels, setExpandedLevels] = useState<Record<string, boolean>>({ "Master 2": true, "Master 1": true, "Licence 3": true });

  const toggleLevel = (level: string) => setExpandedLevels((prev) => ({ ...prev, [level]: !prev[level] }));

  const filtered = allProfiles.filter((p) => {
    if (activeTab !== "Tous" && p.level !== activeTab) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return p.name.toLowerCase().includes(q) || p.formation.toLowerCase().includes(q) || p.competences.some((c) => c.toLowerCase().includes(q));
    }
    return true;
  });

  const profilesByLevel = levels.reduce((acc, level) => {
    acc[level] = filtered.filter((p) => p.level === level);
    return acc;
  }, {} as Record<string, typeof allProfiles>);

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="gradient-hero text-primary-foreground py-10 text-center">
          <div className="container mx-auto px-4">
            <p className="text-xs uppercase tracking-widest text-accent font-semibold mb-2">PorteCVs certifiés par niveau</p>
            <h1 className="font-display text-3xl md:text-4xl font-bold italic mb-3">
              Découvrez les 25 meilleurs PorteCV
            </h1>
            <p className="text-primary-foreground/80 max-w-xl mx-auto text-sm">
              Explorez notre sélection de talents diversifiés, du premier cycle au Master. Chaque profil est rigoureusement certifié pour répondre à vos besoins spécifiques.
            </p>
          </div>
        </section>

        {/* Search + Filters */}
        <div className="bg-card border-b border-border sticky top-16 lg:top-20 z-40">
          <div className="container mx-auto px-4 py-3">
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Rechercher un profil..." className="pl-9 pr-9 rounded-full bg-muted/50 border-border" />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              )}
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {["Tous", ...levels].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    activeTab === tab ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="container mx-auto px-4 py-6">
          {activeTab === "Tous" ? (
            levels.map((level) => {
              const profiles = profilesByLevel[level];
              if (profiles.length === 0) return null;
              return (
                <div key={level} className="mb-6">
                  <button
                    onClick={() => toggleLevel(level)}
                    className="w-full flex items-center justify-between p-3 bg-card rounded-xl border border-border mb-3 hover:bg-muted/50 transition-colors"
                  >
                    <span className="font-semibold text-foreground">{level} ({profiles.length} profils)</span>
                    {expandedLevels[level] ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                  </button>
                  {expandedLevels[level] && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {profiles.map((p, i) => (
                        <ProfileCard key={p.id} {...p} index={i} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((p, i) => (
                <ProfileCard key={p.id} {...p} index={i} />
              ))}
            </div>
          )}
        </div>

        {/* Floating comparison */}
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <Button className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-full px-6 py-3 shadow-xl gap-2 font-semibold">
            <Star className="w-4 h-4" />
            Lancer la comparaison
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CVTheque;
