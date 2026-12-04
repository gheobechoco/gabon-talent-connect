/**
 * /recruiter/favoris : offres sauvegardées (hook useFavorites).
 * Pas de faux score ni de fausses listes : on affiche seulement ce que l'utilisateur a sauvegardé.
 */
import { useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useFavorites } from "@/hooks/useFavorites";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import { Heart, MapPin, Briefcase, Banknote, Trash2 } from "lucide-react";

const Favorites = () => {
  const { user } = useAuth();
  const tx = useTx();
  const { favoriteJobs, loading, toggleSave, refresh } = useFavorites();

  useEffect(() => {
    if (user) refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rechargement à la connexion
  }, [user]);

  const handleRemoveFromFavorites = async (jobId: string) => {
    await toggleSave(jobId);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-10 max-w-2xl">
          <Card className="p-8 text-center">
            <Heart className="w-5 h-5 mx-auto mb-3 text-muted-foreground" />
            <h2 className="text-base font-semibold mb-1">{tx("Connectez-vous pour voir vos favoris", "Sign in to see your saved items")}</h2>
            <p className="text-sm text-muted-foreground mb-4">
              {tx("Vos offres sauvegardées sont liées à votre compte.", "Your saved jobs are linked to your account.")}
            </p>
            <Button asChild size="sm"><Link to="/auth">{tx("Se connecter", "Sign in")}</Link></Button>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-6 max-w-2xl">
        <div className="mb-6">
          <h1 className="font-sans text-2xl font-semibold text-foreground">{tx("Favoris", "Saved")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {tx("Les offres que vous avez sauvegardées.", "Jobs you have saved.")}
            {!loading && favoriteJobs.length > 0 && <span className="tabular-nums"> ({favoriteJobs.length})</span>}
          </p>
        </div>

        <div className="space-y-3">
          {loading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="p-4">
                <div className="flex gap-3">
                  <Skeleton className="w-10 h-10 rounded-md" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-4 w-48" />
                  </div>
                </div>
              </Card>
            ))
          ) : favoriteJobs.length === 0 ? (
            <Card className="p-8 text-center">
              <Heart className="w-5 h-5 mx-auto mb-3 text-muted-foreground" />
              <h2 className="text-base font-semibold mb-1">{tx("Aucun favori pour le moment", "Nothing saved yet")}</h2>
              <p className="text-sm text-muted-foreground mb-4">
                {tx("Sauvegardez des offres pour les retrouver ici.", "Save jobs to find them here.")}
              </p>
              <Button asChild size="sm" variant="outline"><Link to="/jobs">{tx("Parcourir les offres", "Browse jobs")}</Link></Button>
            </Card>
          ) : (
            favoriteJobs.map((job) => (
              <Card key={job.id} className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-md bg-muted flex items-center justify-center text-sm font-semibold text-muted-foreground shrink-0">
                    {job.company.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-foreground">{job.title}</h3>
                        <p className="text-sm text-muted-foreground">{job.company}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-11 w-11 shrink-0 -mr-2 -mt-2 text-muted-foreground hover:text-destructive sm:h-9 sm:w-9"
                        onClick={() => handleRemoveFromFavorites(job.id)}
                        aria-label={tx(`Retirer « ${job.title} » des favoris`, `Remove “${job.title}” from saved`)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <Badge variant="outline" className="gap-1 text-xs font-normal">
                        <Briefcase className="w-3 h-3" /> {job.contractType}
                      </Badge>
                      <Badge variant="outline" className="gap-1 text-xs font-normal">
                        <MapPin className="w-3 h-3" /> {job.location}
                      </Badge>
                      {job.salary && (
                        <Badge variant="outline" className="gap-1 text-xs font-normal tabular-nums">
                          <Banknote className="w-3 h-3" /> {job.salary}
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                      <span className="text-xs text-muted-foreground">
                        {tx("Sauvegardée le", "Saved on")} {new Date(job.savedAt).toLocaleDateString()}
                      </span>
                      <Button asChild size="sm" variant="outline">
                        <Link to={`/jobs/${job.id}`}>{tx("Voir l'offre", "View job")}</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Favorites;
