import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Check, Minus, ShieldCheck, Smartphone, Receipt, HelpCircle } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MOBILE_MONEY, MobileMoneyBadge } from "@/components/payments/MobileMoney";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/hooks/useCart";
import { useToast } from "@/hooks/use-toast";
import { Audience, CV_PACKS, PLANS, Plan, RECRUITER_COMPARISON, formatFCFA } from "@/data/pricing";
import { cn } from "@/lib/utils";

const AUDIENCES: Array<{ id: Audience; label: string }> = [
  { id: "etudiants", label: "Étudiants" },
  { id: "recruteurs", label: "Recruteurs" },
  { id: "ecoles", label: "Écoles" },
];

const PRICING_FAQ = [
  { q: "Le PorteCV est-il vraiment gratuit pour les étudiants ?", a: "Oui. La création, la publication, le partage et la demande de certification sont gratuits pour les étudiants et jeunes diplômés." },
  { q: "Quels moyens de paiement acceptez-vous ?", a: "Uniquement le mobile money local : Airtel Money et Mobicash. Aucune carte bancaire n'est nécessaire. Vous validez le paiement avec votre code secret sur votre téléphone." },
  { q: "Est-ce un abonnement ?", a: "Non. Les annonces et les packs de CV sont des achats ponctuels, sans engagement ni renouvellement automatique. Le forfait école est annuel, sur devis." },
  { q: "Les prix sont-ils TTC ?", a: "Les prix affichés sont hors taxes. La TVA de 18 % est ajoutée au moment du paiement et apparaît sur votre facture." },
  { q: "Où retrouver mes factures ?", a: "Dans votre espace, rubrique Facturation. Chaque paiement génère une facture que vous pouvez télécharger ou imprimer." },
  { q: "Puis-je être remboursé ?", a: "Une commande non encore utilisée peut être annulée tant qu'elle est en attente de paiement. Pour toute autre demande, écrivez-nous depuis la page Contact." },
];

const Price = ({ plan }: { plan: Plan }) => (
  <div className="mt-6">
    {plan.priceFCFA === null ? (
      <p className="font-display text-3xl font-bold">Sur devis</p>
    ) : plan.priceFCFA === 0 ? (
      <p className="font-display text-4xl font-bold">Gratuit</p>
    ) : (
      <p className="font-display text-4xl font-bold">{formatFCFA(plan.priceFCFA)}</p>
    )}
    <p className="mt-1 text-sm text-muted-foreground">{plan.unit}{plan.priceFCFA ? " · HT" : ""}</p>
  </div>
);

const Tarifs = () => {
  const [params, setParams] = useSearchParams();
  const initial = (params.get("pour") as Audience) || "etudiants";
  const [audience, setAudience] = useState<Audience>(AUDIENCES.some((a) => a.id === initial) ? initial : "etudiants");
  const { user, primaryRole } = useAuth();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const navigate = useNavigate();

  const choose = (a: Audience) => {
    setAudience(a);
    setParams({ pour: a }, { replace: true });
  };

  const handlePlan = async (plan: Plan) => {
    if (!plan.cart || !plan.priceFCFA) return navigate(plan.cta.to);
    if (!user) return navigate("/auth?redirect=/tarifs?pour=recruteurs");
    if (primaryRole !== "recruiter") {
      toast({ title: "Réservé aux recruteurs", description: "Connectez-vous avec un compte recruteur pour acheter.", variant: "destructive" });
      return;
    }
    await addToCart(plan.cart.type, plan.cart.name, plan.priceFCFA);
    toast({ title: "Ajouté au panier", description: plan.name });
  };

  const handlePack = async (name: string, price: number) => {
    if (!user) return navigate("/auth?redirect=/tarifs?pour=recruteurs");
    if (primaryRole !== "recruiter") {
      toast({ title: "Réservé aux recruteurs", description: "Connectez-vous avec un compte recruteur pour acheter.", variant: "destructive" });
      return;
    }
    await addToCart("cv_pack", `Pack ${name}`, price);
    toast({ title: "Ajouté au panier", description: `Pack ${name}` });
  };

  const plans = PLANS.filter((p) => p.audience === audience);

  return (
    <PageShell
      docTitle="Tarifs"
      eyebrow="Tarifs"
      title={<>Des prix simples, <span className="text-primary">payables par mobile money.</span></>}
      subtitle="Gratuit pour les étudiants. Paiement à l'acte pour les recruteurs. Forfait annuel pour les écoles. Sans carte bancaire, sans engagement."
    >
      {/* Sélecteur d'audience */}
      <div role="tablist" aria-label="Tarifs par profil" className="mx-auto mb-10 flex w-fit rounded-full border bg-muted p-1">
        {AUDIENCES.map((a) => (
          <button
            key={a.id}
            role="tab"
            type="button"
            aria-selected={audience === a.id}
            onClick={() => choose(a.id)}
            className={cn(
              "rounded-full px-5 py-2.5 text-sm font-semibold transition",
              audience === a.id ? "bg-background text-foreground shadow" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {a.label}
          </button>
        ))}
      </div>

      {/* Forfaits */}
      <div className={cn("mx-auto grid gap-6", plans.length === 1 ? "max-w-md" : plans.length === 2 ? "max-w-3xl md:grid-cols-2" : "md:grid-cols-3")}>
        {plans.map((plan) => (
          <div key={plan.id} className={cn("relative flex flex-col rounded-2xl border bg-card p-7 shadow-sm", plan.highlight && "border-2 border-primary shadow-lg")}>
            {plan.highlight && plans.length > 1 && <Badge className="absolute -top-3 left-7">Le plus choisi</Badge>}
            <h2 className="text-xl font-bold">{plan.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{plan.tagline}</p>
            <Price plan={plan} />
            <ul className="mt-6 flex-1 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm">
                  <Check className="mt-0.5 h-4 w-4 flex-none text-primary" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <Button className="mt-8 w-full" variant={plan.highlight ? "default" : "outline"} onClick={() => handlePlan(plan)}>
              {plan.cta.label}
            </Button>
          </div>
        ))}
      </div>

      {/* Compléments recruteurs */}
      {audience === "recruteurs" && (
        <>
          <section className="mt-16">
            <h2 className="font-display text-2xl font-bold">Packs d'accès à la CVthèque</h2>
            <p className="mt-2 text-muted-foreground">Consultez les PorteCV complets et contactez directement les candidats.</p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {CV_PACKS.map((p) => (
                <div key={p.name} className="rounded-2xl border bg-card p-6">
                  <p className="text-lg font-bold">Pack {p.name}</p>
                  <p className="mt-2 font-display text-3xl font-bold">{formatFCFA(p.priceFCFA)}</p>
                  <p className="text-sm text-muted-foreground">soit {formatFCFA(Math.round(p.priceFCFA / p.count))} par CV · HT</p>
                  <ul className="mt-4 space-y-2 text-sm">
                    {p.benefits.map((b) => (
                      <li key={b} className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" />{b}</li>
                    ))}
                  </ul>
                  <Button variant="outline" className="mt-5 w-full" onClick={() => handlePack(p.name, p.priceFCFA)}>Ajouter au panier</Button>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-16">
            <h2 className="font-display text-2xl font-bold">Comparer les annonces</h2>
            <div className="mt-6 overflow-x-auto rounded-2xl border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[220px]">Fonctionnalité</TableHead>
                    <TableHead className="text-center">Basic</TableHead>
                    <TableHead className="text-center">Premium</TableHead>
                    <TableHead className="text-center">Illimitées</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {RECRUITER_COMPARISON.map((row) => (
                    <TableRow key={row.feature}>
                      <TableCell className="font-medium">{row.feature}</TableCell>
                      {row.values.map((v, i) => (
                        <TableCell key={i} className="text-center">
                          {typeof v === "string" ? v : v ? <Check className="mx-auto h-4 w-4 text-primary" aria-label="Inclus" /> : <Minus className="mx-auto h-4 w-4 text-muted-foreground" aria-label="Non inclus" />}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        </>
      )}

      {/* Paiement */}
      <section className="mt-16 grid gap-6 rounded-2xl border bg-muted/40 p-7 md:grid-cols-3">
        <div className="md:col-span-1">
          <h2 className="flex items-center gap-2 text-xl font-bold"><Smartphone className="h-5 w-5 text-primary" />Paiement local</h2>
          <p className="mt-2 text-sm text-muted-foreground">Payez depuis votre téléphone, en FCFA.</p>
          <div className="mt-4 flex gap-3">{MOBILE_MONEY.map((m) => <MobileMoneyBadge key={m.id} id={m.id} />)}</div>
        </div>
        <div className="flex gap-3">
          <ShieldCheck className="h-6 w-6 flex-none text-primary" />
          <div><p className="font-semibold">Sans carte bancaire</p><p className="text-sm text-muted-foreground">Vous validez chaque paiement avec votre code secret mobile money.</p></div>
        </div>
        <div className="flex gap-3">
          <Receipt className="h-6 w-6 flex-none text-primary" />
          <div><p className="font-semibold">Facture automatique</p><p className="text-sm text-muted-foreground">Retrouvez et imprimez vos factures dans la rubrique Facturation.</p></div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto mt-16 max-w-3xl">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><HelpCircle className="h-6 w-6 text-primary" />Questions sur les tarifs</h2>
        <Accordion type="single" collapsible className="mt-4">
          {PRICING_FAQ.map((f, i) => (
            <AccordionItem key={f.q} value={`q${i}`}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <p className="mt-6 text-sm text-muted-foreground">
          Une autre question ? <Link to="/aide" className="font-medium text-primary underline-offset-4 hover:underline">Centre d'aide</Link> ou <Link to="/contact" className="font-medium text-primary underline-offset-4 hover:underline">contactez-nous</Link>.
        </p>
      </section>
    </PageShell>
  );
};

export default Tarifs;
