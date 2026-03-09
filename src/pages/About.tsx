import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { 
  ArrowLeft, 
  Sparkles, 
  Target, 
  Users, 
  Award, 
  Shield, 
  Zap,
  Heart,
  Globe,
  CheckCircle2,
  GraduationCap,
  Building2,
  School,
  ArrowRight,
  HelpCircle
} from "lucide-react";

// Données FAQ
const faqs = [
  {
    question: "Combien coûte la création d'un PorteCV ?",
    answer: "La création d'un PorteCV est totalement gratuite pour les étudiants et diplômés. Les fonctionnalités premium (analyses avancées, mise en avant, etc.) sont disponibles via un abonnement mensuel à partir de 5000 FCFA."
  },
  {
    question: "Comment fonctionne la certification par l'école ?",
    answer: "Votre école partenaire reçoit une notification pour vérifier vos diplômes et compétences. Une fois certifié, votre profil affiche un badge officiel qui garantit l'authenticité de vos informations."
  },
  {
    question: "Les entreprises peuvent-elles me contacter directement ?",
    answer: "Oui ! Les recruteurs ayant un abonnement Entreprise peuvent vous envoyer des messages et des propositions d'entretien directement via la plateforme."
  },
  {
    question: "Puis-je exporter mon CV ailleurs ?",
    answer: "Absolument. Vous pouvez exporter votre PorteCV en format PDF standard, en Word, ou même le partager via un lien public sécurisé."
  },
  {
    question: "Comment mon école peut-elle rejoindre la plateforme ?",
    answer: "Contactez notre équipe via le formulaire dédié. Nous vous accompagnerons dans l'intégration de votre établissement et la formation de vos équipes."
  },
  {
    question: "Mes données sont-elles sécurisées ?",
    answer: "Nous utilisons un chiffrement de bout en bout et respectons les normes RGPD. Vos données personnelles ne sont jamais partagées sans votre consentement explicite."
  }
];

const About = () => {
  const values = [
    {
      icon: Shield,
      title: "Confiance",
      description: "Tous les profils sont certifiés par les établissements d'enseignement pour garantir l'authenticité des informations."
    },
    {
      icon: Target,
      title: "Pertinence",
      description: "Un matching intelligent entre les compétences des talents et les besoins des recruteurs."
    },
    {
      icon: Heart,
      title: "Engagement",
      description: "Notre mission : contribuer à réduire le chômage des jeunes diplômés au Gabon."
    },
    {
      icon: Globe,
      title: "Rayonnement",
      description: "Valoriser les talents gabonais à l'échelle nationale et internationale."
    }
  ];

  const stats = [
    { value: "2 500+", label: "PorteCV créés", color: "from-primary to-primary/80" },
    { value: "45", label: "Écoles partenaires", color: "from-accent to-accent/80" },
    { value: "150+", label: "Entreprises", color: "from-green-500 to-emerald-500" },
    { value: "89%", label: "Taux de placement", color: "from-purple-500 to-pink-500" }
  ];

  const team = [
    {
      name: "Geoff MOUELET",
      role: "Fondateur & CEO",
      bio: "Passionné par l'innovation et l'employabilité des jeunes au Gabon.",
      avatar: "GM"
    },
    {
      name: "Marie OBIANG",
      role: "Directrice Partenariats",
      bio: "Experte en relations écoles-entreprises avec 10 ans d'expérience.",
      avatar: "MO"
    },
    {
      name: "Jean MBA",
      role: "CTO",
      bio: "Architecte de solutions innovantes pour la plateforme.",
      avatar: "JM"
    }
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Hero Section - Design moderne et impactant */}
      <section className="relative bg-gradient-to-br from-primary via-primary/95 to-accent text-white py-24 lg:py-32 overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <Link to="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-8 transition-colors backdrop-blur-sm">
            <ArrowLeft className="w-4 h-4" />
            Retour à l'accueil
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-6 py-2 mb-8"
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-semibold">Qui sommes-nous ?</span>
            </motion.div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-display font-bold mb-6 leading-tight">
              Connecter les talents gabonais aux{" "}
              <span className="bg-gradient-to-r from-accent to-accent/70 bg-clip-text text-transparent">
                opportunités
              </span>
            </h1>
            
            <p className="text-lg md:text-xl lg:text-2xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
              PorteCV est né d'un constat simple : trop de jeunes diplômés peinent à trouver leur premier emploi, 
              tandis que les entreprises cherchent des profils certifiés et qualifiés.
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to="/student/portecv/create">
                <Button variant="hero" size="xl" className="gap-2 bg-white text-primary hover:bg-white/90 shadow-xl">
                  <GraduationCap className="w-5 h-5" />
                  Créer mon PorteCV
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="hero-outline" size="xl" className="gap-2 border-2 border-white text-white hover:bg-white/10">
                  Nous contacter
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 80C1200 80 1320 70 1380 65L1440 60V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="currentColor" className="text-background"/>
          </svg>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block bg-accent/10 text-accent-foreground text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                Notre histoire
              </span>
              <h2 className="text-3xl lg:text-4xl font-display font-bold mb-6">
                Du CV papier au PorteCV certifié
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  En 2023, nous avons constaté que de nombreux étudiants gabonais sortaient des écoles avec 
                  des compétences solides mais manquaient de visibilité auprès des recruteurs.
                </p>
                <p>
                  Les CV traditionnels ne permettaient pas de valoriser correctement le parcours académique 
                  et les certifications obtenues. Pire encore, les recruteurs perdaient un temps précieux 
                  à vérifier l'authenticité des diplômes.
                </p>
                <p>
                  C'est ainsi qu'est né PorteCV : une plateforme qui permet aux écoles de certifier 
                  officiellement les compétences de leurs étudiants, et aux recruteurs d'accéder à 
                  des profils 100% vérifiés.
                </p>
              </div>

              <div className="mt-8 p-6 bg-muted/30 rounded-xl border border-border">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Award className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold mb-1">Notre impact en chiffres</p>
                    <p className="text-sm text-muted-foreground">
                      Depuis notre lancement, nous avons certifié plus de 2 500 profils et accompagné 
                      150 entreprises dans leurs recrutements.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="p-6 text-center bg-card border-2 border-primary/20 hover:border-primary/40 transition-all hover:shadow-lg">
                    <div className={`inline-block px-3 py-1 rounded-full bg-gradient-to-r ${stat.color} mb-3`}>
                      <span className="text-xs font-semibold text-white">{stat.label}</span>
                    </div>
                    <p className="text-4xl font-bold text-foreground">{stat.value}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 lg:py-24 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block bg-primary/10 text-primary text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
              Nos valeurs
            </span>
            <h2 className="text-3xl lg:text-4xl font-display font-bold mb-4">
              Ce qui nous guide
            </h2>
            <p className="text-muted-foreground">
              Des principes forts qui animent notre équipe au quotidien
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-6 text-center h-full hover:shadow-lg transition-shadow">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <value.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{value.title}</h3>
                  <p className="text-sm text-muted-foreground">{value.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block bg-accent/10 text-accent-foreground text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
              L'équipe
            </span>
            <h2 className="text-3xl lg:text-4xl font-display font-bold mb-4">
              Des passionnés à votre service
            </h2>
            <p className="text-muted-foreground">
              Une équipe pluridisciplinaire engagée pour l'emploi des jeunes
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {team.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-6 text-center hover:shadow-lg transition-shadow">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent mx-auto mb-4 flex items-center justify-center text-white text-2xl font-bold">
                    {member.avatar}
                  </div>
                  <h3 className="font-semibold text-lg">{member.name}</h3>
                  <p className="text-sm text-primary mb-2">{member.role}</p>
                  <p className="text-sm text-muted-foreground">{member.bio}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* For Schools Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-secondary/5 via-secondary/10 to-accent/5">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block bg-secondary/10 text-secondary-foreground text-sm font-semibold px-4 py-1.5 rounded-full mb-4 border border-secondary/20">
                Pour les écoles
              </span>
              <h2 className="text-3xl lg:text-4xl font-display font-bold mb-6 text-foreground">
                Devenez partenaire et certifiez vos étudiants
              </h2>
              <p className="text-muted-foreground mb-6">
                Rejoignez notre réseau d'écoles partenaires et offrez à vos étudiants une plateforme 
                unique pour valoriser leur parcours et booster leur employabilité.
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  "Certification officielle des PorteCV",
                  "Dashboard de suivi par promotion",
                  "Statistiques d'insertion détaillées",
                  "Connexion directe avec les recruteurs"
                ].map((item, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
              <Link to="/ecoles-partenaires">
                <Button size="lg" className="gap-2">
                  <School className="w-5 h-5" />
                  Voir les écoles partenaires
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <div className="relative">
              <Card className="p-8 bg-card border-2 border-primary/20 shadow-xl hover:shadow-2xl transition-shadow">
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 rounded-full bg-primary/10 mx-auto flex items-center justify-center">
                    <GraduationCap className="w-10 h-10 text-primary" />
                  </div>
                  <p className="text-xl font-semibold text-foreground">Vous représentez une école ?</p>
                  <p className="text-sm text-muted-foreground">
                    Contactez-nous pour rejoindre notre réseau et offrir à vos étudiants 
                    une visibilité unique auprès des recruteurs.
                  </p>
                  <Link to="/devenir-partenaire">
                    <Button variant="outline" size="lg" className="border-2">
                      Devenir partenaire
                    </Button>
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center max-w-2xl mx-auto mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="inline-block bg-accent/10 text-accent-foreground text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
              <HelpCircle className="w-4 h-4 inline mr-1" />
              Questions fréquentes
            </span>
            <h2 className="text-3xl lg:text-4xl font-display font-bold mb-4">
              Vos questions, nos réponses
            </h2>
            <p className="text-muted-foreground">
              Tout ce que vous devez savoir sur PorteCV
            </p>
          </motion.div>

          <div className="max-w-3xl mx-auto">
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <motion.div
                  key={index}
                  className="bg-card rounded-xl p-6 border border-border hover:shadow-md transition-shadow"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                >
                  <h3 className="text-lg font-semibold text-foreground mb-2">{faq.question}</h3>
                  <p className="text-muted-foreground">{faq.answer}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-primary to-accent text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl lg:text-4xl font-display font-bold mb-6">
            Prêt à rejoindre l'aventure ?
          </h2>
          <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
            Que vous soyez étudiant, école ou entreprise, il y a une place pour vous sur PorteCV.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/student/portecv/create">
              <Button variant="hero" size="xl" className="gap-2 bg-white text-primary hover:bg-white/90">
                <GraduationCap className="w-5 h-5" />
                Créer mon PorteCV
              </Button>
            </Link>
            <Link to="/espace-recruteur">
              <Button variant="hero-outline" size="xl" className="gap-2 border-white text-white hover:bg-white/10">
                <Building2 className="w-5 h-5" />
                Espace Recruteur
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;