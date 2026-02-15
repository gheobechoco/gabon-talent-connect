import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Search,
  MapPin,
  Heart,
  Play,
  ChevronDown,
  ChevronUp,
  Star,
  X,
} from "lucide-react";

interface TalentProfile {
  id: string;
  nom: string;
  photo: string;
  diplome: string;
  niveau: string;
  localisation: string;
  disponibilite: string;
  competences: string[];
  langues: Array<{ code: string; niveau: string }>;
  experience: { domaine: string; poste: string; lieu: string; resultat?: string; periode?: string };
  score: number;
  certifie: boolean;
  favori: boolean;
  videoUrl?: string;
  projets?: number;
}

const mockProfiles: TalentProfile[] = [
  {
    id: "sergent-lazare",
    nom: "Sergent Lazare",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200",
    diplome: "Génie Civil",
    niveau: "Licence 1",
    localisation: "Libreville, Gabon",
    disponibilite: "Stage",
    competences: ["AutoCAD", "BIM", "Métré"],
    langues: [
      { code: "FR", niveau: "C2 · Natif" },
      { code: "GB", niveau: "B2 · Intérm." },
      { code: "ES", niveau: "B1 · Intérm." },
    ],
    experience: { domaine: "HÔTELLERIE", poste: "Serveur & Gestion de Salle", lieu: "Restaurant Chez Maman Gabonaise", resultat: "+15% de pourboires", periode: "Étés 2022-2023" },
    score: 98,
    certifie: true,
    favori: false,
    projets: 12,
  },
  {
    id: "marie-claire",
    nom: "Marie-Claire Obiang",
    photo: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=200",
    diplome: "Économie Appliquée",
    niveau: "Licence 1",
    localisation: "Libreville, Gabon",
    disponibilite: "CDI",
    competences: ["Analyse financière", "Économétrie", "SPSS"],
    langues: [
      { code: "FR", niveau: "C2 · Natif" },
      { code: "GB", niveau: "C1 · Avancé" },
      { code: "DE", niveau: "A2 · Élém." },
    ],
    experience: { domaine: "FINANCE", poste: "Analyste Junior (Stage)", lieu: "Cabinet d'Audit Central", resultat: "+10% optimisation process", periode: "2023" },
    score: 95,
    certifie: true,
    favori: true,
    projets: 10,
  },
  {
    id: "jean-paul",
    nom: "Jean-Paul Nze",
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200",
    diplome: "Marketing Digital",
    niveau: "Licence 2",
    localisation: "Port-Gentil, Gabon",
    disponibilite: "Alternance",
    competences: ["SEO", "Google Ads", "Social Media"],
    langues: [
      { code: "FR", niveau: "C2 · Natif" },
      { code: "GB", niveau: "B1 · Intérm." },
    ],
    experience: { domaine: "MARKETING", poste: "Community Manager", lieu: "Agence Comm'", resultat: "+25% engagement", periode: "2023-2024" },
    score: 82,
    certifie: true,
    favori: false,
    projets: 8,
  },
];

const levelTabs = [
  { label: "Tous", count: 25 },
  { label: "Licence 1", count: 5 },
  { label: "Licence 2", count: 5 },
  { label: "Licence 3", count: 5 },
  { label: "Master 1", count: 5 },
  { label: "Master 2", count: 5 },
];

const TalentCard = ({ profile }: { profile: TalentProfile }) => {
  const [isFav, setIsFav] = useState(profile.favori);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden rounded-3xl shadow-lg border-0">
        {/* Header */}
        <div className="p-5 pb-3">
          <div className="flex items-start gap-4">
            <img
              src={profile.photo}
              alt={profile.nom}
              className="w-16 h-16 rounded-full object-cover ring-2 ring-border"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg text-foreground leading-tight">{profile.nom}</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsFav(!isFav)}
                    className="transition-colors"
                  >
                    <Heart
                      className={`w-5 h-5 ${isFav ? "fill-destructive text-destructive" : "text-muted-foreground"}`}
                    />
                  </button>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{profile.diplome}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge className="bg-accent text-accent-foreground text-[10px] px-2 py-0.5 font-semibold">
                  {profile.competences.length}+ COMPÉTENCES
                </Badge>
                <Badge variant="outline" className="text-[10px] px-2 py-0.5 bg-primary/5 text-primary border-primary/20 font-bold">
                  {profile.score}% Match
                </Badge>
              </div>
              {profile.projets && (
                <p className="text-xs text-muted-foreground mt-1">{profile.projets}+ PROJETS</p>
              )}
            </div>
          </div>
        </div>

        {/* Video */}
        <div className="px-5">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">Ma présentation en vidéo</p>
          <div className="relative aspect-video rounded-xl overflow-hidden bg-muted">
            <img
              src="https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?w=400&h=225&fit=crop"
              alt="Video"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
              <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                <Play className="w-5 h-5 text-foreground ml-0.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Languages */}
        <div className="px-5 mt-4">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">Mes compétences linguistiques</p>
          <div className="grid grid-cols-3 gap-2">
            {profile.langues.map((lang) => (
              <div
                key={lang.code}
                className="text-center p-2 rounded-xl border border-border bg-card"
              >
                <p className="font-bold text-sm text-foreground">{lang.code}</p>
                <p className="text-[10px] text-muted-foreground">
                  {lang.code === "FR" ? "Français" : lang.code === "GB" ? "Anglais" : lang.code === "ES" ? "Espagnol" : lang.code === "DE" ? "Allemand" : lang.code}
                </p>
                <p className="text-[9px] text-muted-foreground mt-0.5">{lang.niveau}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Experience */}
        <div className="px-5 mt-4">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">Expériences professionnelles</p>
          <div className="flex items-start gap-2">
            <div className="w-2 h-2 rounded-full bg-accent mt-1.5 shrink-0" />
            <div>
              <p className="font-semibold text-sm text-foreground">{profile.experience.lieu}</p>
              <p className="text-xs text-muted-foreground">
                {profile.experience.poste} — {profile.experience.periode}
              </p>
              {profile.experience.resultat && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  <span className="text-accent">✨</span> · Résultat: {profile.experience.resultat}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="p-5 pt-4">
          <Link to={`/portecv/${profile.id}`}>
            <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground rounded-xl font-semibold">
              Consulter le PorteCV
            </Button>
          </Link>
        </div>
      </Card>
    </motion.div>
  );
};

const CVTheque = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("Tous");
  const [expandedLevels, setExpandedLevels] = useState<Record<string, boolean>>({
    "Licence 1": true,
  });

  const toggleLevel = (level: string) => {
    setExpandedLevels((prev) => ({ ...prev, [level]: !prev[level] }));
  };

  const filteredProfiles = mockProfiles.filter((p) => {
    if (activeTab !== "Tous" && p.niveau !== activeTab) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        p.nom.toLowerCase().includes(q) ||
        p.diplome.toLowerCase().includes(q) ||
        p.competences.some((c) => c.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Top bar */}
        <div className="bg-card border-b border-border sticky top-16 lg:top-20 z-40">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center justify-between mb-3">
              <h1 className="text-lg font-bold text-accent flex items-center gap-2">
                📚 Les 25 Meilleurs PorteCV
              </h1>
              <div className="flex items-center gap-2">
                <button className="relative">
                  <Heart className="w-5 h-5 text-accent" />
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-accent text-accent-foreground text-[10px] rounded-full flex items-center justify-center font-bold">3</span>
                </button>
              </div>
            </div>

            {/* Search */}
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un profil..."
                className="pl-9 pr-9 rounded-full bg-muted/50 border-border"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              )}
            </div>

            {/* Level tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {levelTabs.map((tab) => (
                <button
                  key={tab.label}
                  onClick={() => setActiveTab(tab.label)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    activeTab === tab.label
                      ? "bg-accent text-accent-foreground"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {tab.label} <span className="ml-1 opacity-70">{tab.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="container mx-auto px-4 py-6">
          {/* Licence 1 section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-foreground">Licence 1</h2>
              <span className="text-xs font-semibold text-accent uppercase tracking-wide">Top 5 sélection</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredProfiles.map((profile) => (
                <TalentCard key={profile.id} profile={profile} />
              ))}
            </div>

            <p className="text-center text-sm text-muted-foreground mt-4 italic">
              3 autres profils Licence 1 non affichés dans cet aperçu
            </p>
          </div>

          {/* Collapsible levels */}
          {["Licence 2", "Licence 3", "Master 1", "Master 2"].map((level) => (
            <button
              key={level}
              onClick={() => toggleLevel(level)}
              className="w-full flex items-center justify-between p-4 bg-card rounded-xl border border-border mb-3 hover:bg-muted/50 transition-colors"
            >
              <span className="font-semibold text-foreground">{level} (5 profils)</span>
              {expandedLevels[level] ? (
                <ChevronUp className="w-5 h-5 text-muted-foreground" />
              ) : (
                <ChevronDown className="w-5 h-5 text-muted-foreground" />
              )}
            </button>
          ))}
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
