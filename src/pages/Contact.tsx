import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useTx } from "@/contexts/LanguageContext";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  Clock,
  MessageSquare,
  Users,
  Building2,
  GraduationCap,
  Briefcase,
  ChevronRight
} from "lucide-react";

const Contact = () => {
  const tx = useTx();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    type: "general"
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simuler l'envoi
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 1500);
  };

  const contactInfo = [
    {
      icon: Mail,
      title: tx("Email", "Email"),
      details: "contact@portecv.ga",
      description: tx("Réponse sous 24-48h", "Reply within 24-48h")
    },
    {
      icon: Phone,
      title: tx("Téléphone", "Phone"),
      details: "+241 01 23 45 67",
      description: tx("Lun-Ven, 9h-18h", "Mon-Fri, 9am-6pm")
    },
    {
      icon: MapPin,
      title: tx("Adresse", "Address"),
      details: "Libreville, Gabon",
      description: tx("BP 1234", "P.O. Box 1234")
    },
    {
      icon: Clock,
      title: tx("Horaires", "Opening hours"),
      details: tx("Lun-Ven: 9h-18h", "Mon-Fri: 9am-6pm"),
      description: tx("Sam-Dim: Fermé", "Sat-Sun: Closed")
    }
  ];

  const subjectOptions = [
    { value: "general", label: tx("Question générale", "General question") },
    { value: "partnership", label: tx("Devenir partenaire", "Become a partner") },
    { value: "student", label: tx("Support étudiant", "Student support") },
    { value: "recruiter", label: tx("Support recruteur", "Recruiter support") },
    { value: "technical", label: tx("Problème technique", "Technical issue") },
    { value: "other", label: tx("Autre", "Other") }
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Fil d'Ariane - repositionné en haut avec padding */}
        <div className="container mx-auto px-4 pt-6">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-primary transition-colors">{tx("Accueil", "Home")}</Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground font-medium">Contact</span>
          </nav>
        </div>

        {/* Hero Section simplifiée (fond blanc, pas de dégradé) */}
        <section className="py-8 md:py-12">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-3xl mx-auto text-center"
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
                <MessageSquare className="w-4 h-4" />
                <span className="text-sm font-semibold">{tx("Support & Assistance", "Support & Assistance")}</span>
              </div>

              <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
                {tx("Contactez-nous", "Contact us")}
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                {tx("Une question ? Un projet ? Notre équipe est là pour vous répondre.", "A question? A project? Our team is here to help.")}
              </p>
            </motion.div>
          </div>
        </section>

        {/* Contact Info Cards - légèrement remontées */}
        <section className="container mx-auto px-4 -mt-4 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {contactInfo.map((info, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-5 text-center hover:shadow-lg transition-shadow border-2 hover:border-primary/20">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <info.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">{info.title}</h3>
                  <p className="text-sm text-primary font-medium mb-1">{info.details}</p>
                  <p className="text-xs text-muted-foreground">{info.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Formulaire de contact */}
        <section className="container mx-auto px-4 py-12 md:py-16">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Formulaire */}
            <div className="lg:col-span-2">
              <Card className="p-6 md:p-8 shadow-md">
                {!isSubmitted ? (
                  <>
                    <h2 className="text-2xl font-display font-semibold mb-6">{tx("Envoyez-nous un message", "Send us a message")}</h2>

                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">{tx("Nom complet *", "Full name *")}</Label>
                          <Input
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder={tx("Votre nom", "Your name")}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Email *</Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder={tx("votre@email.com", "your@email.com")}
                            required
                          />
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="phone">{tx("Téléphone", "Phone")}</Label>
                          <Input
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="+241 XX XX XX XX"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="subject">{tx("Sujet *", "Subject *")}</Label>
                          <select
                            id="subject"
                            name="subject"
                            value={formData.subject}
                            onChange={handleChange}
                            className="w-full h-10 px-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                            required
                          >
                            <option value="">{tx("Sélectionner", "Select")}</option>
                            {subjectOptions.map(opt => (
                              <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="message">Message *</Label>
                        <Textarea
                          id="message"
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          placeholder={tx("Décrivez votre demande...", "Describe your request...")}
                          rows={6}
                          required
                        />
                      </div>

                      <Button type="submit" disabled={isSubmitting} className="w-full gap-2" size="lg">
                        {isSubmitting ? (
                          <>{tx("Envoi en cours...", "Sending...")}</>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            {tx("Envoyer le message", "Send message")}
                          </>
                        )}
                      </Button>
                    </form>
                  </>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-8"
                  >
                    <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold mb-4">{tx("Message envoyé !", "Message sent!")}</h2>
                    <p className="text-muted-foreground mb-8">
                      {tx("Merci de nous avoir contactés. Notre équipe vous répondra dans les plus brefs délais.", "Thank you for contacting us. Our team will get back to you as soon as possible.")}
                    </p>
                    <Button onClick={() => setIsSubmitted(false)} variant="outline">
                      {tx("Envoyer un autre message", "Send another message")}
                    </Button>
                  </motion.div>
                )}
              </Card>
            </div>

            {/* Sidebar - Pourquoi nous contacter ? */}
            <div className="lg:col-span-1">
              <Card className="p-6 md:p-8 bg-gradient-to-br from-primary/5 via-primary/5 to-accent/5 border-primary/10 shadow-md sticky top-24">
                <h3 className="font-display text-xl font-semibold mb-6 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  {tx("Pourquoi nous contacter ?", "Why contact us?")}
                </h3>

                <div className="space-y-5">
                  {[
                    { icon: Users, title: tx("Vous êtes étudiant ?", "Are you a student?"), desc: tx("Aide à la création de votre PorteCV", "Help creating your PorteCV") },
                    { icon: Building2, title: tx("Vous êtes recruteur ?", "Are you a recruiter?"), desc: tx("Informations sur nos offres", "Information about our plans") },
                    { icon: GraduationCap, title: tx("Vous êtes une école ?", "Are you a school?"), desc: tx("Devenir partenaire PorteCV", "Become a PorteCV partner") },
                    { icon: Briefcase, title: tx("Autre demande ?", "Another request?"), desc: tx("Nous sommes là pour vous aider", "We are here to help") },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3 group">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                        <item.icon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-border">
                  <p className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    {tx("Temps de réponse moyen", "Average response time")}
                  </p>
                  <p className="text-sm text-muted-foreground ml-6">
                    {tx("24 à 48 heures ouvrées", "24 to 48 business hours")}
                  </p>
                </div>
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