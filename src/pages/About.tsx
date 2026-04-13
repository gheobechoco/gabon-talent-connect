import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import GlassIcons from "@/components/ui/GlassIcons";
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
  HelpCircle,
  Briefcase,
  FileCheck,
  TrendingUp
} from "lucide-react";

// Import des photos d'équipe
import geoffImage from "@/assets/Mr MOUELET pro.jpg";
import sergentImage from "@/assets/SERGENT Lazare Pro.jpeg";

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

// GlassIcons data
const glassIconItems = [
  { icon: <GraduationCap />, color: "blue" as const, label: "Étudiants" },
  { icon: <Building2 />, color: "purple" as const, label: "Entreprises" },
  { icon: <FileCheck />, color: "green" as const, label: "Certifications" },
  { icon: <Briefcase />, color: "orange" as const, label: "Emplois" },
  { icon: <TrendingUp />, color: "teal" as const, label: "Croissance" },
  { icon: <Award />, color: "gold" as const, label: "Excellence" },
];

const About = () => {
  const values = [
    {
      icon: Shield,
      title: "Confiance",
      description: "Tous les profils sont certifiés par les établissements d'enseignement pour garantir l'authenticité des informations.",
      gradient: "from-blue-500 to-indigo-600",
      bgGradient: "from-blue-500/10 to-indigo-600/10"
    },
    {
      icon: Target,
      title: "Pertinence",
      description: "Un matching intelligent entre les compétences des talents et les besoins des recruteurs.",
      gradient: "from-emerald-500 to-teal-600",
      bgGradient: "from-emerald-500/10 to-teal-600/10"
    },
    {
      icon: Heart,
      title: "Engagement",
      description: "Notre mission : contribuer à réduire le chômage des jeunes diplômés au Gabon.",
      gradient: "from-rose-500 to-pink-600",
      bgGradient: "from-rose-500/10 to-pink-600/10"
    },
    {
      icon: Globe,
      title: "Rayonnement",
      description: "Valoriser les talents gabonais à l'échelle nationale et internationale.",
      gradient: "from-amber-500 to-orange-600",
      bgGradient: "from-amber-500/10 to-orange-600/10"
    }
  ];

  const stats = [
    { value: "2 500+", label: "PorteCV créés", gradient: "from-blue-500 to-cyan-500", icon: Users },
    { value: "45", label: "Écoles partenaires", gradient: "from-amber-500 to-orange-500", icon: School },
    { value: "150+", label: "Entreprises", gradient: "from-emerald-500 to-green-500", icon: Building2 },
    { value: "89%", label: "Taux de placement", gradient: "from-purple-500 to-pink-500", icon: TrendingUp }
  ];

  // Équipe réduite à deux membres avec photos
  const team = [
    {
      name: "Geoff MOUELET",
      role: "Développeur web",
      bio: "Passionné par l'innovation et l'employabilité des jeunes au Gabon.",
      image: geoffImage,
      gradient: "from-blue-600 to-indigo-600"
    },
    {
      name: "Sergent Lazare",
      role: "CTO",
      bio: "Architecte de solutions innovantes pour la plateforme.",
      image: sergentImage,
      gradient: "from-emerald-500 to-teal-600"
    }
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Hero Section - Glassmorphism Design */}
      <section className="relative py-24 lg:py-32 overflow-hidden">
        {/* Premium gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950" />
        
        {/* Animated gradient orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div 
            className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-gradient-to-br from-blue-500/30 to-cyan-500/20 rounded-full blur-3xl"
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3]
            }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div 
            className="absolute -bottom-40 -left-40 w-[600px] h-[600px] bg-gradient-to-br from-indigo-500/20 to-purple-600/20 rounded-full blur-3xl"
            animate={{ 
              scale: [1.2, 1, 1.2],
              opacity: [0.2, 0.4, 0.2]
            }}
            transition={{ duration: 10, repeat: Infinity }}
          />
          <motion.div 
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-amber-500/10 to-orange-500/10 rounded-full blur-3xl"
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          />
        </div>

        {/* Glass Icons floating decoration */}
        <div className="absolute inset-0 opacity-40 pointer-events-none">
          <GlassIcons items={glassIconItems} colorful />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <Link to="/" className="inline-flex items-center gap-2 text-white/70 hover:text-white mb-8 transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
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
              className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full px-6 py-2.5 mb-8 shadow-lg shadow-white/5"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-semibold text-white">Qui sommes-nous ?</span>
            </motion.div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-display font-bold mb-6 leading-tight text-white">
              Connecter les talents gabonais aux{" "}
              <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 bg-clip-text text-transparent">
                opportunités
              </span>
            </h1>
            
            <p className="text-lg md:text-xl lg:text-2xl text-white/80 mb-10 max-w-3xl mx-auto leading-relaxed">
              PorteCV est né d'un constat simple : trop de jeunes diplômés peinent à trouver leur premier emploi, 
              tandis que les entreprises cherchent des profils certifiés et qualifiés.
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to="/student/portecv/select">
                <Button size="xl" className="gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-xl shadow-amber-500/25 border-0">
                  <GraduationCap className="w-5 h-5" />
                  Créer mon PorteCV
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" size="xl" className="gap-2 border-2 border-white/30 text-white hover:bg-white/10 backdrop-blur-sm">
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
              <motion.span 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-4"
              >
                <Sparkles className="w-4 h-4" />
                Notre histoire
              </motion.span>
              <h2 className="text-3xl lg:text-4xl font-display font-bold mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                Du CV papier au PorteCV certifié
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  En 2025, nous avons constaté que de nombreux étudiants gabonais sortaient des écoles avec 
                  des compétences solides mais manquaient de visibilité auprès des recruteurs.
                </p>
                <p>
                  Les CV traditionnels ne permettaient pas de valoriser correctement les compétences de chaque étudiant. 
                  Pire encore, les recruteurs perdaient un temps précieux à vérifier l'authenticité des diplômes.
                </p>
                <p>
                  C'est ainsi qu'est né PorteCV : une plateforme qui permet aux écoles de certifier 
                  officiellement les compétences de leurs étudiants, et aux recruteurs d'accéder à 
                  des profils 100% vérifiés.
                </p>
              </div>

              <motion.div 
                className="mt-8 p-6 bg-gradient-to-br from-blue-500/5 via-indigo-500/5 to-purple-500/5 rounded-2xl border border-blue-500/10 backdrop-blur-sm"
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/25">
                    <Award className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold mb-1 text-foreground">Notre impact en chiffres</p>
                    <p className="text-sm text-muted-foreground">
                      Depuis notre lancement, nous avons certifié plus de 2 500 profils et accompagné 
                      150 entreprises dans leurs recrutements.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                >
                  <Card className="relative p-6 text-center overflow-hidden border-0 shadow-xl bg-gradient-to-br from-card to-muted/50">
                    {/* Gradient accent */}
                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${stat.gradient}`} />
                    
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} mb-4 shadow-lg`}>
                      <stat.icon className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-3xl lg:text-4xl font-bold text-foreground mb-1">{stat.value}</p>
                    <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-slate-50 via-blue-50/50 to-indigo-50/30 dark:from-slate-900/50 dark:via-blue-950/30 dark:to-indigo-950/20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-4"
            >
              <Heart className="w-4 h-4" />
              Nos valeurs
            </motion.span>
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
                whileHover={{ y: -8 }}
              >
                <Card className={`relative p-6 text-center h-full border-0 shadow-lg hover:shadow-xl transition-all bg-gradient-to-br ${value.bgGradient} backdrop-blur-sm overflow-hidden`}>
                  {/* Glass effect top highlight */}
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
                  
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${value.gradient} flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                    <value.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-bold text-lg mb-2 text-foreground">{value.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{value.description}</p>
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
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-4"
            >
              <Users className="w-4 h-4" />
              L'équipe
            </motion.span>
            <h2 className="text-3xl lg:text-4xl font-display font-bold mb-4">
              Des passionnés à votre service
            </h2>
            <p className="text-muted-foreground">
              Une équipe pluridisciplinaire engagée pour l'emploi des jeunes
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {team.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -8 }}
              >
                <Card className="relative p-8 text-center border-0 shadow-lg hover:shadow-xl transition-all overflow-hidden bg-card">
                  {/* Glassmorphism overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent dark:from-white/5 pointer-events-none" />
                  
                  <div className={`relative w-24 h-24 rounded-2xl bg-gradient-to-br ${member.gradient} mx-auto mb-5 flex items-center justify-center text-white text-2xl font-bold shadow-xl ring-4 ring-white/50 dark:ring-white/10 overflow-hidden`}>
                    <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
                  </div>
                  <h3 className="font-bold text-xl text-foreground">{member.name}</h3>
                  <p className={`text-sm font-semibold mb-3 bg-gradient-to-r ${member.gradient} bg-clip-text text-transparent`}>{member.role}</p>
                  <p className="text-sm text-muted-foreground">{member.bio}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* For Schools Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-emerald-50/50 via-teal-50/30 to-cyan-50/50 dark:from-emerald-950/20 dark:via-teal-950/10 dark:to-cyan-950/20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <motion.span 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-4"
              >
                <School className="w-4 h-4" />
                Pour les écoles
              </motion.span>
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
                  <motion.li 
                    key={index} 
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0 shadow-lg shadow-emerald-500/25">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-foreground font-medium">{item}</span>
                  </motion.li>
                ))}
              </ul>
              <Link to="/ecoles-partenaires">
                <Button size="lg" className="gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 border-0 shadow-lg shadow-emerald-500/25">
                  <School className="w-5 h-5" />
                  Voir les écoles partenaires
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            <motion.div 
              className="relative"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <Card className="p-8 border-0 shadow-2xl bg-gradient-to-br from-card via-card to-emerald-500/5 overflow-hidden">
                {/* Glass effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-transparent dark:from-white/5 pointer-events-none" />
                
                <div className="relative text-center space-y-4">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 mx-auto flex items-center justify-center shadow-xl shadow-emerald-500/30">
                    <GraduationCap className="w-10 h-10 text-white" />
                  </div>
                  <p className="text-xl font-bold text-foreground">Vous représentez une école ?</p>
                  <p className="text-sm text-muted-foreground">
                    Contactez-nous pour rejoindre notre réseau et offrir à vos étudiants 
                    une visibilité unique auprès des recruteurs.
                  </p>
                  <Link to="/devenir-partenaire">
                    <Button variant="outline" size="lg" className="border-2 border-emerald-500/30 hover:bg-emerald-500/10">
                      Devenir partenaire
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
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
            <span className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
              <HelpCircle className="w-4 h-4" />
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
                  className="group relative bg-card rounded-2xl p-6 border border-border/50 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all overflow-hidden"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ x: 5 }}
                >
                  {/* Left accent bar */}
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-primary via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  
                  <h3 className="text-lg font-semibold text-foreground mb-2 flex items-start gap-3">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-primary/10 text-primary text-sm font-bold shrink-0">
                      {index + 1}
                    </span>
                    {faq.question}
                  </h3>
                  <p className="text-muted-foreground pl-10">{faq.answer}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 lg:py-28 overflow-hidden">
        {/* Premium gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950" />
        
        {/* Animated orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div 
            className="absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-br from-amber-500/30 to-orange-500/20 rounded-full blur-3xl"
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ duration: 6, repeat: Infinity }}
          />
          <motion.div 
            className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-br from-blue-500/20 to-cyan-500/10 rounded-full blur-3xl"
            animate={{ scale: [1.2, 1, 1.2] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
        </div>

        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.h2 
            className="text-3xl lg:text-5xl font-display font-bold mb-6 text-white"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Prêt à rejoindre l'aventure ?
          </motion.h2>
          <p className="text-white/80 text-lg mb-10 max-w-2xl mx-auto">
            Que vous soyez étudiant, école ou entreprise, il y a une place pour vous sur PorteCV.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/student/portecv/select">
              <Button size="xl" className="gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-xl shadow-amber-500/25 border-0">
                <GraduationCap className="w-5 h-5" />
                Créer mon PorteCV
              </Button>
            </Link>
            <Link to="/espace-recruteur">
              <Button variant="outline" size="xl" className="gap-2 border-2 border-white/30 text-white hover:bg-white/10 backdrop-blur-sm">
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