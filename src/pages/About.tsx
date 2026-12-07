import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTx } from "@/contexts/LanguageContext";
import {
  ArrowLeft,
  Target,
  Users,
  Award,
  Shield,
  Heart,
  Globe,
  CheckCircle2,
  GraduationCap,
  Building2,
  School,
  ArrowRight,
} from "lucide-react";

// Import des photos d'équipe
import geoffImage from "@/assets/Mr MOUELET pro.jpg";
import sergentImage from "@/assets/SERGENT Lazare Pro.jpeg";

const About = () => {
  const tx = useTx();
  const values = [
    {
      icon: Shield,
      title: tx("Confiance", "Trust"),
      description: tx("Tous les profils sont certifiés par les établissements d'enseignement pour garantir l'authenticité des informations.", "All profiles are certified by educational institutions to guarantee the authenticity of the information."),
      gradient: "bg-blue-500",
      bgGradient: "bg-blue-500/10"
    },
    {
      icon: Target,
      title: tx("Pertinence", "Relevance"),
      description: tx("Des filtres par domaine, niveau et disponibilité pour trouver vite le bon profil.", "Filters by field, level and availability to find the right profile fast."),
      gradient: "bg-emerald-500",
      bgGradient: "bg-emerald-500/10"
    },
    {
      icon: Heart,
      title: tx("Engagement", "Commitment"),
      description: tx("Notre mission : contribuer à réduire le chômage des jeunes diplômés au Gabon.", "Our mission: help reduce unemployment among young graduates in Gabon."),
      gradient: "bg-rose-500",
      bgGradient: "bg-rose-500/10"
    },
    {
      icon: Globe,
      title: tx("Rayonnement", "Influence"),
      description: tx("Valoriser les talents gabonais à l'échelle nationale et internationale.", "Showcase Gabonese talent nationally and internationally."),
      gradient: "bg-amber-500",
      bgGradient: "bg-amber-500/10"
    }
  ];


  // Équipe réduite à deux membres avec photos
  const team = [
    {
      name: "Geoff MOUELET",
      role: tx("Développeur web", "Web developer"),
      bio: tx("Passionné par l'innovation et l'employabilité des jeunes au Gabon.", "Passionate about innovation and youth employability in Gabon."),
      image: geoffImage,
      gradient: "bg-blue-600"
    },
    {
      name: "Sergent Lazare",
      role: "CTO",
      bio: tx("Conçoit et développe la plateforme.", "Designs and builds the platform."),
      image: sergentImage,
      gradient: "bg-emerald-500"
    }
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Hero */}
      <section className="relative py-24 lg:py-32 overflow-hidden">
        {/* Fond */}
        <div className="absolute inset-0 bg-slate-900" />
        

        <div className="container mx-auto px-4 relative z-10">
          <Link to="/" className="inline-flex items-center gap-2 text-white/70 hover:text-white mb-8 transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            {tx("Retour à l'accueil", "Back to home")}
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
              <span className="text-sm font-semibold text-white">{tx("Qui sommes-nous ?", "Who are we?")}</span>
            </motion.div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-display font-bold mb-6 leading-tight text-white">
              {tx("Connecter les talents gabonais aux", "Connecting Gabonese talent to")}{" "}
              <span className="text-amber-400">
                {tx("opportunités", "opportunities")}
              </span>
            </h1>
            
            <p className="text-lg md:text-xl lg:text-2xl text-white/80 mb-10 max-w-3xl mx-auto leading-relaxed">
              {tx(
                "PorteCV est né d'un constat simple : trop de jeunes diplômés peinent à trouver leur premier emploi, tandis que les entreprises cherchent des profils certifiés et qualifiés.",
                "PorteCV was born from a simple observation: too many young graduates struggle to find their first job, while companies are looking for certified, qualified profiles."
              )}
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link to="/student/portecv/select">
                <Button size="lg" variant="gold" className="gap-2">
                  <GraduationCap className="w-5 h-5" />
                  {tx("Créer mon PorteCV", "Create my PorteCV")}
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" size="lg" className="gap-2 border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
                  {tx("Nous contacter", "Contact us")}
                  <ArrowRight className="w-4 h-4" />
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
          <div className="max-w-3xl">
            <div>
              <motion.span 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-4"
              >
                {tx("Notre histoire", "Our story")}
              </motion.span>
              <h2 className="text-3xl lg:text-4xl font-display font-bold mb-6 text-foreground">
                {tx("Du CV papier au PorteCV certifié", "From paper CV to certified PorteCV")}
              </h2>
              <div className="space-y-4 text-muted-foreground">
                <p>
                  {tx(
                    "En 2025, nous avons constaté que de nombreux étudiants gabonais sortaient des écoles avec des compétences solides mais manquaient de visibilité auprès des recruteurs.",
                    "In 2025, we noticed that many Gabonese students were leaving school with solid skills but lacked visibility among recruiters."
                  )}
                </p>
                <p>
                  {tx(
                    "Les CV traditionnels ne permettaient pas de valoriser correctement les compétences de chaque étudiant. Pire encore, les recruteurs perdaient un temps précieux à vérifier l'authenticité des diplômes.",
                    "Traditional CVs did not properly showcase each student's skills. Worse still, recruiters wasted precious time verifying the authenticity of diplomas."
                  )}
                </p>
                <p>
                  {tx(
                    "C'est ainsi qu'est né PorteCV : une plateforme qui permet aux écoles de certifier officiellement les compétences de leurs étudiants, et aux recruteurs de savoir ce que l'école a réellement vérifié.",
                    "That is how PorteCV was born: a platform that lets schools officially certify their students' skills, and lets recruiters see what the school has actually verified."
                  )}
                </p>
              </div>

              <motion.div 
                className="mt-8 p-6 bg-blue-500/5 rounded-2xl border border-blue-500/10 backdrop-blur-sm"
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-blue-500 flex items-center justify-center shrink-0 shadow-lg">
                    <Award className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold mb-1 text-foreground">{tx("Où en est PorteCV", "Where PorteCV stands")}</p>
                    <p className="text-sm text-muted-foreground">
                      {tx(
                        "Lancement en 2026, depuis Port-Gentil. Les premières écoles pilotes sont en cours d'intégration. Nous publierons nos chiffres quand ils seront mesurés.",
                        "Launched in 2026, from Port-Gentil. The first pilot schools are being onboarded. We will publish our figures once they are measured."
                      )}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 lg:py-24 bg-slate-50 dark:bg-slate-900/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <motion.span 
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-4"
            >
              <Heart className="w-4 h-4" />
              {tx("Nos valeurs", "Our values")}
            </motion.span>
            <h2 className="text-3xl lg:text-4xl font-display font-bold mb-4">
              {tx("Ce qui nous guide", "What guides us")}
            </h2>
            <p className="text-muted-foreground">
              {tx("Des principes forts qui animent notre équipe au quotidien", "Strong principles that drive our team every day")}
            </p>
          </div>

          <ul className="mx-auto grid max-w-4xl gap-x-10 gap-y-6 sm:grid-cols-2">
            {values.map((value) => (
              <li key={value.title} className="flex gap-4">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${value.bgGradient}`}>
                  <value.icon className="h-5 w-5 text-foreground" aria-hidden />
                </span>
                <div>
                  <h3 className="font-semibold text-foreground">{value.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{value.description}</p>
                </div>
              </li>
            ))}
          </ul>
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
              className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-4"
            >
              <Users className="w-4 h-4" />
              {tx("L'équipe", "The team")}
            </motion.span>
            <h2 className="text-3xl lg:text-4xl font-display font-bold mb-4">
              {tx("Des passionnés à votre service", "Passionate people at your service")}
            </h2>
            <p className="text-muted-foreground">
              {tx("Une équipe pluridisciplinaire engagée pour l'emploi des jeunes", "A multidisciplinary team committed to youth employment")}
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
                <Card className="relative p-8 text-center border-0 shadow-lg hover:shadow-md transition-all overflow-hidden bg-card">
                  {/* Glassmorphism overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/50 to-transparent dark:from-white/5 pointer-events-none" />
                  
                  <div className={`relative w-24 h-24 rounded-2xl ${member.gradient} mx-auto mb-5 flex items-center justify-center text-white text-2xl font-bold shadow-sm ring-4 ring-white/50 dark:ring-white/10 overflow-hidden`}>
                    <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
                  </div>
                  <h3 className="font-bold text-xl text-foreground">{member.name}</h3>
                  <p className={`text-sm font-semibold mb-3 text-primary`}>{member.role}</p>
                  <p className="text-sm text-muted-foreground">{member.bio}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* For Schools Section */}
      <section className="py-16 lg:py-24 bg-emerald-50/50 dark:bg-emerald-950/20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <motion.span 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm font-semibold px-4 py-1.5 rounded-full mb-4"
              >
                <School className="w-4 h-4" />
                {tx("Pour les écoles", "For schools")}
              </motion.span>
              <h2 className="text-3xl lg:text-4xl font-display font-bold mb-6 text-foreground">
                {tx("Devenez partenaire et certifiez vos étudiants", "Become a partner and certify your students")}
              </h2>
              <p className="text-muted-foreground mb-6">
                {tx(
                  "Rejoignez notre réseau d'écoles partenaires et offrez à vos étudiants une plateforme unique pour valoriser leur parcours et booster leur employabilité.",
                  "Join our network of partner schools and give your students a unique platform to showcase their journey and boost their employability."
                )}
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  tx("Certification officielle des PorteCV", "Official PorteCV certification"),
                  tx("Dashboard de suivi par promotion", "Tracking dashboard by class"),
                  tx("Statistiques d'insertion détaillées", "Detailed graduate placement statistics"),
                  tx("Connexion directe avec les recruteurs", "Direct connection with recruiters")
                ].map((item, index) => (
                  <motion.li 
                    key={index} 
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0 shadow-lg">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-foreground font-medium">{item}</span>
                  </motion.li>
                ))}
              </ul>
              <Link to="/ecoles-partenaires">
                <Button size="lg" className="gap-2">
                  <School className="w-5 h-5" />
                  {tx("Voir les écoles partenaires", "See partner schools")}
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
              <Card className="p-8 border-0 shadow-sm bg-card overflow-hidden">
                {/* Glass effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-transparent dark:from-white/5 pointer-events-none" />
                
                <div className="relative text-center space-y-4">
                  <div className="w-20 h-20 rounded-2xl bg-emerald-500 mx-auto flex items-center justify-center shadow-sm">
                    <GraduationCap className="w-10 h-10 text-white" />
                  </div>
                  <p className="text-xl font-bold text-foreground">{tx("Vous représentez une école ?", "Do you represent a school?")}</p>
                  <p className="text-sm text-muted-foreground">
                    {tx(
                      "Contactez-nous pour rejoindre notre réseau et offrir à vos étudiants une visibilité unique auprès des recruteurs.",
                      "Contact us to join our network and give your students unique visibility among recruiters."
                    )}
                  </p>
                  <Link to="/devenir-partenaire">
                    <Button variant="outline" size="lg" className="border-2 border-emerald-500/30 hover:bg-emerald-500/10">
                      {tx("Devenir partenaire", "Become a partner")}
                    </Button>
                  </Link>
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 lg:py-28 overflow-hidden">
        {/* Fond */}
        <div className="absolute inset-0 bg-slate-900" />
        

        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.h2 
            className="text-3xl lg:text-5xl font-display font-bold mb-6 text-white"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {tx("Prêt à rejoindre l'aventure ?", "Ready to join the adventure?")}
          </motion.h2>
          <p className="text-white/80 text-lg mb-10 max-w-2xl mx-auto">
            {tx("Que vous soyez étudiant, école ou entreprise, il y a une place pour vous sur PorteCV.", "Whether you are a student, a school or a company, there is a place for you on PorteCV.")}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/student/portecv/select">
              <Button size="lg" variant="gold" className="gap-2">
                <GraduationCap className="w-5 h-5" />
                {tx("Créer mon PorteCV", "Create my PorteCV")}
              </Button>
            </Link>
            <Link to="/espace-recruteur">
              <Button variant="outline" size="lg" className="gap-2 border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
                <Building2 className="w-4 h-4" />
                {tx("Espace recruteur", "Recruiter area")}
              </Button>
            </Link>
          </div>
          <p className="mt-8 text-sm text-white/70">
            {tx("D'autres questions ?", "More questions?")}{" "}
            <Link to="/faq" className="font-medium text-white underline underline-offset-4 hover:text-amber-300">
              {tx("Consultez la FAQ", "Read the FAQ")}
            </Link>
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;