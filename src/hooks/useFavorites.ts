import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "./use-toast";
import { db } from "@/lib/db";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type JobRow = {
  id: string; title: string; location: string | null; contract_type: string | null;
  salary_min: number | null; salary_max: number | null; companies: { name: string } | null;
};

const formatSalary = (min: number | null, max: number | null) => {
  const k = (n: number) => `${Math.round(n / 1000)}k`;
  if (min && max) return `${k(min)}-${k(max)} FCFA`;
  if (min || max) return `${k((min || max) as number)} FCFA`;
  return "";
};

interface FavoriteJob {
  id: string;
  title: string;
  company: string;
  location: string;
  contractType: string;
  salary: string;
  savedAt: string;
}

export const useFavorites = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [favoriteJobs, setFavoriteJobs] = useState<FavoriteJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Charger les favoris depuis le localStorage au montage
  useEffect(() => {
    if (user && !initialized) {
      loadFavorites();
    } else if (!user) {
      setFavorites([]);
      setFavoriteJobs([]);
      setInitialized(false);
    }
  }, [user]);

  const loadFavorites = async () => {
    setLoading(true);
    try {
      // Récupérer les IDs depuis le localStorage
      const stored = localStorage.getItem(`favorites-${user?.id}`);
      const favoriteIds = stored ? JSON.parse(stored) : [];
      setFavorites(favoriteIds);
      setInitialized(true);

      // Charger les détails des offres favorites
      if (favoriteIds.length > 0) {
        // Vraies offres enregistrées (les identifiants qui ne sont pas des offres sont ignorés)
        const jobIds = (favoriteIds as string[]).filter((id) => UUID_RE.test(id));
        if (jobIds.length === 0) {
          setFavoriteJobs([]);
        } else {
          const { data, error } = await db.from("job_postings")
            .select("id, title, location, contract_type, salary_min, salary_max, companies(name)")
            .in("id", jobIds);
          if (error) throw error;
          setFavoriteJobs(((data as JobRow[] | null) ?? []).map((j) => ({
            id: j.id,
            title: j.title,
            company: j.companies?.name ?? "",
            location: j.location ?? "",
            contractType: j.contract_type ?? "",
            salary: formatSalary(j.salary_min, j.salary_max),
            savedAt: "",
          })));
        }
      } else {
        setFavoriteJobs([]);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des favoris:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger vos favoris",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const isSaved = useCallback((jobId: string) => {
    return favorites.includes(jobId);
  }, [favorites]);

  const toggleSave = async (jobId: string, jobDetails?: Partial<FavoriteJob>) => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Connectez-vous pour sauvegarder des offres",
        variant: "destructive",
      });
      return false;
    }

    try {
      const wasSaved = favorites.includes(jobId);
      let newFavorites: string[];
      
      if (wasSaved) {
        // Retirer des favoris
        newFavorites = favorites.filter(id => id !== jobId);
        setFavoriteJobs(prev => prev.filter(job => job.id !== jobId));
        
        toast({
          title: "Offre retirée",
          description: "L'offre a été retirée de vos favoris",
        });
      } else {
        // Ajouter aux favoris
        newFavorites = [...favorites, jobId];
        
        // Sauvegarder les détails si fournis
        if (jobDetails) {
          const newFavoriteJob: FavoriteJob = {
            id: jobId,
            title: jobDetails.title || "Offre",
            company: jobDetails.company || "Entreprise",
            location: jobDetails.location || "Gabon",
            contractType: jobDetails.contractType || "CDI",
            salary: jobDetails.salary || "À discuter",
            savedAt: new Date().toISOString(),
          };
          setFavoriteJobs(prev => [...prev, newFavoriteJob]);
        }

        toast({
          title: "Offre sauvegardée",
          description: "L'offre a été ajoutée à vos favoris",
        });
      }

      // Mettre à jour le state
      setFavorites(newFavorites);

      // Sauvegarder dans le localStorage
      localStorage.setItem(`favorites-${user.id}`, JSON.stringify(newFavorites));

      return true;

    } catch (error) {
      console.error("Erreur lors de la modification des favoris:", error);
      toast({
        title: "Erreur",
        description: "Impossible de modifier vos favoris",
        variant: "destructive",
      });
      return false;
    }
  };

  const clearFavorites = async () => {
    if (!user) return;

    try {
      setFavorites([]);
      setFavoriteJobs([]);
      localStorage.removeItem(`favorites-${user.id}`);

      toast({
        title: "Favoris effacés",
        description: "Tous vos favoris ont été supprimés",
      });

    } catch (error) {
      console.error("Erreur lors de l'effacement des favoris:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'effacer vos favoris",
        variant: "destructive",
      });
    }
  };

  const getFavoriteJobs = useCallback(() => {
    return favoriteJobs;
  }, [favoriteJobs]);

  const getFavoriteCount = useCallback(() => {
    return favorites.length;
  }, [favorites]);

  return {
    favorites,
    favoriteJobs,
    loading,
    initialized,
    toggleSave,
    isSaved,
    clearFavorites,
    getFavoriteJobs,
    getFavoriteCount,
    refresh: loadFavorites,
  };
};