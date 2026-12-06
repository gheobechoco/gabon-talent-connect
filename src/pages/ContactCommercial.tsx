import { useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTx } from "@/contexts/LanguageContext";
import { COMPANY } from "@/data/company";
import { Mail, Phone, MapPin, Building2, User, Send, MessageCircle, CheckCircle2 } from "lucide-react";

const ContactCommercial = () => {
  const tx = useTx();
  const [form, setForm] = useState({ name: "", email: "", company: "", phone: "", message: "" });

  const composed = [
    tx("Demande commerciale PorteCV", "PorteCV sales enquiry"),
    `${tx("Nom", "Name")} : ${form.name}`,
    form.company ? `${tx("Entreprise", "Company")} : ${form.company}` : "",
    `${tx("E-mail", "Email")} : ${form.email}`,
    form.phone ? `${tx("Téléphone", "Phone")} : ${form.phone}` : "",
    "",
    form.message,
  ]
    .filter((line, i) => line !== "" || i === 5)
    .join("\n");

  // Rien n'est enregistré côté serveur : le formulaire ouvre WhatsApp avec le message prérempli.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    window.open(`https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(composed)}`, "_blank", "noopener,noreferrer");
  };

  const mailtoHref = `mailto:${COMPANY.email}?subject=${encodeURIComponent(tx("Demande commerciale PorteCV", "PorteCV sales enquiry"))}&body=${encodeURIComponent(composed)}`;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-12 md:py-20">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
            {tx("Contacter l'équipe commerciale", "Contact the sales team")}
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {tx(
              "Une question sur les annonces, les packs de profils certifiés ou l'offre école ? Écrivez-nous sur WhatsApp ou par e-mail.",
              "A question about job posts, CV packs or the school offer? Write to us on WhatsApp or by email.",
            )}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
          <Card className="border-border">
            <CardHeader>
              <CardTitle>{tx("Préparer votre message", "Write your message")}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {tx("Le bouton ouvre WhatsApp avec votre message déjà rempli.", "The button opens WhatsApp with your message already filled in.")}
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cc-name" className="text-sm font-medium text-foreground mb-1 block">{tx("Nom complet *", "Full name *")}</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input id="cc-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={tx("Votre nom", "Your name")} className="pl-10" required />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="cc-company" className="text-sm font-medium text-foreground mb-1 block">{tx("Entreprise", "Company")}</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <Input id="cc-company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder={tx("Nom de l'entreprise", "Company name")} className="pl-10" />
                    </div>
                  </div>
                </div>
                <div>
                  <label htmlFor="cc-email" className="text-sm font-medium text-foreground mb-1 block">{tx("E-mail professionnel *", "Work email *")}</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input id="cc-email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" placeholder="email@entreprise.com" className="pl-10" required />
                  </div>
                </div>
                <div>
                  <label htmlFor="cc-phone" className="text-sm font-medium text-foreground mb-1 block">{tx("Téléphone", "Phone")}</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input id="cc-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+241 XX XX XX XX" className="pl-10" />
                  </div>
                </div>
                <div>
                  <label htmlFor="cc-message" className="text-sm font-medium text-foreground mb-1 block">Message *</label>
                  <Textarea id="cc-message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder={tx("Décrivez votre besoin en recrutement", "Describe your hiring need")} rows={5} required />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button type="submit" className="gap-2" size="lg">
                    <Send className="w-4 h-4" />
                    {tx("Envoyer sur WhatsApp", "Send on WhatsApp")}
                  </Button>
                  <a href={mailtoHref} className="text-sm text-primary hover:underline">
                    {tx("ou envoyer par e-mail", "or send by email")}
                  </a>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="border-border">
              <CardContent className="p-6">
                <ul className="space-y-4 text-sm">
                  <li className="flex items-start gap-3">
                    <MessageCircle className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                    <div>
                      <p className="font-medium text-foreground">WhatsApp</p>
                      <a
                        href={`https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(tx("Bonjour PorteCV, je souhaite des informations sur vos offres recruteur.", "Hello PorteCV, I would like information about your recruiter plans."))}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline tabular-nums"
                      >
                        {COMPANY.phoneDisplay}
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Phone className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                    <div>
                      <p className="font-medium text-foreground">{tx("Téléphone", "Phone")}</p>
                      <a href={`tel:${COMPANY.phoneE164}`} className="text-primary hover:underline tabular-nums">{COMPANY.phoneDisplay}</a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Mail className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                    <div>
                      <p className="font-medium text-foreground">{tx("E-mail", "Email")}</p>
                      <a href={`mailto:${COMPANY.email}`} className="text-primary hover:underline">{COMPANY.email}</a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                    <div>
                      <p className="font-medium text-foreground">{tx("Ville", "City")}</p>
                      <p className="text-muted-foreground">{COMPANY.city}, {COMPANY.country}</p>
                    </div>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardContent className="p-6">
                <h2 className="font-semibold text-foreground mb-4">{tx("Ce que vous obtenez", "What you get")}</h2>
                <ul className="space-y-3">
                  {[
                    tx("Des profils dont l'école a certifié le parcours", "Profiles whose school has certified their record"),
                    tx("Des filtres par compétence, formation et ville", "Filters by skill, programme and city"),
                    tx("Une première annonce Basic gratuite", "A first Basic job post for free"),
                    tx("Paiement par Airtel Money", "Payment by Airtel Money"),
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-foreground">
                      <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ContactCommercial;
