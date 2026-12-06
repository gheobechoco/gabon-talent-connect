/**
 * /recruiter/favoris : les profils que le recruteur a mis en favoris (useProfileFavorites).
 * En haut, l'offre « Débloquer mes favoris » quand la sélection dépasse ses crédits :
 * c'est le moment où il a déjà choisi, donc où le pack a le plus de sens pour lui.
 */
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfileFavorites, type FavoriteStatus } from "@/hooks/useProfileFavorites";
import { useCvAccess } from "@/hooks/useCvAccess";
import { useTx } from "@/contexts/LanguageContext";
import { demoProfiles } from "@/data/demoProfiles";
import FavoritesPackOffer from "@/components/recruteur/FavoritesPackOffer";
import { BadgeCheck, Heart, Lock, Trash2 } from "lucide-react";

const Favorites = () => {
  const tx = useTx();
  const favorites = useProfileFavorites();
  const { remaining, viewProfile } = useCvAccess();
  const statusByKey = new Map<string, FavoriteStatus>((favorites.status ?? []).map((s) => [s.profile_key, s]));

  const rows = favorites.keys.map((key) => {
    const demo = demoProfiles.find((p) => p.id === key);
    const st = statusByKey.get(key);
    return {
      key,
      demo,
      certified: st?.certified ?? false,
      unlocked: st?.unlocked ?? false,
      name: demo?.name ?? st?.display_name ?? null,
      subtitle: demo ? `${demo.diplome} · ${demo.localisation}` : [st?.field, st?.level].filter(Boolean).join(" · "),
      photo: demo?.photo ?? null,
    };
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-6 max-w-2xl">
        <div className="mb-5">
          <h1 className="font-sans text-2xl font-semibold text-foreground">{tx("Profils favoris", "Saved profiles")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {tx("Votre sélection de candidats. Ouvrez un profil pour voir ses coordonnées.", "Your candidate shortlist. Open a profile to see contact details.")}
            {favorites.count > 0 && <span className="tabular-nums"> ({favorites.count})</span>}
          </p>
        </div>

        <FavoritesPackOffer lockedCertified={favorites.lockedCertified} creditsLeft={remaining} className="mb-5" />

        <div className="space-y-3">
          {favorites.loading && favorites.count === 0 ? (
            Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="p-4">
                <div className="flex gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2"><Skeleton className="h-5 w-40" /><Skeleton className="h-4 w-56" /></div>
                </div>
              </Card>
            ))
          ) : favorites.count === 0 ? (
            <Card className="p-8 text-center">
              <Heart className="w-5 h-5 mx-auto mb-3 text-muted-foreground" aria-hidden />
              <h2 className="text-base font-semibold mb-1">{tx("Aucun profil en favori", "No saved profiles yet")}</h2>
              <p className="text-sm text-muted-foreground mb-4">
                {tx("Dans la CVthèque, touchez le cœur d'un profil pour le garder ici. Vous ne payez rien pour faire votre sélection.", "In the CV library, tap a profile's heart to keep it here. Building your shortlist is free.")}
              </p>
              <Button asChild size="sm" variant="outline"><Link to="/cvtheque">{tx("Parcourir la CVthèque", "Browse the CV library")}</Link></Button>
            </Card>
          ) : (
            rows.map((r) => (
              <Card key={r.key} className="p-4">
                <div className="flex items-center gap-3">
                  {r.photo
                    ? <img src={r.photo} alt="" className="h-10 w-10 flex-none rounded-full object-cover" loading="lazy" />
                    : <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-muted">{r.unlocked ? <BadgeCheck className="h-5 w-5 text-muted-foreground" aria-hidden /> : <Lock className="h-4 w-4 text-muted-foreground" aria-hidden />}</span>}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 font-medium">
                      <span className="truncate">{r.name ?? tx("Profil certifié", "Certified profile")}</span>
                      {r.demo && <Badge variant="outline" className="text-[11px]">{tx("Exemple", "Sample")}</Badge>}
                      {r.certified && <Badge variant="secondary" className="text-[11px]">{tx("Certifié", "Certified")}</Badge>}
                    </div>
                    {r.subtitle && <p className="truncate text-sm text-muted-foreground">{r.subtitle}</p>}
                    <p className="text-xs text-muted-foreground">
                      {r.unlocked
                        ? tx("Déjà ouvert : gratuit à revoir", "Already opened: free to view again")
                        : r.certified
                          ? tx("1 crédit à l'ouverture", "1 credit to open")
                          : tx("Gratuit à ouvrir", "Free to open")}
                    </p>
                  </div>
                  <div className="flex flex-none items-center gap-1">
                    <Button size="sm" variant="outline" onClick={() => viewProfile(r.key)}>{tx("Ouvrir", "Open")}</Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8" aria-label={tx("Retirer des favoris", "Remove from saved")} onClick={() => favorites.toggle(r.key)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
