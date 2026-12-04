import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useSchool } from "@/contexts/SchoolContext";
import { useTx } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Building2, Loader2 } from "lucide-react";

const EcoleParametres = () => {
  const { schoolId, isLoading: schoolLoading } = useSchool();
  const { toast } = useToast();
  const tx = useTx();

  const [form, setForm] = useState({
    name: "", address: "", city: "", country: "Gabon",
    website: "", contact_email: "", contact_phone: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (schoolId) fetchSchoolInfo();
    else if (!schoolLoading) setIsLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId, schoolLoading]);

  const fetchSchoolInfo = async () => {
    try {
      const { data, error } = await supabase
        .from("schools")
        .select("name, address, city, country, website, contact_email, contact_phone")
        .eq("id", schoolId!)
        .maybeSingle();

      if (error) throw error;
      if (data) {
        setForm({
          name: data.name || "",
          address: data.address || "",
          city: data.city || "",
          country: data.country || "Gabon",
          website: data.website || "",
          contact_email: data.contact_email || "",
          contact_phone: data.contact_phone || "",
        });
      }
    } catch (error) {
      console.error(error);
      toast({ title: tx("Erreur", "Error"), description: tx("Impossible de charger les informations de l'école", "Could not load the school details"), variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!schoolId) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("schools")
        .update(form)
        .eq("id", schoolId);

      if (error) throw error;
      toast({ title: tx("Enregistré", "Saved"), description: tx("Les informations ont été mises à jour", "The details have been updated") });
    } catch (error) {
      console.error(error);
      toast({ title: tx("Erreur", "Error"), description: tx("Impossible d'enregistrer", "Could not save"), variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || schoolLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4" role="status" aria-label={tx("Chargement", "Loading")}>
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  const fields: { key: keyof typeof form; label: string; type?: string; placeholder?: string; autoComplete?: string }[] = [
    { key: "name", label: tx("Nom de l'école", "School name"), autoComplete: "organization" },
    { key: "city", label: tx("Ville", "City"), placeholder: "Libreville", autoComplete: "address-level2" },
    { key: "address", label: tx("Adresse", "Address"), autoComplete: "street-address" },
    { key: "country", label: tx("Pays", "Country"), autoComplete: "country-name" },
    { key: "website", label: tx("Site web", "Website"), type: "url", placeholder: "https://..." },
    { key: "contact_email", label: tx("E-mail de contact", "Contact email"), type: "email", autoComplete: "email" },
    { key: "contact_phone", label: tx("Téléphone", "Phone"), type: "tel", placeholder: "+241 ...", autoComplete: "tel" },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-sans font-semibold text-foreground">{tx("Paramètres", "Settings")}</h1>
        <p className="text-muted-foreground text-sm">{tx("Les informations de votre établissement", "Your institution's details")}</p>
      </div>

      {!schoolId ? (
        <div className="rounded-lg border bg-card p-5 text-center">
          <Building2 className="w-5 h-5 text-muted-foreground mx-auto" aria-hidden />
          <p className="text-sm text-muted-foreground mt-3">
            {tx("Aucune école n'est reliée à votre compte. Écrivez-nous pour la relier.", "No school is linked to your account. Contact us to link it.")}
          </p>
          <Button asChild size="sm" variant="outline" className="mt-4">
            <Link to="/contact">{tx("Nous contacter", "Contact us")}</Link>
          </Button>
        </div>
      ) : (
        <form
          className="rounded-lg border bg-card p-4 md:p-5 space-y-4"
          onSubmit={(e) => { e.preventDefault(); handleSave(); }}
        >
          <div>
            <h2 className="text-base font-semibold text-foreground">{tx("Informations de l'école", "School details")}</h2>
            <p className="text-xs text-muted-foreground">{tx("Ces informations sont affichées publiquement", "These details are shown publicly")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map((f) => (
              <div key={f.key} className="space-y-2">
                <Label htmlFor={`school-${f.key}`}>{f.label}</Label>
                <Input
                  id={`school-${f.key}`}
                  type={f.type || "text"}
                  value={form[f.key]}
                  placeholder={f.placeholder}
                  autoComplete={f.autoComplete}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={isSaving} className="w-full sm:w-auto min-h-11 sm:min-h-0">
              {isSaving && <Loader2 className="animate-spin" aria-hidden />}
              {isSaving ? tx("Enregistrement…", "Saving…") : tx("Enregistrer", "Save")}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default EcoleParametres;
