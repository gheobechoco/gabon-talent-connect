/**
 * /admin/verifications : l'équipe PorteCV valide ou refuse les demandes de badge entreprise.
 * Accès contrôlé côté base (is_platform_admin) : un non-admin voit simplement une liste vide.
 * Ajouter un admin (SQL Editor) :
 *   INSERT INTO platform_admins (user_id) SELECT id FROM auth.users WHERE email = '…';
 */
import { useEffect, useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { db } from "@/lib/db";

interface Pending { id: string; name: string; rccm: string | null; nif: string | null; verification_document: string | null; city: string | null; updated_at: string | null }

const Verifications = () => {
  const { toast } = useToast();
  const [rows, setRows] = useState<Pending[] | null>(null);
  const [note, setNote] = useState<Record<string, string>>({});

  const load = async () => {
    const { data, error } = await db.rpc("pending_company_verifications");
    if (error) toast({ title: "Chargement impossible", description: error.message, variant: "destructive" });
    setRows((data as Pending[]) ?? []);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);

  const openDoc = async (path: string) => {
    const { data, error } = await supabase.storage.from("company-documents").createSignedUrl(path, 300);
    if (error || !data) return toast({ title: "Document inaccessible", description: error?.message, variant: "destructive" });
    window.open(data.signedUrl, "_blank", "noopener");
  };

  const review = async (id: string, approve: boolean) => {
    const { error } = await db.rpc("review_company_verification", { _company_id: id, _approve: approve, _note: note[id] || null });
    if (error) return toast({ title: "Action impossible", description: error.message, variant: "destructive" });
    toast({ title: approve ? "Entreprise vérifiée" : "Demande refusée" });
    load();
  };

  return (
    <PageShell app noindex docTitle="Vérifications entreprises" title="Vérifications entreprises"
      subtitle="Contrôlez le RCCM et le NIF avec le justificatif avant d'accorder le badge.">
      {rows === null ? <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div> :
       rows.length === 0 ? <p className="py-10 text-center text-sm text-muted-foreground">Aucune demande en attente (ou accès réservé à l'équipe PorteCV).</p> : (
        <div className="space-y-3">
          {rows.map((c) => (
            <Card key={c.id}><CardContent className="flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{c.name}</p>
                <p className="text-xs text-muted-foreground">RCCM {c.rccm} · NIF {c.nif}{c.city ? ` · ${c.city}` : ""}</p>
              </div>
              {c.verification_document && <Button size="sm" variant="outline" onClick={() => openDoc(c.verification_document!)}><ExternalLink className="mr-1 h-3.5 w-3.5" />Justificatif</Button>}
              <Input className="h-8 w-56 text-sm" placeholder="Note (motif de refus…)" value={note[c.id] || ""} onChange={(e) => setNote((n) => ({ ...n, [c.id]: e.target.value }))} />
              <Button size="sm" onClick={() => review(c.id, true)}>Valider</Button>
              <Button size="sm" variant="ghost" onClick={() => review(c.id, false)}>Refuser</Button>
            </CardContent></Card>
          ))}
        </div>
      )}
    </PageShell>
  );
};

export default Verifications;
