import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Share2, Printer, MoreVertical, Star, Flag, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

import HeroSection from "@/components/portecv/public/HeroSection";
import VideoLanguagesSection from "@/components/portecv/public/VideoLanguagesSection";
import SkillsSection from "@/components/portecv/public/SkillsSection";
import ExperiencesSection from "@/components/portecv/public/ExperiencesSection";
import DocumentsSection from "@/components/portecv/public/DocumentsSection";
import ContactCTASection from "@/components/portecv/public/ContactCTASection";
import PorteCVFooter from "@/components/portecv/public/PorteCVFooter";

interface PorteCVData {
  hero: {
    name: string;
    tagline: string;
    title: string;
    status: string;
    description: string;
    photoUrl?: string;
    stats: {
      skills: number;
      projects: number;
      experience: string;
    };
  };
  video: {
    videoUrl?: string;
    videoTitle?: string;
    videoSubtitle?: string;
    transcript?: string;
    languages: Array<{
      code: string;
      name: string;
      flag: string;
      level: string;
      audioUrl?: string;
    }>;
  };
  skills: {
    profile: {
      type: string;
      field: string;
      availability: string;
      level: number;
      experience: string;
    };
    domains: Array<{
      id: string;
      name: string;
      percentage: number;
      count: number;
      color: string;
      icon: React.ReactNode;
    }>;
  };
  experiences: {
    experiences: Array<{
      id: string;
      company: string;
      role: string;
      period: string;
      location: string;
      category: string;
      categoryColor: string;
      testimonialCount: number;
      highlight: string;
      achievements: Array<{ icon: string; text: string }>;
      imageUrl?: string;
    }>;
  };
  documents: {
    documents: Array<{
      id: string;
      title: string;
      type: string;
      description: string;
      size: string;
      badge: string;
      badgeColor: string;
      icon: React.ReactNode;
      iconBg: string;
      downloadUrl?: string;
    }>;
  };
  contact: {
    title?: string;
    subtitle?: string;
    notificationEmail?: string;
    calendlyUrl?: string;
    whatsappNumber?: string;
    whatsappMessage?: string;
  };
  footer: {
    name: string;
    initials?: string;
    description?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedinUrl?: string;
    whatsappUrl?: string;
    developerCredit?: string;
  };
  schoolCertification?: {
    schoolName: string;
    verified: boolean;
  };
}

// Default data for demonstration
const defaultData: PorteCVData = {
  hero: {
    name: "SERGENT LAZARE PRINCE",
    tagline: "De l'idée au projet, du potentiel à l'opportunité",
    title: "Graphique de conception",
    status: "Emploi étudiant",
    description:
      "Étudiant passionné et déterminé, je transforme mes compétences académiques en solutions concrètes avec une vision claire : contribuer à des projets innovants et développer mon expertise professionnelle.",
    stats: {
      skills: 15,
      projects: 12,
      experience: "12+ mois",
    },
  },
  video: {
    videoTitle: "Ma présentation en vidéo",
    videoSubtitle: "Découvrez mon parcours et mes ambitions",
    transcript:
      "Bonjour, je m'appelle Jean Louis Nguema. Passionné par le digital et l'innovation...",
    languages: [
      { code: "fr", name: "Français", flag: "🇫🇷", level: "C2 - Natif" },
      { code: "en", name: "Anglais", flag: "🇬🇧", level: "B2 - Intermédiaire Supérieur" },
      { code: "es", name: "Espagnol", flag: "🇪🇸", level: "B1 - Intermédiaire" },
    ],
  },
  skills: {
    profile: {
      type: "Étudiant",
      field: "Commerce",
      availability: "Stage / Contrat junior",
      level: 60,
      experience: "+12 mois cumulés",
    },
    domains: [],
  },
  experiences: {
    experiences: [],
  },
  documents: {
    documents: [],
  },
  contact: {
    title: "Prêt à Me Rencontrer ?",
    subtitle: "Planifiez un entretien directement depuis mon portfolio",
    notificationEmail: "moueletgeoff@gmail.com",
  },
  footer: {
    name: "Sergent Lazare Prince",
    initials: "SLP",
    description:
      "Étudiant passionné transformant mes compétences en opportunités professionnelles.",
    email: "contact@example.com",
    phone: "+241 077657635",
    location: "Port Gentil, GABON",
    developerCredit: "Geoff MOUELET",
  },
  schoolCertification: {
    schoolName: "Université Omar Bongo",
    verified: true,
  },
};

const PorteCVPublic = () => {
  const { studentId } = useParams();
  const { toast } = useToast();
  const [data, setData] = useState<PorteCVData>(defaultData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPorteCV = async () => {
      if (!studentId) {
        setLoading(false);
        return;
      }

      try {
        // Fetch PorteCV data from database
        const { data: portecvData, error } = await supabase
          .from("portecv")
          .select("*")
          .eq("id", studentId)
          .single();

        if (error) {
          console.error("Error fetching PorteCV:", error);
          // Use default data if not found
          setLoading(false);
          return;
        }

        // Transform database data to component format
        // For now, we'll use default data as the database might not have all fields
        setData(defaultData);
      } catch (error) {
        console.error("Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPorteCV();
  }, [studentId]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `PorteCV de ${data.hero.name}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Lien copié !",
        description: "Le lien a été copié dans le presse-papier.",
      });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Left */}
            <Link
              to="/dashboard"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Retour</span>
            </Link>

            {/* Center */}
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-semibold">
                PorteCV Premium
              </Badge>
            </div>

            {/* Right */}
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={handleShare}>
                <Share2 className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={handlePrint}>
                <Printer className="w-5 h-5" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>
                    <Flag className="w-4 h-4 mr-2" />
                    Signaler
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Star className="w-4 h-4 mr-2" />
                    Ajouter aux favoris
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Download className="w-4 h-4 mr-2" />
                    Exporter PDF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>
        <section id="hero">
          <HeroSection data={data.hero} />
        </section>

        <section id="video">
          <VideoLanguagesSection data={data.video} />
        </section>

        <section id="skills">
          <SkillsSection data={data.skills} />
        </section>

        <section id="experiences">
          <ExperiencesSection data={data.experiences} />
        </section>

        <section id="documents">
          <DocumentsSection data={data.documents} />
        </section>

        <section id="contact">
          <ContactCTASection data={data.contact} />
        </section>
      </main>

      {/* Footer */}
      <PorteCVFooter data={data.footer} />

      {/* Certification badge */}
      {data.schoolCertification?.verified && (
        <div className="fixed bottom-4 left-4 z-50">
          <Badge className="bg-green-600 text-white shadow-lg px-4 py-2">
            🏫 Certifié par {data.schoolCertification.schoolName}
          </Badge>
        </div>
      )}
    </div>
  );
};

export default PorteCVPublic;
