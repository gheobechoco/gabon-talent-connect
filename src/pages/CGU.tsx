import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  ArrowLeft, 
  FileText, 
  CheckCircle2, 
  AlertCircle,
  Shield,
  Scale,
  Users,
  Globe,
  Lock,
  Download
} from "lucide-react";

const CGU = () => {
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
                <FileText className="w-6 h-6" />
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-bold">
                Conditions Générales d'Utilisation
              </h1>
            </div>
            <p className="text-xl text-primary-foreground/90">
              Dernière mise à jour : 28 février 2026
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 max-w-4xl">
          <Card className="p-8 lg:p-12">
            <div className="prose prose-lg max-w-none">
              {/* Introduction */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <AlertCircle className="w-6 h-6 text-primary" />
                  Préambule
                </h2>
                <p className="text-muted-foreground mb-4">
                  Les présentes conditions générales d'utilisation (dites « CGU ») ont pour objet l'encadrement juridique des modalités de mise à disposition du site et des services par PorteCV et de définir les conditions d'accès et d'utilisation des services par « l'Utilisateur ».
                </p>
                <p className="text-muted-foreground">
                  Tout accès et/ou utilisation du site PorteCV suppose l'acceptation sans réserve de l'ensemble des termes des présentes CGU.
                </p>
              </div>

              {/* Article 1 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">1</span>
                  Définitions
                </h2>
                <p className="text-muted-foreground mb-4">Dans les présentes CGU, les termes commençant par une majuscule auront la signification suivante :</p>
                <ul className="space-y-3 list-disc pl-6 text-muted-foreground">
                  <li><span className="font-semibold text-foreground">Site :</span> Désigne le site internet PorteCV, accessible à l'adresse portecv.ga.</li>
                  <li><span className="font-semibold text-foreground">Utilisateur :</span> Désigne toute personne physique ou morale qui utilise le Site ou l'un des services proposés par le Site.</li>
                  <li><span className="font-semibold text-foreground">Compte :</span> Désigne l'espace personnel créé par l'Utilisateur pour accéder aux services du Site.</li>
                  <li><span className="font-semibold text-foreground">PorteCV :</span> Désigne le CV académique certifié créé par l'Utilisateur sur le Site.</li>
                  <li><span className="font-semibold text-foreground">Contenu :</span> Désigne l'ensemble des informations, données, textes, images, vidéos, etc., publiées sur le Site.</li>
                </ul>
              </div>

              {/* Article 2 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">2</span>
                  Objet
                </h2>
                <p className="text-muted-foreground mb-4">
                  Le Site PorteCV a pour objet de permettre :
                </p>
                <ul className="space-y-2 list-disc pl-6 text-muted-foreground">
                  <li>Aux étudiants et diplômés de créer un CV académique certifié par leur établissement ;</li>
                  <li>Aux écoles de certifier les compétences et diplômes de leurs étudiants ;</li>
                  <li>Aux recruteurs de consulter des profils certifiés et de publier des offres d'emploi.</li>
                </ul>
              </div>

              {/* Article 3 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">3</span>
                  Accès aux services
                </h2>
                <p className="text-muted-foreground mb-4">
                  Le Site est accessible gratuitement à tout Utilisateur disposant d'un accès à internet. Tous les frais supportés par l'Utilisateur pour accéder au service (matériel informatique, logiciels, connexion internet, etc.) sont à sa charge.
                </p>
                <p className="text-muted-foreground">
                  Certains services premium peuvent être soumis à une tarification spécifique, clairement indiquée sur le Site.
                </p>
              </div>

              {/* Article 4 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">4</span>
                  Création de compte
                </h2>
                <p className="text-muted-foreground mb-4">
                  Pour bénéficier des services du Site, l'Utilisateur doit créer un compte en fournissant des informations exactes, complètes et à jour. L'Utilisateur s'engage à :
                </p>
                <ul className="space-y-2 list-disc pl-6 text-muted-foreground">
                  <li>Maintenir la confidentialité de ses identifiants ;</li>
                  <li>Ne pas partager son compte avec des tiers ;</li>
                  <li>Informer immédiatement PorteCV de toute utilisation non autorisée de son compte.</li>
                </ul>
              </div>

              {/* Article 5 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">5</span>
                  Obligations de l'Utilisateur
                </h2>
                <p className="text-muted-foreground mb-4">
                  L'Utilisateur s'engage à :
                </p>
                <ul className="space-y-2 list-disc pl-6 text-muted-foreground">
                  <li>Fournir des informations exactes et véridiques dans son PorteCV ;</li>
                  <li>Ne pas usurper l'identité d'un tiers ;</li>
                  <li>Ne pas publier de contenu illicite, diffamatoire, ou contraire aux bonnes mœurs ;</li>
                  <li>Ne pas utiliser le Site à des fins frauduleuses ;</li>
                  <li>Respecter les droits de propriété intellectuelle.</li>
                </ul>
              </div>

              {/* Article 6 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">6</span>
                  Certification
                </h2>
                <p className="text-muted-foreground mb-4">
                  La certification d'un PorteCV par une école partenaire atteste de l'authenticité des informations académiques fournies par l'étudiant. Cette certification engage la responsabilité de l'école qui l'a délivrée.
                </p>
                <p className="text-muted-foreground">
                  Un PorteCV certifié est identifiable par un badge officiel visible sur le profil.
                </p>
              </div>

              {/* Article 7 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">7</span>
                  Propriété intellectuelle
                </h2>
                <p className="text-muted-foreground mb-4">
                  Le contenu du Site (structure, textes, images, logo, etc.) est protégé par le droit d'auteur et reste la propriété exclusive de PorteCV.
                </p>
                <p className="text-muted-foreground">
                  L'Utilisateur conserve la propriété intellectuelle des informations qu'il publie sur son PorteCV. En publiant ces informations, il accorde à PorteCV une licence non exclusive pour leur diffusion sur le Site.
                </p>
              </div>

              {/* Article 8 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">8</span>
                  Responsabilité
                </h2>
                <p className="text-muted-foreground mb-4">
                  PorteCV s'efforce d'assurer au mieux de ses possibilités l'exactitude et la mise à jour des informations diffusées sur le Site, dont elle se réserve le droit de corriger, à tout moment et sans préavis, le contenu.
                </p>
                <p className="text-muted-foreground">
                  PorteCV ne saurait être tenue responsable des dommages directs ou indirects résultant de l'utilisation du Site ou des informations qui y sont contenues.
                </p>
              </div>

              {/* Article 9 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">9</span>
                  Modification des CGU
                </h2>
                <p className="text-muted-foreground">
                  PorteCV se réserve le droit de modifier les présentes CGU à tout moment. L'Utilisateur sera informé de ces modifications par tout moyen approprié. L'utilisation continue du Site après la modification des CGU vaut acceptation des nouvelles conditions.
                </p>
              </div>

              {/* Article 10 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">10</span>
                  Droit applicable et juridiction
                </h2>
                <p className="text-muted-foreground">
                  Les présentes CGU sont régies par le droit gabonais. En cas de litige relatif à l'interprétation ou à l'exécution des présentes, les tribunaux gabonais seront seuls compétents.
                </p>
              </div>

              {/* Contact */}
              <div className="mt-12 p-6 bg-muted/30 rounded-xl border border-border">
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-primary" />
                  Une question sur nos conditions ?
                </h3>
                <p className="text-muted-foreground mb-4">
                  Notre équipe est à votre disposition pour répondre à toutes vos interrogations concernant l'utilisation de la plateforme.
                </p>
                <div className="flex gap-4">
                  <Link to="/contact">
                    <Button variant="default" className="gap-2">
                      Nous contacter
                    </Button>
                  </Link>
                  <Link to="/about">
                    <Button variant="outline" className="gap-2">
                      En savoir plus
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CGU;