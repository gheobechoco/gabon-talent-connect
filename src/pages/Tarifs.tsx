import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Check, Minus, ShieldCheck, Smartphone, Receipt, HelpCircle } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PaymentLogos } from "@/components/payments/MobileMoney";
import { PAYMENT_RECEIVERS, PAYMENT_REVIEW_DELAY_EN, PAYMENT_REVIEW_DELAY_FR } from "@/data/company";
import { useCart } from "@/hooks/useCart";
import { Audience, CV_PACKS, Plan, formatFCFA, getCvPacks, getPlans, getRecruiterComparison, getSchoolTiers } from "@/data/pricing";
import { useLanguage, pickLang, useTx } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

const AUDIENCES: Array<{ id: Audience; label: string; labelEn: string }> = [
  { id: "etudiants", label: "Étudiants", labelEn: "Students" },
  { id: "recruteurs", label: "Recruteurs", labelEn: "Recruiters" },
  { id: "ecoles", label: "Écoles", labelEn: "Schools" },
];

const AIRTEL_NUMBER = PAYMENT_RECEIVERS.airtel_money?.display ?? "";

type FaqItem = { q: string; a: string; link?: { to: string; label: string } };

const PRICING_FAQ_FR: FaqItem[] = [
  { q: "Le PorteCV est-il vraiment gratuit pour les étudiants ?", a: "Oui. La création, la publication, le partage et la demande de certification sont gratuits pour les étudiants et jeunes diplômés." },
  { q: "Quels moyens de paiement acceptez-vous ?", a: "Uniquement le mobile money : Airtel Money aujourd'hui, Moov Money bientôt. Pas de carte bancaire, de virement ni d'espèces." },
  { q: "Comment se passe le paiement ?", a: `Vous envoyez le montant par Airtel Money au ${AIRTEL_NUMBER}, saisissez l'identifiant de transaction reçu par SMS, et votre commande est validée ${PAYMENT_REVIEW_DELAY_FR}. Elle n'est activée qu'après cette vérification.` },
  { q: "Combien de temps une annonce reste-t-elle en ligne ?", a: "Une annonce Basic ou Premium reste en ligne 60 jours. Le forfait Annonces illimitées est valable 12 mois à compter de la validation du paiement, et inclut la convention de stage numérique et le registre des stagiaires et apprentis." },
  { q: "Les crédits des packs de profils expirent-ils ?", a: "Non. Les crédits d'un pack de profils certifiés n'ont pas de date d'expiration, et un profil que vous avez déjà ouvert n'est jamais recompté. Les crédits des anciens packs CV restent valables." },
  { q: "Est-ce un abonnement ?", a: "Non. Les annonces et les packs de profils sont des achats ponctuels, sans engagement ni renouvellement automatique. Pour les écoles : pilote gratuit pour une promotion, puis forfait annuel selon l'effectif, à partir de 150 000 FCFA HT par an." },
  { q: "Les prix sont-ils TTC ?", a: "Les prix affichés sont hors taxes. La TVA de 18 % est ajoutée au moment du paiement et apparaît sur votre facture." },
  { q: "Où retrouver mes factures ?", a: "Dans votre espace, rubrique Facturation. Chaque paiement validé génère une facture que vous pouvez télécharger ou imprimer." },
  { q: "Puis-je être remboursé ?", a: "Une commande pas encore validée s'annule depuis Facturation. Un paiement validé dont les crédits ou l'annonce n'ont pas été utilisés est remboursable sur demande dans les 14 jours. ", link: { to: "/cgv", label: "Conditions générales de vente" } },
];

const PRICING_FAQ_EN: FaqItem[] = [
  { q: "Is PorteCV really free for students?", a: "Yes. Creating, publishing, sharing and requesting certification are free for students and recent graduates." },
  { q: "Which payment methods do you accept?", a: "Mobile money only: Airtel Money today, Moov Money coming soon. No bank card, bank transfer or cash." },
  { q: "How does payment work?", a: `You send the amount by Airtel Money to ${AIRTEL_NUMBER}, enter the transaction ID you receive by SMS, and your order is validated ${PAYMENT_REVIEW_DELAY_EN}. It is only activated after this check.` },
  { q: "How long does a job listing stay online?", a: "A Basic or Premium listing stays online for 60 days. The Unlimited Listings package is valid for 12 months from payment validation, and includes the digital internship agreement and the register of interns and apprentices." },
  { q: "Do profile pack credits expire?", a: "No. Certified profile pack credits never expire, and a profile you have already opened is never counted again. Credits from former CV packs remain valid." },
  { q: "Is it a subscription?", a: "No. Job listings and profile packs are one-off purchases, with no commitment or automatic renewal. For schools: a free pilot for one graduating class, then an annual package based on enrolment, from 150,000 FCFA excl. tax per year." },
  { q: "Are prices tax-inclusive?", a: "Prices shown exclude tax. 18% VAT is added at checkout and appears on your invoice." },
  { q: "Where can I find my invoices?", a: "In your space, under Billing. Every validated payment generates an invoice that you can download or print." },
  { q: "Can I get a refund?", a: "An order not yet validated can be cancelled from Billing. A validated payment whose credits or listing have not been used can be refunded on request within 14 days. ", link: { to: "/cgv", label: "Terms of sale" } },
];

const Price = ({ plan }: { plan: Plan }) => {
  const tx = useTx();
  return (
  <div className="mt-6">
    {plan.priceFCFA === null ? (
      <p className="font-display text-3xl font-bold">{plan.priceLabel ?? tx("Sur devis", "On quote")}</p>
    ) : plan.priceFCFA === 0 ? (
      <p className="font-display text-4xl font-bold">{tx("Gratuit", "Free")}</p>
    ) : (
      <p className="font-display text-4xl font-bold tabular-nums">{formatFCFA(plan.priceFCFA)}</p>
    )}
    <p className="mt-1 text-sm text-muted-foreground">{plan.unit}{plan.priceFCFA ? tx(" · HT", " · excl. tax") : ""}</p>
  </div>
  );
};

const Tarifs = () => {
  const [params, setParams] = useSearchParams();
  const { primaryRole } = useAuth();
  const location = useLocation();
  // Onglet par défaut : celui de la personne connectée, sinon « Recruteurs » (ceux qui paient regardent les prix)
  const roleAudience: Audience = primaryRole === "student" ? "etudiants" : primaryRole === "school" ? "ecoles" : "recruteurs";
  const initial = (params.get("pour") as Audience) || roleAudience;
  const [audience, setAudience] = useState<Audience>(AUDIENCES.some((a) => a.id === initial) ? initial : "recruteurs");
  useEffect(() => {
    if (!params.get("pour")) setAudience(roleAudience);
  }, [roleAudience, params]);
  // Lien direct vers les packs (depuis un profil verrouillé de la CVthèque)
  useEffect(() => {
    if (location.hash === "#packs" && audience === "recruteurs") {
      requestAnimationFrame(() => document.getElementById("packs")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }, [location.hash, audience]);
  const { addToCart } = useCart();
  const tx = useTx();
  const { language } = useLanguage();
  const navigate = useNavigate();

  const choose = (a: Audience) => {
    setAudience(a);
    setParams({ pour: a }, { replace: true });
  };

  const handlePlan = async (plan: Plan) => {
    if (!plan.cart || !plan.priceFCFA) return navigate(plan.cta.to);
    // Connexion, rôle recruteur, limites et message : gérés par useCart
    await addToCart(plan.cart.type, plan.cart.name, plan.priceFCFA, 1, undefined, plan.cart.code);
  };

  const handlePack = async (index: number) => {
    const pack = CV_PACKS[index];
    await addToCart("cv_pack", pack.cartName, pack.priceFCFA, 1, undefined, pack.code);
  };

  const cvPacks = getCvPacks(language);
  const comparison = getRecruiterComparison(language);
  const schoolTiers = getSchoolTiers(language);
  const faq = pickLang(language, PRICING_FAQ_FR, PRICING_FAQ_EN);
  const plans = getPlans(language).filter((p) => p.audience === audience);

  return (
    <PageShell
      docTitle={tx("Tarifs", "Pricing")}
      eyebrow={tx("Tarifs", "Pricing")}
      title={tx(<>Le CV signé par l'école, <span className="text-primary">à des prix simples</span></>, <>The CV signed by the school, <span className="text-primary">at simple prices</span></>)}
      subtitle={tx("Recrutez un stagiaire ou un jeune diplômé dont le diplôme et les compétences sont confirmés par son école, avec la convention de stage prête à signer. Gratuit pour les étudiants, prix hors taxes, paiement par Airtel Money.", "Hire an intern or a recent graduate whose degree and skills are confirmed by their school, with the internship agreement ready to sign. Free for students, prices excl. tax, payment by Airtel Money.")}
    >
      {/* Sélecteur d'audience */}
      <div role="tablist" aria-label={tx("Tarifs par profil", "Pricing by profile")} className="mx-auto mb-10 flex w-fit rounded-full border bg-muted p-1">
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
            {tx(a.label, a.labelEn)}
          </button>
        ))}
      </div>

      {/* Forfaits */}
      <div className={cn("mx-auto grid gap-6", plans.length === 1 ? "max-w-md" : plans.length === 2 ? "max-w-3xl md:grid-cols-2" : "md:grid-cols-3")}>
        {plans.map((plan) => (
          <div key={plan.id} className={cn("relative flex flex-col rounded-2xl border bg-card p-7", plan.highlight && "border-2 border-primary")}>
            {plan.highlight && plans.length > 1 && <Badge className="absolute -top-3 left-7">{tx("Recommandé", "Recommended")}</Badge>}
            <h2 className="text-xl font-bold">{plan.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{plan.tagline}</p>
            <Price plan={plan} />
            {plan.id === "annonces-illimitees" && (
              <p className="mt-2 text-sm font-medium text-primary">{tx("Rentable dès la 4e annonce Premium (4 × 25 000 = 100 000 FCFA HT).", "Pays off from the 4th Premium listing (4 × 25,000 = 100,000 FCFA excl. tax).")}</p>
            )}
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
            {plan.cart && plan.priceFCFA ? (
              <p className="mt-2 text-center text-xs text-muted-foreground">{tx("Remboursé sur demande sous 14 jours si non utilisé.", "Refunded on request within 14 days if unused.")}</p>
            ) : null}
          </div>
        ))}
      </div>

      {/* Forfait annuel école selon l'effectif */}
      {audience === "ecoles" && (
        <section className="mx-auto mt-16 max-w-3xl">
          <h2 className="font-display text-2xl font-bold">{tx("Après le pilote : forfait annuel selon l'effectif", "After the pilot: annual package based on enrolment")}</h2>
          <p className="mt-2 text-muted-foreground">{tx("Tarifs indicatifs, fixés avec les écoles pilotes. Prix hors taxes, TVA 18 % en sus.", "Indicative prices, set with our pilot schools. Prices excl. tax, plus 18% VAT.")}</p>
          <ul className="mt-6 divide-y rounded-2xl border bg-card">
            {schoolTiers.map((t) => (
              <li key={t.label} className="flex items-center justify-between gap-4 px-5 py-4">
                <span>{t.label}</span>
                <span className="font-semibold tabular-nums">{formatFCFA(t.priceFCFA)} {tx("HT / an", "excl. tax / year")}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Compléments recruteurs */}
      {audience === "recruteurs" && (
        <>
          <section id="packs" className="mt-16 scroll-mt-24">
            <h2 className="font-display text-2xl font-bold">{tx("Packs de profils certifiés", "Certified profile packs")}</h2>
            <p className="mt-2 text-muted-foreground">{tx("Ouvrez le PorteCV complet d'un candidat, vérifiez ce que son école a certifié et contactez-le directement.", "Open a candidate's full PorteCV, check what their school has certified and contact them directly.")}</p>
            <div className="mt-6 grid max-w-3xl gap-4 md:grid-cols-2">
              {cvPacks.map((p, index) => (
                <div key={p.code} className="rounded-2xl border bg-card p-6">
                  <p className="text-lg font-bold">Pack {p.name}</p>
                  <p className="mt-2 font-display text-3xl font-bold tabular-nums">{formatFCFA(p.priceFCFA)}</p>
                  <p className="text-sm text-muted-foreground tabular-nums">{tx("soit", "or")} {formatFCFA(Math.round(p.priceFCFA / p.count))} {tx("par profil · HT", "per profile · excl. tax")}</p>
                  {index > 0 && cvPacks[0] && Math.round(p.priceFCFA / p.count) < Math.round(cvPacks[0].priceFCFA / cvPacks[0].count) && (
                    <p className="mt-1 text-sm font-medium text-primary tabular-nums">
                      {tx(
                        `${Math.round((1 - (p.priceFCFA / p.count) / (cvPacks[0].priceFCFA / cvPacks[0].count)) * 100)} % de moins par profil que le pack de ${cvPacks[0].count}`,
                        `${Math.round((1 - (p.priceFCFA / p.count) / (cvPacks[0].priceFCFA / cvPacks[0].count)) * 100)}% less per profile than the ${cvPacks[0].count}-pack`,
                      )}
                    </p>
                  )}
                  <ul className="mt-4 space-y-2 text-sm">
                    {p.benefits.map((b) => (
                      <li key={b} className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" />{b}</li>
                    ))}
                  </ul>
                  <Button variant="outline" className="mt-5 w-full" onClick={() => handlePack(index)}>{tx("Ajouter au panier", "Add to cart")}</Button>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-16">
            <h2 className="font-display text-2xl font-bold">{tx("Comparer les annonces", "Compare listings")}</h2>
            <div className="mt-6 overflow-x-auto rounded-2xl border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="min-w-[220px]">{tx("Fonctionnalité", "Feature")}</TableHead>
                    <TableHead className="text-center">Basic</TableHead>
                    <TableHead className="text-center">Premium</TableHead>
                    <TableHead className="text-center">{tx("Illimitées", "Unlimited")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {comparison.map((row) => (
                    <TableRow key={row.feature}>
                      <TableCell className="font-medium">{row.feature}</TableCell>
                      {row.values.map((v, i) => (
                        <TableCell key={i} className="text-center">
                          {typeof v === "string" ? v : v ? <Check className="mx-auto h-4 w-4 text-primary" aria-label={tx("Inclus", "Included")} /> : <Minus className="mx-auto h-4 w-4 text-muted-foreground" aria-label={tx("Non inclus", "Not included")} />}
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
          <h2 className="flex items-center gap-2 text-xl font-bold"><Smartphone className="h-5 w-5 text-primary" />{tx("Paiement local", "Local payment")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{tx("Payez depuis votre téléphone, en FCFA.", "Pay from your phone, in FCFA.")}</p>
          <PaymentLogos className="mt-4" />
        </div>
        <div className="flex gap-3">
          <ShieldCheck className="h-6 w-6 flex-none text-primary" />
          <div><p className="font-semibold">{tx("Sans carte bancaire", "No bank card")}</p><p className="text-sm text-muted-foreground">{tx(`Vous envoyez le montant par Airtel Money au ${AIRTEL_NUMBER}, puis saisissez l'identifiant de transaction. Validation ${PAYMENT_REVIEW_DELAY_FR}.`, `You send the amount by Airtel Money to ${AIRTEL_NUMBER}, then enter the transaction ID. Validated ${PAYMENT_REVIEW_DELAY_EN}.`)}</p></div>
        </div>
        <div className="flex gap-3">
          <Receipt className="h-6 w-6 flex-none text-primary" />
          <div><p className="font-semibold">{tx("Facture après paiement", "Invoice after payment")}</p><p className="text-sm text-muted-foreground">{tx("Chaque paiement validé donne une facture avec la TVA, à télécharger dans la rubrique Facturation.", "Every validated payment gives an invoice with VAT, to download under Billing.")}</p></div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto mt-16 max-w-3xl">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><HelpCircle className="h-6 w-6 text-primary" />{tx("Questions sur les tarifs", "Pricing questions")}</h2>
        <Accordion type="single" collapsible className="mt-4">
          {faq.map((f, i) => (
            <AccordionItem key={f.q} value={`q${i}`}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {f.a}
                {f.link && <> <Link to={f.link.to} className="font-medium text-primary underline-offset-4 hover:underline">{f.link.label}</Link></>}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <p className="mt-6 text-sm text-muted-foreground">
          {tx("Une autre question ?", "Another question?")} <Link to="/aide" className="font-medium text-primary underline-offset-4 hover:underline">{tx("Centre d'aide", "Help center")}</Link> {tx("ou", "or")} <Link to="/contact" className="font-medium text-primary underline-offset-4 hover:underline">{tx("contactez-nous", "contact us")}</Link>.
        </p>
      </section>
    </PageShell>
  );
};

export default Tarifs;
