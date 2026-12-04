import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useParams, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, MapPin, Users, Award, Star, BookOpen, 
  GraduationCap, Globe, Mail, Phone, ExternalLink, 
  Calendar, CheckCircle2, ChevronRight, Building2,
  FileText, Briefcase, TrendingUp
} from "lucide-react";

// Données des écoles partenaires
const partnerSchools = [
  {
    id: 1,
    name: "SUP DE COM",
    logo: "S",
    city: "Port-Gentil",
    country: "Gabon",
    students: 1247,
    certified: 654,
    completion: 72,
    description: "École de commerce et de management de référence au Gabon",
    longDescription: "Fondée en 2005, SUP DE COM est devenue une référence dans l'enseignement du commerce et du management au Gabon. Avec des campus à Port-Gentil et Libreville, l'école forme chaque année des centaines d'étudiants aux métiers du commerce, du marketing et de la communication.",
    programs: ["Commerce", "Marketing", "Communication", "Ressources Humaines"],
    website: "https://supdecom.ga",
    email: "contact@supdecom.ga",
    phone: "+241 01 72 34 56",
    verified: true,
    featured: true,
    image: "https://images.unsplash.com/photo-1530785602389-07594beb8b73?w=200&h=200&fit=crop&crop=faces&q=80&auto=format",
    stats: {
      insertion: 78,
      satisfaction: 92,
      partenaires: 45
    },
    formations: [
      { niveau: "Licence 1", effectif: 312, completion: 65 },
      { niveau: "Licence 2", effectif: 287, completion: 72 },
      { niveau: "Licence 3", effectif: 245, completion: 78 },
      { niveau: "Master 1", effectif: 198, completion: 82 },
      { niveau: "Master 2", effectif: 205, completion: 85 }
    ],
    recruteurs: ["Total Gabon", "BGFI Bank", "Air France", "Orange Gabon"]
  },
  {
    id: 2,
    name: "INSG",
    logo: "I",
    city: "Libreville",
    country: "Gabon",
    students: 2156,
    certified: 1432,
    completion: 68,
    description: "Institut National des Sciences de Gestion",
    longDescription: "L'INSG est le premier institut public de formation en gestion et finance du Gabon. Avec plus de 2000 étudiants, il forme les futurs cadres de l'administration et des entreprises gabonaises.",
    programs: ["Gestion", "Finance", "Comptabilité", "Audit"],
    website: "https://insg.ga",
    email: "info@insg.ga",
    phone: "+241 01 44 55 66",
    verified: true,
    featured: true,
    image: "https://images.unsplash.com/photo-1561406636-b80293969660?w=200&h=200&fit=crop&crop=faces&q=80&auto=format",
    stats: {
      insertion: 72,
      satisfaction: 88,
      partenaires: 38
    },
    formations: [
      { niveau: "Licence 1", effectif: 412, completion: 62 },
      { niveau: "Licence 2", effectif: 387, completion: 68 },
      { niveau: "Licence 3", effectif: 345, completion: 71 },
      { niveau: "Master 1", effectif: 298, completion: 75 },
      { niveau: "Master 2", effectif: 314, completion: 78 }
    ],
    recruteurs: ["Total Gabon", "BGFI Bank", "Air France", "Orange Gabon", "CECA GADIS"]
  },
  {
    id: 3,
    name: "ESTIC",
    logo: "E",
    city: "Franceville",
    country: "Gabon",
    students: 856,
    certified: 423,
    completion: 49,
    description: "École Supérieure des Technologies de l'Information et de la Communication",
    longDescription: "L'ESTIC forme les experts numériques de demain. Spécialisée dans les métiers de l'informatique et des télécommunications, l'école répond aux besoins croissants du marché en compétences digitales.",
    programs: ["Informatique", "Réseaux", "Développement", "Cybersécurité"],
    website: "https://estic.ga",
    email: "contact@estic.ga",
    phone: "+241 07 88 99 00",
    verified: true,
    featured: false,
    image: "https://images.unsplash.com/photo-1573497491765-dccce02b29df?w=200&h=200&fit=crop&crop=faces&q=80&auto=format",
    stats: {
      insertion: 68,
      satisfaction: 85,
      partenaires: 22
    },
    formations: [
      { niveau: "Licence 1", effectif: 212, completion: 45 },
      { niveau: "Licence 2", effectif: 187, completion: 52 },
      { niveau: "Licence 3", effectif: 156, completion: 58 },
      { niveau: "Master 1", effectif: 98, completion: 62 },
      { niveau: "Master 2", effectif: 203, completion: 65 }
    ],
    recruteurs: ["Gabon Telecom", "Airtel Gabon", "Moov Africa", "Microsoft"]
  },
  {
    id: 4,
    name: "IPM",
    logo: "P",
    city: "Oyem",
    country: "Gabon",
    students: 623,
    certified: 287,
    completion: 46,
    description: "Institut Polytechnique de Management",
    longDescription: "L'IPM est spécialisé dans les métiers de la logistique, du transport et du management. L'institut prépare ses étudiants aux défis du commerce international et de la supply chain.",
    programs: ["Management", "Logistique", "Transport", "Import-Export"],
    website: "https://ipm.ga",
    email: "info@ipm.ga",
    phone: "+241 02 33 44 55",
    verified: false,
    featured: false,
    image: "https://images.unsplash.com/photo-1592520113018-180c8bc831c9?w=200&h=200&fit=crop&crop=faces&q=80&auto=format",
    stats: {
      insertion: 62,
      satisfaction: 79,
      partenaires: 15
    },
    formations: [
      { niveau: "Licence 1", effectif: 178, completion: 42 },
      { niveau: "Licence 2", effectif: 156, completion: 48 },
      { niveau: "Licence 3", effectif: 134, completion: 52 },
      { niveau: "Master 1", effectif: 89, completion: 56 },
      { niveau: "Master 2", effectif: 66, completion: 58 }
    ],
    recruteurs: ["CECA GADIS", "Maersk Gabon", "Bolloré", "Coca-Cola"]
  }
];

const EcoleDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("formations");

  const school = partnerSchools.find(s => s.id === parseInt(id || "0"));

  useEffect(() => {
    if (!school) {
      navigate("/ecoles-partenaires");
    }
  }, [school, navigate]);

  if (!school) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section avec image de fond */}
        <div className="relative h-96 overflow-hidden mb-16">
          <img 
            src={school.image} 
            alt={school.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent" />
          
          <div className="absolute bottom-0 left-0 right-0 container mx-auto px-4 py-8">
            <Link 
              to="/ecoles-partenaires" 
              className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Retour aux écoles partenaires
            </Link>
            
            <div className="flex items-end gap-6">
              {/* Logo */}
              <div className="w-24 h-24 rounded-xl bg-white shadow-lg flex items-center justify-center border-4 border-white">
                <span className="text-4xl font-bold text-primary">{school.logo}</span>
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-4xl font-display font-bold text-white">{school.name}</h1>
                  {school.verified && (
                    <Badge className="bg-green-500 text-white border-none">
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      Vérifié
                    </Badge>
                  )}
                  {school.featured && (
                    <Badge className="bg-accent text-white border-none">
                      <Star className="w-4 h-4 mr-1 fill-current" />
                      Partenaire
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-center gap-4 text-white/80">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {school.city}, {school.country}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {school.students} étudiants
                  </span>
                  <span className="flex items-center gap-1">
                    <Award className="w-4 h-4" />
                    {school.certified} certifiés
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <section className="container mx-auto px-4 mt-8 relative z-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Carte Taux d'insertion */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="p-6 text-center bg-white/95 backdrop-blur-sm shadow-xl border-0 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8 text-primary" />
                </div>
                <p className="text-4xl font-bold text-primary mb-2">{school.stats.insertion}%</p>
                <p className="text-sm font-medium text-foreground mb-1">Taux d'insertion</p>
                <p className="text-xs text-muted-foreground">à 6 mois</p>
              </Card>
            </motion.div>

            {/* Carte Satisfaction étudiants */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="p-6 text-center bg-white/95 backdrop-blur-sm shadow-xl border-0 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center mx-auto mb-4">
                  <Award className="w-8 h-8 text-accent" />
                </div>
                <p className="text-4xl font-bold text-accent mb-2">{school.stats.satisfaction}%</p>
                <p className="text-sm font-medium text-foreground mb-1">Satisfaction</p>
                <p className="text-xs text-muted-foreground">étudiants et diplômés</p>
              </Card>
            </motion.div>

            {/* Carte Entreprises partenaires */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="p-6 text-center bg-white/95 backdrop-blur-sm shadow-xl border-0 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500/20 to-green-500/10 flex items-center justify-center mx-auto mb-4">
                  <Building2 className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-4xl font-bold text-green-600 mb-2">{school.stats.partenaires}+</p>
                <p className="text-sm font-medium text-foreground mb-1">Entreprises</p>
                <p className="text-xs text-muted-foreground">partenaires actives</p>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* Contenu principal */}
        <section className="container mx-auto px-4 py-12">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Colonne de gauche - Infos */}
            <div className="lg:col-span-1 space-y-6">
              {/* Description */}
              <Card className="p-6">
                <h2 className="font-semibold text-lg mb-3">À propos</h2>
                <p className="text-muted-foreground mb-4">{school.longDescription}</p>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Globe className="w-4 h-4 text-primary" />
                    <a href={school.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      {school.website}
                    </a>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-primary" />
                    <a href={`mailto:${school.email}`} className="hover:underline">{school.email}</a>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-primary" />
                    <a href={`tel:${school.phone}`} className="hover:underline">{school.phone}</a>
                  </div>
                </div>
              </Card>

              {/* Programmes */}
              <Card className="p-6">
                <h2 className="font-semibold text-lg mb-3">Filières principales</h2>
                <div className="flex flex-wrap gap-2">
                  {school.programs.map((program, i) => (
                    <Badge key={i} variant="secondary" className="px-3 py-1">
                      {program}
                    </Badge>
                  ))}
                </div>
              </Card>

              {/* Recruteurs */}
              <Card className="p-6">
                <h2 className="font-semibold text-lg mb-3">Ils recrutent nos étudiants</h2>
                <div className="space-y-2">
                  {school.recruteurs.map((recruteur, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <Briefcase className="w-4 h-4 text-muted-foreground" />
                      <span>{recruteur}</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Colonne de droite - Détails et statistiques */}
            <div className="lg:col-span-2">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3 mb-6">
                  <TabsTrigger value="formations" className="gap-2">
                    <GraduationCap className="w-4 h-4" />
                    Formations
                  </TabsTrigger>
                  <TabsTrigger value="etudiants" className="gap-2">
                    <Users className="w-4 h-4" />
                    Étudiants certifiés
                  </TabsTrigger>
                  <TabsTrigger value="documents" className="gap-2">
                    <FileText className="w-4 h-4" />
                    Documents
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="formations">
                  <Card className="p-6">
                    <h3 className="font-semibold mb-4">Répartition par niveau</h3>
                    <div className="space-y-4">
                      {school.formations.map((f, i) => (
                        <div key={i}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium">{f.niveau}</span>
                            <span className="text-muted-foreground">{f.effectif} étudiants</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                              style={{ width: `${f.completion}%` }}
                            />
                          </div>
                          <p className="text-xs text-right mt-1 text-muted-foreground">
                            {f.completion}% de complétion
                          </p>
                        </div>
                      ))}
                    </div>
                  </Card>
                </TabsContent>

                <TabsContent value="etudiants">
                  <Card className="p-6">
                    <div className="text-center py-8">
                      <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                        <Award className="w-10 h-10 text-accent" />
                      </div>
                      <h3 className="text-2xl font-bold mb-2">{school.certified} étudiants certifiés</h3>
                      <p className="text-muted-foreground mb-6">
                        Sur un total de {school.students} étudiants
                      </p>
                      <Link to={`/cvtheque?ecole=${encodeURIComponent(school.name)}`}>
                        <Button className="gap-2">
                          Voir les profils certifiés
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </Card>
                </TabsContent>

                <TabsContent value="documents">
                  <Card className="p-6">
                    <div className="grid gap-4">
                      <div className="p-4 bg-muted/30 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-primary" />
                          <div>
                            <p className="font-medium">Brochure de l'établissement</p>
                            <p className="text-xs text-muted-foreground">PDF, 2.4 MB</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="gap-1">
                          Télécharger
                        </Button>
                      </div>
                      <div className="p-4 bg-muted/30 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-primary" />
                          <div>
                            <p className="font-medium">Rapport d'activité 2025</p>
                            <p className="text-xs text-muted-foreground">PDF, 3.1 MB</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="gap-1">
                          Télécharger
                        </Button>
                      </div>
                      <div className="p-4 bg-muted/30 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-primary" />
                          <div>
                            <p className="font-medium">Plaquette des formations</p>
                            <p className="text-xs text-muted-foreground">PDF, 1.8 MB</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="gap-1">
                          Télécharger
                        </Button>
                      </div>
                    </div>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default EcoleDetail;