import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import {
  Search,
  MapPin,
  GraduationCap,
  Eye,
  Download,
  Filter,
  Users,
  Briefcase,
} from "lucide-react";

interface PorteCV {
  id: string;
  title: string;
  summary: string;
  completion_percentage: number;
  student: {
    id: string;
    level: string;
    field_of_study: string;
    user_id: string;
  };
  profile: {
    first_name: string;
    last_name: string;
  };
}

const CVTheque = () => {
  const { user } = useAuth();
  const [portecvs, setPortecvs] = useState<PorteCV[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [fieldFilter, setFieldFilter] = useState("all");

  useEffect(() => {
    fetchPorteCVs();
  }, []);

  const fetchPorteCVs = async () => {
    setIsLoading(true);
    try {
      // Fetch public PorteCVs with student and profile info
      const { data, error } = await supabase
        .from("portecv")
        .select(`
          id,
          title,
          summary,
          completion_percentage,
          student_id
        `)
        .eq("is_public", true)
        .eq("status", "complete")
        .order("updated_at", { ascending: false });

      if (error) throw error;

      // For demo purposes, create mock data if no real data exists
      if (!data || data.length === 0) {
        setPortecvs([]);
      } else {
        // Transform data - in real app, join with students and profiles
        setPortecvs(data as any);
      }
    } catch (error) {
      console.error("Error fetching PorteCVs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPortecvs = portecvs.filter((cv) => {
    const matchesSearch =
      searchQuery === "" ||
      cv.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cv.summary?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="gradient-hero text-primary-foreground py-12">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-3xl mx-auto text-center"
            >
              <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">
                CVthèque PorteCV
              </h1>
              <p className="text-lg opacity-90 mb-8">
                Accédez à une base de talents qualifiés du Gabon et d'Afrique Centrale
              </p>

              {/* Search Bar */}
              <div className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-foreground/70" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher par compétence, poste..."
                    className="pl-10 bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/60"
                  />
                </div>
                <Button variant="secondary" className="gap-2">
                  <Filter className="w-4 h-4" />
                  Filtres
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Filters */}
        <section className="border-b border-border py-4">
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap gap-4">
              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger className="w-[180px]">
                  <GraduationCap className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Niveau" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les niveaux</SelectItem>
                  <SelectItem value="L1">Licence 1</SelectItem>
                  <SelectItem value="L2">Licence 2</SelectItem>
                  <SelectItem value="L3">Licence 3</SelectItem>
                  <SelectItem value="M1">Master 1</SelectItem>
                  <SelectItem value="M2">Master 2</SelectItem>
                </SelectContent>
              </Select>

              <Select value={fieldFilter} onValueChange={setFieldFilter}>
                <SelectTrigger className="w-[200px]">
                  <Briefcase className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filière" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les filières</SelectItem>
                  <SelectItem value="informatique">Informatique</SelectItem>
                  <SelectItem value="marketing">Marketing</SelectItem>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="rh">Ressources Humaines</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-display font-bold">
                  {filteredPortecvs.length} profils disponibles
                </h2>
                <p className="text-muted-foreground">
                  Talents vérifiés et qualifiés
                </p>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-muted rounded w-3/4 mb-4" />
                      <div className="h-3 bg-muted rounded w-1/2 mb-2" />
                      <div className="h-3 bg-muted rounded w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredPortecvs.length === 0 ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-xl font-semibold mb-2">Aucun profil trouvé</h3>
                  <p className="text-muted-foreground mb-4">
                    Les étudiants avec des PorteCV complets apparaîtront ici
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Astuce : Encouragez les étudiants à compléter leur PorteCV pour apparaître dans la CVthèque
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPortecvs.map((cv) => (
                  <motion.div
                    key={cv.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card className="hover:shadow-lg transition-shadow h-full">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg">{cv.title || "PorteCV"}</CardTitle>
                            <CardDescription className="flex items-center gap-2 mt-1">
                              <MapPin className="w-3 h-3" />
                              Gabon
                            </CardDescription>
                          </div>
                          <Badge variant="secondary">
                            {cv.completion_percentage}%
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                          {cv.summary || "Aucune description disponible"}
                        </p>
                        <div className="flex gap-2">
                          <Button size="sm" className="flex-1 gap-2">
                            <Eye className="w-4 h-4" />
                            Voir
                          </Button>
                          <Button size="sm" variant="outline">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default CVTheque;
