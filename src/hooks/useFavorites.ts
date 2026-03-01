import { useState, useEffect } from "react";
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

  // Charger les favoris depuis le localStorage au montage
  useEffect(() => {
    if (user) {
      loadFavorites();
    } else {
      setFavorites([]);
      setFavoriteJobs([]);
    }
  }, [user]);

  const loadFavorites = async () => {
    setLoading(true);
    try {
      // Récupérer les IDs depuis le localStorage
      const stored = localStorage.getItem(`favorites-${user?.id}`);
      const favoriteIds = stored ? JSON.parse(stored) : [];
      setFavorites(favoriteIds);

      // Si vous voulez charger les détails des offres favorites
      if (favoriteIds.length > 0) {
        // Simuler un appel API pour récupérer les détails
        // const response = await fetch(`/api/jobs?ids=${favoriteIds.join(',')}`);
        // const jobs = await response.json();
        
        // Pour l'exemple, on utilise des données mockées
        const mockFavoriteJobs: FavoriteJob[] = favoriteIds.map((id: string, index: number) => ({
          id,
          title: `Offre ${index + 1}`,
          company: "Entreprise Partenaire",
          location: "Libreville",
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
      let newFavorites: string[];
      
      if (favorites.includes(jobId)) {
        // Retirer des favoris
        newFavorites = favorites.filter(id => id !== jobId);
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

      // Optionnel : sauvegarder sur le serveur
      // await fetch(`/api/users/${user.id}/favorites`, {
      //   method: 'PUT',
      //   body: JSON.stringify({ favorites: newFavorites })
      // });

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

  const isSaved = (jobId: string) => {
    return favorites.includes(jobId);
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

      // Optionnel : sauvegarder sur le serveur
      // await fetch(`/api/users/${user.id}/favorites`, {
      //   method: 'DELETE'
      // });

    } catch (error) {
      console.error("Erreur lors de l'effacement des favoris:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'effacer vos favoris",
        variant: "destructive",
      });
    }
  };

  const getFavoriteJobs = () => {
    return favoriteJobs;
  };

  const getFavoriteCount = () => {
    return favorites.length;
  };

  return {
    favorites,
    favoriteJobs,
    loading,
    toggleSave,
    isSaved,
    clearFavorites,
    getFavoriteJobs,
    getFavoriteCount,
    refresh: loadFavorites,
  };
};