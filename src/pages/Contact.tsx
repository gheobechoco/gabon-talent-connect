import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useTx } from "@/contexts/LanguageContext";
import { COMPANY } from "@/data/company";
import { Mail, Phone, MapPin, Send, MessageCircle, ChevronRight } from "lucide-react";

/** Lien WhatsApp vers le numéro de PorteCV, avec un message prérempli */
const whatsappLink = (text: string) => `https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(text)}`;

const Contact = () => {
  const tx = useTx();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const subjectOptions = [
    { value: "general", label: tx("Question générale", "General question") },
    { value: "partnership", label: tx("École : devenir partenaire", "School: become a partner") },
    { value: "student", label: tx("Support étudiant", "Student support") },
    { value: "recruiter", label: tx("Support recruteur", "Recruiter support") },
    { value: "payment", label: tx("Paiement", "Payment") },
    { value: "technical", label: tx("Problème technique", "Technical issue") },
    { value: "other", label: tx("Autre", "Other") },
  ];

  const subjectLabel = subjectOptions.find((o) => o.value === formData.subject)?.label ?? "";

  const composedMessage = [
    `${tx("Sujet", "Subject")} : ${subjectLabel}`,
    `${tx("Nom", "Name")} : ${formData.name}`,
    `${tx("E-mail", "Email")} : ${formData.email}`,
    formData.phone ? `${tx("Téléphone", "Phone")} : ${formData.phone}` : "",
    "",
    formData.message,
  ]
    .filter((line, i) => line !== "" || i === 4)
    .join("\n");

  // Le formulaire n'enregistre rien côté serveur : il ouvre WhatsApp avec le message prérempli.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    window.open(whatsappLink(composedMessage), "_blank", "noopener,noreferrer");
  };

  const mailtoHref = `mailto:${COMPANY.email}?subject=${encodeURIComponent(`PorteCV : ${subjectLabel}`)}&body=${encodeURIComponent(composedMessage)}`;

  const quickWhatsapp = whatsappLink(tx("Bonjour PorteCV, j'ai une question : ", "Hello PorteCV, I have a question: "));

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1">
        <div className="container mx-auto px-4 pt-6">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-primary transition-colors">{tx("Accueil", "Home")}</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground font-medium">Contact</span>
          </nav>
        </div>

        <section className="py-8 md:py-12">
          <div className="container mx-auto px-4 max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
              {tx("Contactez-nous", "Contact us")}
            </h1>
            <p className="text-lg text-muted-foreground">
              {tx(
                "Le plus rapide : WhatsApp. Vous pouvez aussi écrire par e-mail ou appeler.",
                "The fastest way is WhatsApp. You can also email or call us.",
              )}
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 pb-12 md:pb-16">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card className="p-6 md:p-8">
                <h2 className="text-2xl font-display font-semibold mb-2">{tx("Préparer votre message", "Write your message")}</h2>
                <p className="text-sm text-muted-foreground mb-6">
                  {tx(
                    "Le bouton ouvre WhatsApp avec votre message déjà rempli. Il ne reste qu'à l'envoyer.",
                    "The button opens WhatsApp with your message already filled in. You just have to send it.",
                  )}
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">{tx("Nom complet *", "Full name *")}</Label>
                      <Input id="name" name="name" value={formData.name} onChange={handleChange} placeholder={tx("Votre nom", "Your name")} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">{tx("E-mail *", "Email *")}</Label>
                      <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder={tx("votre@email.com", "your@email.com")} required />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone">{tx("Téléphone", "Phone")}</Label>
                      <Input id="phone" name="phone" value={formData.phone} onChange={handleChange} placeholder="+241 XX XX XX XX" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="subject">{tx("Sujet *", "Subject *")}</Label>
                      <select
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                        required
                      >
                        <option value="">{tx("Sélectionner", "Select")}</option>
                        {subjectOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Message *</Label>
                    <Textarea id="message" name="message" value={formData.message} onChange={handleChange} placeholder={tx("Décrivez votre demande", "Describe your request")} rows={6} required />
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
              </Card>
            </div>

            <div className="lg:col-span-1">
              <Card className="p-6 md:p-8 lg:sticky lg:top-24">
                <h3 className="font-display text-xl font-semibold mb-5">{tx("Nos coordonnées", "Our details")}</h3>
                <ul className="space-y-4 text-sm">
                  <li className="flex items-start gap-3">
                    <MessageCircle className="w-4 h-4 mt-0.5 text-primary shrink-0" />
                    <div>
                      <p className="font-medium text-foreground">WhatsApp</p>
                      <a href={quickWhatsapp} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline tabular-nums">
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
              </Card>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Contact;
