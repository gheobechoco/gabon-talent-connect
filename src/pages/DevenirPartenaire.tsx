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
  Sparkles
} from "lucide-react";

const DevenirPartenaire = () => {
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
    { icon: Users, text: "Accédez à un vivier de talents certifiés" },
    { icon: Award, text: "Certifiez officiellement vos étudiants" },
    { icon: GraduationCap, text: "Suivez leur taux d'insertion professionnelle" },
    { icon: Globe, text: "Gagnez en visibilité auprès des recruteurs" }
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
              <Link to="/" className="hover:text-white transition-colors">Accueil</Link>
              <ChevronRight className="w-4 h-4" />
              <Link to="/ecoles-partenaires" className="hover:text-white transition-colors">Écoles partenaires</Link>
              <ChevronRight className="w-4 h-4" />
              <span className="text-white font-medium">Devenir partenaire</span>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-3xl mx-auto text-center"
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-white/20 text-white px-4 py-2 rounded-full mb-6 backdrop-blur-sm border border-white/30">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-semibold">Partenariat institutionnel</span>
              </div>

              <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
                Devenez partenaire PorteCV
              </h1>
              <p className="text-lg text-primary-foreground/80 max-w-2xl mx-auto">
                Rejoignez notre réseau et offrez à vos étudiants une plateforme unique pour valoriser leur parcours.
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
                      <h2 className="text-xl font-semibold mb-4">Informations de l'établissement</h2>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Nom de l'établissement *</Label>
                          <Input
                            name="schoolName"
                            value={formData.schoolName}
                            onChange={handleChange}
                            placeholder="Ex: SUP DE COM"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Type d'établissement *</Label>
                          <select
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                            className="w-full h-10 px-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/30"
                            required
                          >
                            <option value="">Sélectionner</option>
                            <option value="universite">Université</option>
                            <option value="ecole">École supérieure</option>
                            <option value="institut">Institut</option>
                            <option value="lycee">Lycée technique</option>
                            <option value="autre">Autre</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Adresse</Label>
                          <Input
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            placeholder="Adresse"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Ville *</Label>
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
                          <Label>Pays</Label>
                          <Input
                            name="country"
                            value={formData.country}
                            onChange={handleChange}
                            disabled
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Nombre approximatif d'étudiants</Label>
                          <Input
                            name="students"
                            value={formData.students}
                            onChange={handleChange}
                            placeholder="Ex: 1500"
                            type="number"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end pt-4">
                        <Button type="button" onClick={() => setStep(2)} className="gap-2">
                          Suivant <ChevronRight className="w-4 h-4" />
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
                      <h2 className="text-xl font-semibold mb-4">Personne de contact</h2>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Nom du responsable *</Label>
                          <Input
                            name="responsibleName"
                            value={formData.responsibleName}
                            onChange={handleChange}
                            placeholder="Nom et prénom"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Fonction *</Label>
                          <Input
                            name="responsiblePosition"
                            value={formData.responsiblePosition}
                            onChange={handleChange}
                            placeholder="Ex: Directeur"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Email professionnel *</Label>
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
                          <Label>Téléphone *</Label>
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
                        <Label>Site web (optionnel)</Label>
                        <Input
                          name="website"
                          value={formData.website}
                          onChange={handleChange}
                          placeholder="https://www.ecole.ga"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Message (optionnel)</Label>
                        <Textarea
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          placeholder="Dites-nous en plus sur votre établissement..."
                          rows={4}
                        />
                      </div>

                      <div className="flex justify-between pt-4">
                        <Button type="button" variant="outline" onClick={() => setStep(1)}>
                          Retour
                        </Button>
                        <Button type="button" onClick={() => setStep(3)} className="gap-2">
                          Suivant <ChevronRight className="w-4 h-4" />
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
                      <h2 className="text-xl font-semibold mb-4">Confirmation</h2>
                      
                      <div className="bg-muted/30 p-4 rounded-lg space-y-3">
                        <p className="text-sm font-medium">Récapitulatif de votre demande</p>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <span className="text-muted-foreground">Établissement:</span>
                          <span className="font-medium">{formData.schoolName}</span>
                          <span className="text-muted-foreground">Ville:</span>
                          <span className="font-medium">{formData.city}</span>
                          <span className="text-muted-foreground">Responsable:</span>
                          <span className="font-medium">{formData.responsibleName}</span>
                          <span className="text-muted-foreground">Email:</span>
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
                          J'accepte que PorteCV utilise mes informations pour me contacter concernant le partenariat
                        </Label>
                      </div>

                      <div className="flex justify-between pt-4">
                        <Button type="button" variant="outline" onClick={() => setStep(2)}>
                          Retour
                        </Button>
                        <Button type="submit" disabled={isSubmitting} className="gap-2">
                          {isSubmitting ? (
                            <>Envoi en cours...</>
                          ) : (
                            <>
                              <Send className="w-4 h-4" />
                              Envoyer la demande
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
                      <h2 className="text-2xl font-bold mb-4">Demande envoyée !</h2>
                      <p className="text-muted-foreground mb-8">
                        Merci de votre intérêt pour PorteCV. Notre équipe vous contactera dans les plus brefs délais pour discuter de votre partenariat.
                      </p>
                      <Link to="/ecoles-partenaires">
                        <Button>Retour aux écoles partenaires</Button>
                      </Link>
                    </motion.div>
                  )}
                </form>
              </Card>
            </div>

            {/* Sidebar avec avantages */}
            <div className="lg:col-span-1">
              <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/5 sticky top-24">
                <h3 className="font-semibold text-lg mb-4">Avantages du partenariat</h3>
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
                  <p className="text-sm font-medium mb-2">Vous avez des questions ?</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Notre équipe est à votre disposition pour vous accompagner.
                  </p>
                  <Link to="/contact">
                    <Button variant="outline" className="w-full gap-2">
                      <Mail className="w-4 h-4" />
                      Nous contacter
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