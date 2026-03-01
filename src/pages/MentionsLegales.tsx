import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card } from "@/components/ui/card";
import { 
  ArrowLeft, 
  Scale, 
  Building2, 
  Mail, 
  Phone, 
  MapPin,
  Globe,
  FileText,
  Users,
  Award
} from "lucide-react";

const MentionsLegales = () => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-primary/90 text-primary-foreground py-16">
        <div className="container mx-auto px-4">
          <Link to="/" className="inline-flex items-center gap-2 text-primary-foreground/80 hover:text-primary-foreground mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Retour à l'accueil
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                <Scale className="w-6 h-6" />
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-bold">
                Mentions Légales
              </h1>
            </div>
            <p className="text-xl text-primary-foreground/90">
              Conformément à la réglementation en vigueur
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 max-w-4xl">
          <Card className="p-8 lg:p-12">
            <div className="prose prose-lg max-w-none">
              {/* Éditeur */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Building2 className="w-6 h-6 text-primary" />
                  Éditeur de la plateforme
                </h2>
                <div className="space-y-2 text-muted-foreground">
                  <p><span className="font-semibold text-foreground">Raison sociale :</span> PorteCV</p>
                  <p><span className="font-semibold text-foreground">Forme juridique :</span> Société à Responsabilité Limitée (SARL)</p>
                  <p><span className="font-semibold text-foreground">Capital social :</span> 10 000 000 FCFA</p>
                  <p><span className="font-semibold text-foreground">Registre du commerce :</span> RC PGN 2026 B 00123</p>
                  <p><span className="font-semibold text-foreground">NIF :</span> 123456789</p>
                  <p><span className="font-semibold text-foreground">Siège social :</span> Port-Gentil, Gabon</p>
                </div>
              </div>

              {/* Directeur de publication */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Users className="w-6 h-6 text-primary" />
                  Directeur de la publication
                </h2>
                <p className="text-muted-foreground">
                  Le directeur de la publication est Monsieur Geoff MOUELET, en qualité de Fondateur et CEO de PorteCV.
                </p>
              </div>

              {/* Hébergement */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Globe className="w-6 h-6 text-primary" />
                  Hébergement
                </h2>
                <div className="space-y-2 text-muted-foreground">
                  <p><span className="font-semibold text-foreground">Hébergeur :</span> Vercel Inc.</p>
                  <p><span className="font-semibold text-foreground">Adresse :</span> 340 S Lemon Ave #4133, Walnut, CA 91789, USA</p>
                  <p><span className="font-semibold text-foreground">Site web :</span> <a href="https://vercel.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">vercel.com</a></p>
                  <p className="mt-2">Le site est hébergé sur des serveurs situés en Europe et aux États-Unis, garantissant un haut niveau de sécurité et de disponibilité.</p>
                </div>
              </div>

              {/* Contact */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Mail className="w-6 h-6 text-primary" />
                  Contact
                </h2>
                <div className="space-y-3">
                  <p className="flex items-center gap-3 text-muted-foreground">
                    <Mail className="w-4 h-4" />
                    <a href="mailto:contact@portecv.ga" className="hover:text-primary transition-colors">contact@portecv.ga</a>
                  </p>
                  <p className="flex items-center gap-3 text-muted-foreground">
                    <Phone className="w-4 h-4" />
                    <a href="tel:+241077657635" className="hover:text-primary transition-colors">+241 077 65 76 35</a>
                  </p>
                  <p className="flex items-start gap-3 text-muted-foreground">
                    <MapPin className="w-4 h-4 mt-1" />
                    <span>Port-Gentil, Gabon</span>
                  </p>
                </div>
              </div>

              {/* Propriété intellectuelle */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Award className="w-6 h-6 text-primary" />
                  Propriété intellectuelle
                </h2>
                <p className="text-muted-foreground mb-4">
                  L'ensemble du contenu du site PorteCV (structure, textes, graphismes, images, logos, icônes, vidéos, etc.) est protégé par le droit d'auteur et reste la propriété exclusive de PorteCV.
                </p>
                <p className="text-muted-foreground">
                  Toute reproduction, représentation, modification, publication, adaptation de tout ou partie des éléments du site, quel que soit le moyen ou le procédé utilisé, est interdite, sauf autorisation écrite préalable de PorteCV.
                </p>
              </div>

              {/* Données personnelles */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <FileText className="w-6 h-6 text-primary" />
                  Données personnelles
                </h2>
                <p className="text-muted-foreground mb-4">
                  La plateforme PorteCV collecte et traite des données personnelles conformément à sa politique de confidentialité. Pour en savoir plus sur la gestion de vos données, consultez notre :
                </p>
                <ul className="space-y-2 list-disc pl-6 text-muted-foreground">
                  <li>
                    <Link to="/privacy" className="text-primary hover:underline">
                      Politique de confidentialité
                    </Link>
                  </li>
                  <li>
                    <Link to="/cgu" className="text-primary hover:underline">
                      Conditions générales d'utilisation
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Crédits */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <Award className="w-6 h-6 text-primary" />
                  Crédits
                </h2>
                <ul className="space-y-2 list-disc pl-6 text-muted-foreground">
                  <li><span className="font-semibold text-foreground">Conception et développement :</span> Équipe PorteCV</li>
                  <li><span className="font-semibold text-foreground">Design :</span> Équipe PorteCV</li>
                  <li><span className="font-semibold text-foreground">Icônes :</span> Lucide Icons</li>
                  <li><span className="font-semibold text-foreground">Photos :</span> Unsplash</li>
                </ul>
              </div>

              {/* Modification des mentions */}
              <div className="mt-12 p-6 bg-muted/30 rounded-xl border border-border">
                <h3 className="text-lg font-semibold mb-2">Mise à jour des mentions légales</h3>
                <p className="text-muted-foreground">
                  Les présentes mentions légales peuvent être modifiées à tout moment. La version en vigueur est celle accessible sur le site à la date de votre consultation.
                </p>
                <p className="text-muted-foreground mt-2">
                  Dernière mise à jour : 28 février 2026
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default MentionsLegales;