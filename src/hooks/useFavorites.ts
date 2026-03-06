import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "./use-toast";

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
        // Simuler un appel API pour récupérer les détails
        // À remplacer par un vrai appel API plus tard
        const mockFavoriteJobs: FavoriteJob[] = favoriteIds.map((id: string, index: number) => ({
          id,
          title: `Développeur Fullstack Junior ${index + 1}`,
          company: "Entreprise Partenaire",
          location: "Libreville, Gabon",
          contractType: "CDI",
          salary: "400-600k FCFA",
          savedAt: new Date().toISOString(),
        }));
        setFavoriteJobs(mockFavoriteJobs);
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