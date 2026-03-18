import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useSchool } from "@/contexts/SchoolContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Settings, Save, Building2 } from "lucide-react";

const EcoleParametres = () => {
  const { user } = useAuth();
  const { schoolId, schoolName } = useSchool();
  const { toast } = useToast();

  const [form, setForm] = useState({
    name: "", address: "", city: "", country: "Gabon",
    website: "", contact_email: "", contact_phone: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (schoolId) fetchSchoolInfo();
  }, [schoolId]);

  const fetchSchoolInfo = async () => {
    try {
      const { data } = await supabase
        .from("schools")
        .select("name, address, city, country, website, contact_email, contact_phone")
        .eq("id", schoolId!)
        .maybeSingle();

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
      toast({ title: "Enregistré", description: "Les informations ont été mises à jour" });
    } catch (error) {
      console.error(error);
      toast({ title: "Erreur", description: "Impossible de sauvegarder", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="animate-pulse space-y-4"><div className="h-8 w-48 bg-muted rounded" /><div className="h-64 bg-muted rounded" /></div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold flex items-center gap-3">
          <Settings className="w-7 h-7" />
          Paramètres
        </h1>
        <p className="text-muted-foreground text-sm">Gérez les informations de votre établissement</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Building2 className="w-5 h-5" />Informations de l'école</CardTitle>
          <CardDescription>Ces informations sont affichées publiquement</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nom de l'école</Label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Ville</Label>
              <Input value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Adresse</Label>
              <Input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Pays</Label>
              <Input value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Site web</Label>
              <Input value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} placeholder="https://..." />
            </div>
            <div className="space-y-2">
              <Label>Email de contact</Label>
              <Input type="email" value={form.contact_email} onChange={e => setForm({ ...form, contact_email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Téléphone</Label>
              <Input value={form.contact_phone} onChange={e => setForm({ ...form, contact_phone: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end pt-4">
            <Button onClick={handleSave} disabled={isSaving} className="gap-2">
              <Save className="w-4 h-4" />{isSaving ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EcoleParametres;
