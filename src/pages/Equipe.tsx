/**
 * /equipe : gestion de l'équipe d'une entreprise (recruteurs) ou d'une école.
 * Rôles : Administrateur (équipe + facturation), Éditeur (travail quotidien), Lecteur (consultation).
 */
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Loader2, Mail, Send, Trash2, UserPlus, Users, X } from "lucide-react";
import { z } from "zod";
import PageShell from "@/components/layout/PageShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { db, isMissingSchema } from "@/lib/db";
import { useToast } from "@/hooks/use-toast";

type MemberRole = "admin" | "editor" | "viewer";
const ROLE_LABEL: Record<MemberRole, string> = { admin: "Administrateur", editor: "Éditeur", viewer: "Lecteur" };
const ROLE_HELP: Record<MemberRole, string> = {
  admin: "Gère l'équipe, la facturation et tous les contenus.",
  editor: "Publie, valide et traite au quotidien.",
  viewer: "Consulte sans rien modifier.",
};

interface Member { user_id: string; email: string; first_name: string | null; last_name: string | null; avatar_url: string | null; member_role: MemberRole; position: string | null; joined_at: string }
interface Invitation { id: string; email: string; member_role: MemberRole; status: string; created_at: string }

const Equipe = () => {
  const { user, profile, primaryRole } = useAuth();
  const { toast } = useToast();
  const [scope, setScope] = useState<{ kind: "company" | "school"; id: string; name: string } | null | undefined>(undefined);
  const [members, setMembers] = useState<Member[]>([]);
  const [invites, setInvites] = useState<Invitation[]>([]);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<MemberRole>("editor");
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    // Entreprise ou école de l'utilisateur
    let s: typeof scope = null;
    if (primaryRole === "recruiter") {
      const { data } = await supabase.from("company_recruiters").select("company_id, companies(name)").eq("user_id", user.id).maybeSingle();
      if (data) s = { kind: "company", id: data.company_id, name: (data.companies as { name?: string } | null)?.name || "Mon entreprise" };
    } else if (primaryRole === "school") {
      const { data } = await supabase.from("school_admins").select("school_id, schools(name)").eq("user_id", user.id).maybeSingle();
      if (data) s = { kind: "school", id: data.school_id, name: (data.schools as { name?: string } | null)?.name || "Mon école" };
    }
    setScope(s);
    if (!s) return;

    const { data: m, error } = await db.rpc("my_team_members");
    if (error && isMissingSchema(error)) {
      setSchemaMissing(true);
      setMembers([{ user_id: user.id, email: user.email || "", first_name: profile?.first_name ?? null, last_name: profile?.last_name ?? null, avatar_url: profile?.avatar_url ?? null, member_role: "admin", position: null, joined_at: user.created_at }]);
      return;
    }
    setMembers(((m || []) as Array<Member & { scope: string; scope_id: string }>).filter((x) => x.scope === s!.kind && x.scope_id === s!.id));
    const col = s.kind === "company" ? "company_id" : "school_id";
    const { data: inv } = await db.from("team_invitations").select("id, email, member_role, status, created_at").eq(col, s.id).eq("status", "pending").order("created_at", { ascending: false });
    setInvites(inv || []);
  }, [user, primaryRole, profile]);

  useEffect(() => { load(); }, [load]);

  const me = members.find((m) => m.user_id === user?.id);
  const isAdmin = schemaMissing || me?.member_role === "admin";

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = z.string().email().safeParse(email.trim().toLowerCase());
    if (!parsed.success) return toast({ title: "Adresse e-mail invalide", variant: "destructive" });
    if (members.some((m) => m.email.toLowerCase() === parsed.data)) return toast({ title: "Déjà membre de l'équipe", variant: "destructive" });
    if (!scope || !user) return;
    setSending(true);
    const { error } = await db.from("team_invitations").insert({
      email: parsed.data,
      member_role: role,
      invited_by: user.id,
      company_id: scope.kind === "company" ? scope.id : null,
      school_id: scope.kind === "school" ? scope.id : null,
    });
    setSending(false);
    if (error) return toast({ title: "Invitation impossible", description: error.message, variant: "destructive" });
    toast({
      title: "Invitation créée",
      description: `${parsed.data} rejoindra « ${scope.name} » en se connectant avec cette adresse. Envoyez-lui le lien d'inscription.`,
    });
    setEmail("");
    load();
  };

  const mailInvite = (to: string) => {
    const link = `${window.location.origin}/auth?mode=signup&role=${scope?.kind === "school" ? "school" : "recruiter"}`;
    const subject = `Rejoignez ${scope?.name} sur PorteCV`;
    const body = `Bonjour,\n\nJe vous invite à rejoindre l'équipe ${scope?.name} sur PorteCV.\nCréez votre compte (ou connectez-vous) avec cette adresse e-mail : ${to}\n\n${link}\n\n${profile?.first_name || ""}`;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const revoke = async (id: string) => {
    const { error } = await db.from("team_invitations").update({ status: "revoked" }).eq("id", id);
    if (error) return toast({ title: "Erreur", description: error.message, variant: "destructive" });
    load();
  };

  const changeRole = async (userId: string, r: MemberRole | null) => {
    const { error } = await db.rpc("update_team_member", { _user_id: userId, _member_role: r });
    if (error) return toast({ title: "Modification impossible", description: error.message, variant: "destructive" });
    toast({ title: r ? "Rôle mis à jour" : "Membre retiré" });
    load();
  };

  if (primaryRole === "student") {
    return (
      <PageShell app noindex docTitle="Équipe" narrow title="Équipe" subtitle="La gestion d'équipe est réservée aux comptes recruteur et école.">
        <Button asChild><Link to="/student/dashboard">Retour au tableau de bord</Link></Button>
      </PageShell>
    );
  }

  return (
    <PageShell app noindex docTitle="Équipe" narrow eyebrow="Espace de travail" title={scope ? `Équipe · ${scope.name}` : "Équipe"} subtitle="Invitez vos collègues et choisissez ce que chacun peut faire.">
      {scope === undefined ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : scope === null ? (
        <Card><CardContent className="p-8 text-center">
          <p className="font-semibold">Aucun {primaryRole === "school" ? "établissement" : "entreprise"} rattaché à votre compte</p>
          <p className="mt-1 text-sm text-muted-foreground">Rattachez d'abord votre {primaryRole === "school" ? "école" : "entreprise"} pour inviter votre équipe.</p>
          <Button asChild className="mt-4"><Link to={primaryRole === "school" ? "/espace-ecole/parametres" : "/recruiter/dashboard"}>Configurer</Link></Button>
        </CardContent></Card>
      ) : (
        <div className="space-y-6">
          {schemaMissing && (
            <div className="flex gap-3 rounded-2xl border border-amber-500/50 bg-amber-500/10 p-4 text-sm">
              <AlertTriangle className="h-5 w-5 flex-none text-amber-600" />
              <p>La gestion d'équipe nécessite la mise à jour de la base de données (migration <code>team_settings_billing</code>). En attendant, seuls vos propres accès sont affichés.</p>
            </div>
          )}

          {isAdmin && !schemaMissing && (
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" />Inviter un membre</CardTitle><CardDescription>La personne rejoint l'équipe dès qu'elle se connecte avec cette adresse e-mail.</CardDescription></CardHeader>
              <CardContent>
                <form onSubmit={invite} className="grid gap-3 sm:grid-cols-[1fr_180px_auto] sm:items-end">
                  <div className="space-y-2"><Label htmlFor="inv-email">E-mail</Label><Input id="inv-email" type="email" placeholder="collegue@exemple.com" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
                  <div className="space-y-2">
                    <Label>Rôle</Label>
                    <Select value={role} onValueChange={(v) => setRole(v as MemberRole)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{(Object.keys(ROLE_LABEL) as MemberRole[]).map((r) => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" disabled={sending}>{sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}Inviter</Button>
                </form>
                <p className="mt-3 text-xs text-muted-foreground">{ROLE_LABEL[role]} : {ROLE_HELP[role]}</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" />Membres ({members.length})</CardTitle></CardHeader>
            <CardContent className="p-0">
              <ul className="divide-y">
                {members.map((m) => {
                  const name = [m.first_name, m.last_name].filter(Boolean).join(" ") || m.email;
                  const self = m.user_id === user?.id;
                  return (
                    <li key={m.user_id} className="flex flex-wrap items-center gap-4 px-6 py-4">
                      <Avatar><AvatarImage src={m.avatar_url || undefined} alt="" /><AvatarFallback>{name.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{name}{self && <span className="text-muted-foreground"> (vous)</span>}</p>
                        <p className="truncate text-sm text-muted-foreground">{m.email}</p>
                      </div>
                      {isAdmin && !self && !schemaMissing ? (
                        <div className="flex items-center gap-2">
                          <Select value={m.member_role} onValueChange={(v) => changeRole(m.user_id, v as MemberRole)}>
                            <SelectTrigger className="w-[150px]" aria-label={`Rôle de ${name}`}><SelectValue /></SelectTrigger>
                            <SelectContent>{(Object.keys(ROLE_LABEL) as MemberRole[]).map((r) => <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>)}</SelectContent>
                          </Select>
                          <AlertDialog>
                            <AlertDialogTrigger asChild><Button variant="ghost" size="icon" aria-label={`Retirer ${name}`}><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader><AlertDialogTitle>Retirer {name} de l'équipe ?</AlertDialogTitle><AlertDialogDescription>Cette personne perdra l'accès à l'espace {scope.name}. Son compte personnel n'est pas supprimé.</AlertDialogDescription></AlertDialogHeader>
                              <AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={() => changeRole(m.user_id, null)}>Retirer</AlertDialogAction></AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      ) : (
                        <Badge variant={m.member_role === "admin" ? "default" : "secondary"}>{ROLE_LABEL[m.member_role]}</Badge>
                      )}
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>

          {invites.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Mail className="h-5 w-5" />Invitations en attente</CardTitle></CardHeader>
              <CardContent className="p-0">
                <ul className="divide-y">
                  {invites.map((i) => (
                    <li key={i.id} className="flex flex-wrap items-center gap-3 px-6 py-4">
                      <div className="min-w-0 flex-1"><p className="truncate font-medium">{i.email}</p><p className="text-xs text-muted-foreground">{ROLE_LABEL[i.member_role]} · invité le {new Date(i.created_at).toLocaleDateString("fr-FR")}</p></div>
                      {isAdmin && (
                        <>
                          <Button variant="outline" size="sm" onClick={() => mailInvite(i.email)}><Send className="mr-1 h-3.5 w-3.5" />Envoyer par e-mail</Button>
                          <Button variant="ghost" size="sm" onClick={() => revoke(i.id)}><X className="mr-1 h-3.5 w-3.5" />Annuler</Button>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            {(Object.keys(ROLE_LABEL) as MemberRole[]).map((r) => (
              <div key={r} className="rounded-xl border p-4 text-sm"><p className="font-semibold">{ROLE_LABEL[r]}</p><p className="mt-1 text-muted-foreground">{ROLE_HELP[r]}</p></div>
            ))}
          </div>
        </div>
      )}
    </PageShell>
  );
};

export default Equipe;
