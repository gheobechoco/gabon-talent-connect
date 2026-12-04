import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  ArrowLeft, 
  Shield, 
  Lock, 
  Eye,
  Database,
  Mail,
  CheckCircle2,
  AlertCircle,
  FileText
} from "lucide-react";

const Privacy = () => {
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
                <Shield className="w-6 h-6" />
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-bold">
                Politique de Confidentialité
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
                <p className="text-muted-foreground mb-4">
                  PorteCV accorde une importance capitale à la protection des données personnelles de ses utilisateurs. La présente politique de confidentialité vous informe de la manière dont nous collectons, utilisons et protégeons vos informations lorsque vous utilisez notre plateforme.
                </p>
                <p className="text-muted-foreground">
                  En utilisant PorteCV, vous consentez aux pratiques décrites dans la présente politique.
                </p>
              </div>

              {/* Article 1 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">1</span>
                  Responsable du traitement
                </h2>
                <p className="text-muted-foreground">
                  Le responsable du traitement des données à caractère personnel est la société PorteCV, dont le siège social est situé à Port-Gentil, Gabon.
                </p>
              </div>

              {/* Article 2 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">2</span>
                  Données collectées
                </h2>
                <p className="text-muted-foreground mb-4">Nous collectons les catégories de données suivantes :</p>
                <ul className="space-y-3 list-disc pl-6 text-muted-foreground">
                  <li><span className="font-semibold text-foreground">Données d'identification :</span> nom, prénom, email, téléphone, adresse, date de naissance.</li>
                  <li><span className="font-semibold text-foreground">Données académiques :</span> établissements fréquentés, diplômes obtenus, années d'obtention, compétences.</li>
                  <li><span className="font-semibold text-foreground">Données professionnelles :</span> expériences professionnelles, postes occupés, entreprises.</li>
                  <li><span className="font-semibold text-foreground">Données de connexion :</span> adresse IP, logs de connexion, type de navigateur.</li>
                  <li><span className="font-semibold text-foreground">Données de candidature :</span> CV, lettres de motivation, réponses aux offres d'emploi.</li>
                </ul>
              </div>

              {/* Article 3 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">3</span>
                  Finalités du traitement
                </h2>
                <p className="text-muted-foreground mb-4">Vos données sont traitées pour les finalités suivantes :</p>
                <ul className="space-y-2 list-disc pl-6 text-muted-foreground">
                  <li>Création et gestion de votre compte utilisateur ;</li>
                  <li>Création et mise à jour de votre PorteCV ;</li>
                  <li>Certification de vos informations par votre établissement ;</li>
                  <li>Mise en relation avec les recruteurs ;</li>
                  <li>Envoi de notifications et d'alertes emploi ;</li>
                  <li>Amélioration de nos services ;</li>
                  <li>Respect de nos obligations légales.</li>
                </ul>
              </div>

              {/* Article 4 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">4</span>
                  Base légale du traitement
                </h2>
                <p className="text-muted-foreground mb-4">Le traitement de vos données repose sur :</p>
                <ul className="space-y-2 list-disc pl-6 text-muted-foreground">
                  <li>Votre consentement (pour la création de compte et la publication de votre profil) ;</li>
                  <li>L'exécution du contrat (pour la fourniture de nos services) ;</li>
                  <li>Notre intérêt légitime (pour l'amélioration de nos services) ;</li>
                  <li>Le respect d'obligations légales.</li>
                </ul>
              </div>

              {/* Article 5 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">5</span>
                  Destinataires des données
                </h2>
                <p className="text-muted-foreground mb-4">Vos données peuvent être communiquées aux catégories de destinataires suivantes :</p>
                <ul className="space-y-2 list-disc pl-6 text-muted-foreground">
                  <li><span className="font-semibold text-foreground">Établissements d'enseignement :</span> pour la certification de vos diplômes ;</li>
                  <li><span className="font-semibold text-foreground">Recruteurs :</span> pour la consultation de votre profil et les candidatures ;</li>
                  <li><span className="font-semibold text-foreground">Prestataires techniques :</span> hébergement, maintenance, envoi d'emails ;</li>
                  <li><span className="font-semibold text-foreground">Autorités judiciaires :</span> sur demande légale.</li>
                </ul>
              </div>

              {/* Article 6 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">6</span>
                  Durée de conservation
                </h2>
                <p className="text-muted-foreground mb-4">Vos données sont conservées :</p>
                <ul className="space-y-2 list-disc pl-6 text-muted-foreground">
                  <li>Pendant toute la durée de votre compte actif ;</li>
                  <li>3 ans à compter de votre dernière connexion pour les données de compte inactif ;</li>
                  <li>Les durées légales applicables pour les données comptables et fiscales.</li>
                </ul>
              </div>

              {/* Article 7 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">7</span>
                  Vos droits
                </h2>
                <p className="text-muted-foreground mb-4">Conformément à la réglementation applicable, vous disposez des droits suivants :</p>
                <ul className="space-y-2 list-disc pl-6 text-muted-foreground">
                  <li><span className="font-semibold text-foreground">Droit d'accès :</span> obtenir une copie de vos données ;</li>
                  <li><span className="font-semibold text-foreground">Droit de rectification :</span> modifier vos données inexactes ;</li>
                  <li><span className="font-semibold text-foreground">Droit à l'effacement :</span> demander la suppression de vos données ;</li>
                  <li><span className="font-semibold text-foreground">Droit à la limitation :</span> restreindre le traitement de vos données ;</li>
                  <li><span className="font-semibold text-foreground">Droit d'opposition :</span> vous opposer au traitement de vos données ;</li>
                  <li><span className="font-semibold text-foreground">Droit à la portabilité :</span> récupérer vos données dans un format structuré.</li>
                </ul>
              </div>

              {/* Article 8 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">8</span>
                  Sécurité
                </h2>
                <p className="text-muted-foreground mb-4">
                  Nous mettons en œuvre toutes les mesures techniques et organisationnelles appropriées pour garantir la sécurité et la confidentialité de vos données, notamment :
                </p>
                <ul className="space-y-2 list-disc pl-6 text-muted-foreground">
                  <li>Chiffrement des données sensibles ;</li>
                  <li>Accès sécurisé par identifiants ;</li>
                  <li>Surveillance des accès ;</li>
                  <li>Sauvegardes régulières ;</li>
                  <li>Formation de notre personnel.</li>
                </ul>
              </div>

              {/* Article 9 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">9</span>
                  Cookies
                </h2>
                <p className="text-muted-foreground mb-4">
                  Le Site utilise des cookies pour améliorer votre expérience de navigation. Ces cookies peuvent être :
                </p>
                <ul className="space-y-2 list-disc pl-6 text-muted-foreground">
                  <li><span className="font-semibold text-foreground">Cookies techniques :</span> nécessaires au fonctionnement du Site ;</li>
                  <li><span className="font-semibold text-foreground">Cookies d'analyse :</span> pour mesurer l'audience et améliorer nos services ;</li>
                  <li><span className="font-semibold text-foreground">Cookies de session :</span> pour maintenir votre connexion.</li>
                </ul>
                <p className="text-muted-foreground mt-4">
                  Vous pouvez paramétrer vos préférences en matière de cookies à tout moment via les paramètres de votre navigateur.
                </p>
              </div>

              {/* Article 10 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">10</span>
                  Transferts internationaux
                </h2>
                <p className="text-muted-foreground">
                  Vos données sont hébergées sur des serveurs situés en Europe et au Gabon. En cas de transfert vers un pays n'offrant pas un niveau de protection adéquat, nous mettons en place les garanties appropriées conformément à la réglementation.
                </p>
              </div>

              {/* Article 11 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">11</span>
                  Paiements par mobile money
                </h2>
                <p className="text-muted-foreground">
                  Les paiements se font uniquement par Airtel Money et Moov Money. Nous conservons le numéro de téléphone utilisé, le montant, la date et la référence de la transaction, pour la facturation et nos obligations comptables. Nous ne recevons jamais votre code secret : vous le saisissez uniquement sur votre téléphone, auprès de votre opérateur.
                </p>
              </div>

              {/* Article 12 */}
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-bold">12</span>
                  Cadre légal et réclamations
                </h2>
                <ul className="space-y-2 list-disc pl-6 text-muted-foreground">
                  <li>Au Gabon, le traitement de vos données relève de la loi n°001/2011 du 25 septembre 2011 relative à la protection des données à caractère personnel. Vous pouvez adresser une réclamation à la Commission Nationale pour la Protection des Données à Caractère Personnel (CNPDCP).</li>
                  <li>Si vous résidez dans l'Union européenne, vous bénéficiez en plus des droits prévus par le Règlement général sur la protection des données (RGPD) et pouvez saisir l'autorité de contrôle de votre pays.</li>
                  <li>Si vous résidez au Québec, vous bénéficiez des droits prévus par la Loi 25 et pouvez saisir la Commission d'accès à l'information.</li>
                </ul>
                <p className="text-muted-foreground mt-4">
                  Vous pouvez exercer vous-même une partie de vos droits depuis votre compte : <Link to="/settings?onglet=compte" className="text-primary hover:underline">Paramètres → Compte</Link> pour télécharger vos données ou demander la suppression de votre compte, et l'onglet Notifications pour gérer les messages reçus.
                </p>
              </div>

              {/* Contact DPO */}
              <div className="mt-12 p-6 bg-muted/30 rounded-xl border border-border">
                <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                  <Mail className="w-5 h-5 text-primary" />
                  Contacter notre Délégué à la Protection des Données
                </h3>
                <p className="text-muted-foreground mb-4">
                  Pour toute question relative à la protection de vos données ou pour exercer vos droits, vous pouvez contacter notre DPO :
                </p>
                <ul className="space-y-2 text-muted-foreground mb-4">
                  <li>Email : dpo@portecv.ga</li>
                  <li>Adresse : PorteCV, Port-Gentil, Gabon</li>
                </ul>
                <div className="flex gap-4">
                  <Link to="/contact">
                    <Button variant="default" className="gap-2">
                      Formulaire de contact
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

export default Privacy;