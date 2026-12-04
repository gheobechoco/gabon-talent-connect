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
  Building2, 
  CheckCircle2, 
  Users, 
  Award, 
  GraduationCap, 
  Mail, 
  Phone, 
  MapPin,
  Globe, 
  FileText, 
  Send, 
  ChevronRight,
  Handshake
} from "lucide-react";

const DevenirPartenaire = () => {
  const tx = useTx();
  const [formData, setFormData] = useState({
    schoolName: "",
    type: "",
    address: "",
    city: "",
    country: "Gabon",
    responsibleName: "",
    responsiblePosition: "",
    email: "",
    phone: "",
    website: "",
    message: "",
    students: "",
    acceptTerms: false
  });

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simuler l'envoi
    setTimeout(() => {
      setIsSubmitting(false);
      setStep(4); // Étape de confirmation
    }, 1500);
  };

  const benefits = [
    { icon: Users, text: tx("Accédez à un vivier de talents certifiés", "Access a pool of certified talent") },
    { icon: Award, text: tx("Certifiez officiellement vos étudiants", "Officially certify your students") },
    { icon: GraduationCap, text: tx("Suivez leur taux d'insertion professionnelle", "Track their job placement rate") },
    { icon: Globe, text: tx("Gagnez en visibilité auprès des recruteurs", "Gain visibility among recruiters") }
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section - Style comme l'accueil */}
        <section className="gradient-hero text-primary-foreground py-16 border-b border-white/20">
          <div className="container mx-auto px-4">
            {/* Fil d'Ariane */}
            <nav className="flex items-center gap-2 text-sm text-primary-foreground/80 mb-8">
              <Link to="/" className="hover:text-white transition-colors">{tx("Accueil", "Home")}</Link>
              <ChevronRight className="w-4 h-4" />
              <Link to="/ecoles-partenaires" className="hover:text-white transition-colors">{tx("Écoles partenaires", "Partner schools")}</Link>
              <ChevronRight className="w-4 h-4" />
              <span className="text-white font-medium">{tx("Devenir partenaire", "Become a partner")}</span>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-3xl mx-auto text-center"
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-white/20 text-white px-4 py-2 rounded-full mb-6 backdrop-blur-sm border border-white/30">
                <Handshake className="w-4 h-4" />
                <span className="text-sm font-semibold">{tx("Partenariat institutionnel", "Institutional partnership")}</span>
              </div>

              <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
                {tx("Devenez partenaire PorteCV", "Become a PorteCV partner")}
              </h1>
              <p className="text-lg text-primary-foreground/80 max-w-2xl mx-auto">
                {tx("Rejoignez notre réseau et offrez à vos étudiants une plateforme unique pour valoriser leur parcours.", "Join our network and give your students a unique platform to showcase their journey.")}
              </p>
            </motion.div>
          </div>
        </section>

        {/* Contenu principal (inchangé) */}
        <section className="container mx-auto px-4 py-12">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Formulaire */}
            <div className="lg:col-span-2">
              <Card className="p-6">
                {/* Stepper */}
                <div className="flex items-center justify-between mb-8">
                  {[1, 2, 3].map((s) => (
                    <div key={s} className="flex items-center flex-1">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                        ${step > s ? 'bg-green-500 text-white' : 
                          step === s ? 'bg-primary text-white' : 
                          'bg-muted text-muted-foreground'}`}
                      >
                        {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
                      </div>
                      {s < 3 && (
                        <div className={`flex-1 h-1 mx-2 rounded ${
                          step > s ? 'bg-green-500' : 'bg-muted'
                        }`} />
                      )}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {step === 1 && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-4"
                    >
                      <h2 className="text-xl font-semibold mb-4">{tx("Informations de l'établissement", "Institution information")}</h2>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>{tx("Nom de l'établissement *", "Institution name *")}</Label>
                          <Input
                            name="schoolName"
                            value={formData.schoolName}
                            onChange={handleChange}
                            placeholder={tx("Ex: SUP DE COM", "E.g.: SUP DE COM")}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{tx("Type d'établissement *", "Institution type *")}</Label>
                          <select
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                            className="w-full h-10 px-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                            required
                          >
                            <option value="">{tx("Sélectionner", "Select")}</option>
                            <option value="universite">{tx("Université", "University")}</option>
                            <option value="ecole">{tx("École supérieure", "Higher education school")}</option>
                            <option value="institut">{tx("Institut", "Institute")}</option>
                            <option value="lycee">{tx("Lycée technique", "Technical high school")}</option>
                            <option value="autre">{tx("Autre", "Other")}</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>{tx("Adresse", "Address")}</Label>
                          <Input
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            placeholder={tx("Adresse", "Address")}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{tx("Ville *", "City *")}</Label>
                          <Input
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            placeholder="Libreville"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>{tx("Pays", "Country")}</Label>
                          <Input
                            name="country"
                            value={formData.country}
                            onChange={handleChange}
                            disabled
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{tx("Nombre approximatif d'étudiants", "Approximate number of students")}</Label>
                          <Input
                            name="students"
                            value={formData.students}
                            onChange={handleChange}
                            placeholder={tx("Ex: 1500", "E.g.: 1500")}
                            type="number"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end pt-4">
                        <Button type="button" onClick={() => setStep(2)} className="gap-2">
                          {tx("Suivant", "Next")} <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-4"
                    >
                      <h2 className="text-xl font-semibold mb-4">{tx("Personne de contact", "Contact person")}</h2>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>{tx("Nom du responsable *", "Contact person's name *")}</Label>
                          <Input
                            name="responsibleName"
                            value={formData.responsibleName}
                            onChange={handleChange}
                            placeholder={tx("Nom et prénom", "Full name")}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{tx("Fonction *", "Position *")}</Label>
                          <Input
                            name="responsiblePosition"
                            value={formData.responsiblePosition}
                            onChange={handleChange}
                            placeholder={tx("Ex: Directeur", "E.g.: Director")}
                            required
                          />
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>{tx("Email professionnel *", "Work email *")}</Label>
                          <Input
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="contact@ecole.ga"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>{tx("Téléphone *", "Phone *")}</Label>
                          <Input
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="+241 XX XX XX XX"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>{tx("Site web (optionnel)", "Website (optional)")}</Label>
                        <Input
                          name="website"
                          value={formData.website}
                          onChange={handleChange}
                          placeholder="https://www.ecole.ga"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>{tx("Message (optionnel)", "Message (optional)")}</Label>
                        <Textarea
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          placeholder={tx("Dites-nous en plus sur votre établissement...", "Tell us more about your institution...")}
                          rows={4}
                        />
                      </div>

                      <div className="flex justify-between pt-4">
                        <Button type="button" variant="outline" onClick={() => setStep(1)}>
                          {tx("Retour", "Back")}
                        </Button>
                        <Button type="button" onClick={() => setStep(3)} className="gap-2">
                          {tx("Suivant", "Next")} <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-4"
                    >
                      <h2 className="text-xl font-semibold mb-4">{tx("Confirmation", "Confirmation")}</h2>
                      
                      <div className="bg-muted/30 p-4 rounded-lg space-y-3">
                        <p className="text-sm font-medium">{tx("Récapitulatif de votre demande", "Summary of your request")}</p>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <span className="text-muted-foreground">{tx("Établissement:", "Institution:")}</span>
                          <span className="font-medium">{formData.schoolName}</span>
                          <span className="text-muted-foreground">{tx("Ville:", "City:")}</span>
                          <span className="font-medium">{formData.city}</span>
                          <span className="text-muted-foreground">{tx("Responsable:", "Contact person:")}</span>
                          <span className="font-medium">{formData.responsibleName}</span>
                          <span className="text-muted-foreground">{tx("Email:", "Email:")}</span>
                          <span className="font-medium">{formData.email}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg">
                        <input
                          type="checkbox"
                          id="acceptTerms"
                          name="acceptTerms"
                          checked={formData.acceptTerms}
                          onChange={handleChange}
                          className="rounded border-gray-300"
                          required
                        />
                        <Label htmlFor="acceptTerms" className="text-sm cursor-pointer">
                          {tx("J'accepte que PorteCV utilise mes informations pour me contacter concernant le partenariat", "I agree that PorteCV may use my information to contact me about the partnership")}
                        </Label>
                      </div>

                      <div className="flex justify-between pt-4">
                        <Button type="button" variant="outline" onClick={() => setStep(2)}>
                          {tx("Retour", "Back")}
                        </Button>
                        <Button type="submit" disabled={isSubmitting} className="gap-2">
                          {isSubmitting ? (
                            <>{tx("Envoi en cours...", "Sending...")}</>
                          ) : (
                            <>
                              <Send className="w-4 h-4" />
                              {tx("Envoyer la demande", "Submit request")}
                            </>
                          )}
                        </Button>
                      </div>
                    </motion.div>
                  )}

                  {step === 4 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center py-8"
                    >
                      <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-10 h-10 text-green-600" />
                      </div>
                      <h2 className="text-2xl font-bold mb-4">{tx("Demande envoyée !", "Request sent!")}</h2>
                      <p className="text-muted-foreground mb-8">
                        {tx("Merci de votre intérêt pour PorteCV. Notre équipe vous contactera dans les plus brefs délais pour discuter de votre partenariat.", "Thank you for your interest in PorteCV. Our team will contact you shortly to discuss your partnership.")}
                      </p>
                      <Link to="/ecoles-partenaires">
                        <Button>{tx("Retour aux écoles partenaires", "Back to partner schools")}</Button>
                      </Link>
                    </motion.div>
                  )}
                </form>
              </Card>
            </div>

            {/* Sidebar avec avantages */}
            <div className="lg:col-span-1">
              <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/5 sticky top-24">
                <h3 className="font-semibold text-lg mb-4">{tx("Avantages du partenariat", "Partnership benefits")}</h3>
                <div className="space-y-4">
                  {benefits.map((benefit, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <benefit.icon className="w-4 h-4 text-primary" />
                      </div>
                      <p className="text-sm text-foreground">{benefit.text}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-6 border-t border-border">
                  <p className="text-sm font-medium mb-2">{tx("Vous avez des questions ?", "Have any questions?")}</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    {tx("Notre équipe est à votre disposition pour vous accompagner.", "Our team is at your disposal to support you.")}
                  </p>
                  <Link to="/contact">
                    <Button variant="outline" className="w-full gap-2">
                      <Mail className="w-4 h-4" />
                      {tx("Nous contacter", "Contact us")}
                    </Button>
                  </Link>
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

export default DevenirPartenaire;