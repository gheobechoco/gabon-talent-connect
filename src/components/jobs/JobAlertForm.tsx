/**
 * Créer une alerte emploi (e-mail ou WhatsApp) à partir des filtres en cours.
 * L'envoi est fait par la fonction job-alerts (tâche planifiée), voir docs/ARCHITECTURE_BACKEND.md.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import { Bell, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useTx } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { db, isMissingSchema } from "@/lib/db";

interface Props { keywords?: string; location?: string; contractType?: string; sector?: string }

const JobAlertForm = ({ keywords, location, contractType, sector }: Props) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const tx = useTx();
  const [channel, setChannel] = useState<"email" | "whatsapp">("email");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  if (!user) {
    return (
      <p className="text-sm text-muted-foreground">
        <Bell className="mr-1.5 inline h-4 w-4" />
        <Link to="/auth?mode=signup" className="font-medium text-primary hover:underline">{tx("Créez un compte gratuit", "Create a free account")}</Link>{" "}
        {tx("pour recevoir les nouvelles offres par e-mail ou WhatsApp.", "to get new jobs by e-mail or WhatsApp.")}
      </p>
    );
  }

  const save = async () => {
    const cleaned = phone.replace(/[\s.-]/g, "");
    if (channel === "whatsapp" && !/^\+?[0-9]{8,15}$/.test(cleaned)) {
      return toast({ title: tx("Numéro WhatsApp invalide", "Invalid WhatsApp number"), description: "+241 07 00 00 00", variant: "destructive" });
    }
    setSaving(true);
    const { error } = await db.from("job_alerts").insert({
      user_id: user.id, keywords: keywords || null, location: location || null,
      contract_type: contractType || null, sector: sector || null,
      channel, whatsapp_phone: channel === "whatsapp" ? cleaned : null,
    });
    setSaving(false);
    if (error) {
      return toast({
        title: tx("Alerte non créée", "Alert not created"),
        description: isMissingSchema(error) ? tx("Fonction bientôt disponible.", "Coming soon.") : error.message,
        variant: "destructive",
      });
    }
    toast({ title: tx("Alerte créée", "Alert created"), description: tx("Vous recevrez les nouvelles offres correspondantes.", "You'll get matching new jobs.") });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Bell className="h-4 w-4 text-muted-foreground" aria-hidden />
      <span className="text-sm">{tx("M'alerter des nouvelles offres par", "Alert me about new jobs by")}</span>
      <div className="inline-flex rounded-md border p-0.5" role="radiogroup">
        {(["email", "whatsapp"] as const).map((c) => (
          <button key={c} type="button" role="radio" aria-checked={channel === c} onClick={() => setChannel(c)}
            className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${channel === c ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            {c === "email" ? "E-mail" : "WhatsApp"}
          </button>
        ))}
      </div>
      {channel === "whatsapp" && (
        <Input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="+241 07 00 00 00" className="h-8 w-44 text-sm" aria-label={tx("Numéro WhatsApp", "WhatsApp number")} />
      )}
      <Button size="sm" variant="outline" onClick={save} disabled={saving}>{saving && <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />}{tx("Créer l'alerte", "Create alert")}</Button>
    </div>
  );
};

export default JobAlertForm;
