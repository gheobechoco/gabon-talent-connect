import { Link, useParams } from "react-router-dom";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MapPin, Globe, GraduationCap } from "lucide-react";
import { useTx } from "@/contexts/LanguageContext";
import { partnerSchools, programEn, schoolDescriptionEn } from "@/data/partnerSchools";

/**
 * Fiche d'une école. Uniquement des informations publiques (nom, ville, filières, site web) :
 * pas d'effectifs, de taux d'insertion ni de « recruteurs » inventés.
 */
const EcoleDetail = () => {
  const { id } = useParams<{ id: string }>();
  const tx = useTx();
  const school = partnerSchools.find((s) => s.id === Number(id));

  if (!school) {
    return (
      <PageShell narrow title={tx("École introuvable", "School not found")}>
        <p className="text-muted-foreground">
          {tx("Cette fiche n'existe pas ou a été retirée.", "This page does not exist or was removed.")}
        </p>
        <Button asChild size="sm" className="mt-6">
          <Link to="/ecoles-partenaires">{tx("Voir les écoles", "See all schools")}</Link>
        </Button>
      </PageShell>
    );
  }

  const description = tx(school.description, schoolDescriptionEn[school.id] ?? school.description);

  return (
    <PageShell
      narrow
      title={school.name}
      subtitle={description}
      docTitle={school.name}
      actions={
        <Link to="/ecoles-partenaires" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          {tx("Toutes les écoles", "All schools")}
        </Link>
      }
    >
      <div className="max-w-3xl space-y-8">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-white p-1">
            {school.logo ? (
              <img src={school.logo} alt={tx(`Logo ${school.shortName}`, `${school.shortName} logo`)} className="h-full w-full object-contain" />
            ) : (
              <GraduationCap className="h-5 w-5 text-muted-foreground" />
            )}
          </div>
          <div className="space-y-1 text-sm text-muted-foreground">
            <p className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {school.city}, {school.country}
            </p>
            {school.website && (
              <p className="flex items-center gap-1.5">
                <Globe className="h-4 w-4" />
                <a href={school.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  {school.website.replace(/^https?:\/\//, "")}
                </a>
              </p>
            )}
          </div>
        </div>

        <section>
          <h2 className="mb-3 text-lg font-semibold">{tx("Filières", "Programmes")}</h2>
          <div className="flex flex-wrap gap-2">
            {school.programs.map((p) => (
              <Badge key={p} variant="secondary">{tx(p, programEn[p] ?? p)}</Badge>
            ))}
          </div>
        </section>

        <section className="rounded-md border p-5">
          <h2 className="text-lg font-semibold">{tx("Vous êtes étudiant de cette école ?", "Are you a student at this school?")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {tx(
              "Créez votre PorteCV gratuitement et demandez à votre école de certifier votre parcours.",
              "Create your PorteCV for free and ask your school to certify your record.",
            )}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild size="sm">
              <Link to="/student/portecv/select">{tx("Créer mon PorteCV", "Create my PorteCV")}</Link>
            </Button>
            <Button asChild size="sm" variant="outline">
              <Link to="/devenir-partenaire">{tx("Je représente l'école", "I represent the school")}</Link>
            </Button>
          </div>
        </section>
      </div>
    </PageShell>
  );
};

export default EcoleDetail;
