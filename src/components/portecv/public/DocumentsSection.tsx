import { motion } from "framer-motion";
import { Download, ExternalLink, FileText, Award, GraduationCap, FileCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

interface Document {
  id: string;
  title: string;
  type: string;
  description: string;
  size: string;
  badge: string;
  badgeColor?: string;
  icon?: React.ReactNode;
  iconBg?: string;
  downloadUrl?: string;
}

interface DocumentsSectionProps {
  data: {
    documents: Document[];
  };
}

const defaultDocuments: Document[] = [
  {
    id: "1",
    title: "Curriculum Vitae",
    type: "CV",
    description: "CV complet avec parcours académique et projets",
    size: "245 KB",
    badge: "Mis à jour",
  },
  {
    id: "2",
    title: "Lettre de Motivation",
    type: "Lettre",
    description: "Lettre personnalisable selon l'entreprise",
    size: "128 KB",
    badge: "Modèle",
  },
  {
    id: "3",
    title: "Certifications",
    type: "Diplômes",
    description: "Ensemble des certifications obtenues",
    size: "892 KB",
    badge: "Validé",
  },
  {
    id: "4",
    title: "Recommandations",
    type: "Références",
    description: "Lettres de recommandation professeurs",
    size: "456 KB",
    badge: "3 lettres",
  },
  {
    id: "5",
    title: "Relevé de Notes",
    type: "Académique",
    description: "Bulletins et relevés de notes officiels",
    size: "678 KB",
    badge: "Certifié",
  },
];

const iconMap: Record<string, { icon: React.ElementType; color: string }> = {
  CV: { icon: FileText, color: "from-[hsl(345,70%,45%)] to-[hsl(345,80%,55%)]" },
  Lettre: { icon: FileText, color: "from-[hsl(215,25%,20%)] to-[hsl(215,25%,30%)]" },
  Diplômes: { icon: Award, color: "from-[hsl(215,25%,20%)] to-[hsl(215,25%,30%)]" },
  Références: { icon: FileCheck, color: "from-[hsl(345,70%,45%)] to-[hsl(345,80%,55%)]" },
  Académique: { icon: GraduationCap, color: "from-[hsl(215,25%,20%)] to-[hsl(215,25%,30%)]" },
  Diplôme: { icon: Award, color: "from-[hsl(215,25%,20%)] to-[hsl(215,25%,30%)]" },
};

const DocumentsSection = ({ data }: DocumentsSectionProps) => {
  const documents = data?.documents && data.documents.length > 0 ? data.documents : defaultDocuments;

  const getDocStyle = (type: string) => {
    return iconMap[type] || { icon: FileText, color: "from-[hsl(215,25%,20%)] to-[hsl(215,25%,30%)]" };
  };

  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 space-y-4"
        >
          <h2 className="text-4xl font-bold text-foreground">Mes Documents Académiques</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Diplômes, attestations et certifications disponibles en téléchargement
          </p>
        </motion.div>

        {/* Documents Carousel */}
        <div className="max-w-6xl mx-auto px-12">
          <Carousel
            opts={{ align: "start", loop: true }}
            className="w-full"
          >
            <CarouselContent>
              {documents.map((doc, index) => {
                const style = getDocStyle(doc.type);
                const IconComponent = style.icon;
                return (
                  <CarouselItem key={doc.id || index} className="md:basis-1/2 lg:basis-1/3">
                    <div className="h-full p-1">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                        className="group relative bg-card rounded-2xl p-6 border border-border shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 h-full flex flex-col"
                      >
                        {/* Header with icon and badge */}
                        <div className="flex items-start justify-between mb-4">
                          <div className={`p-3 rounded-xl bg-gradient-to-br ${style.color}`}>
                            <IconComponent className="h-8 w-8 text-white" />
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${style.color} text-white`}>
                            {doc.badge}
                          </span>
                        </div>

                        {/* Content */}
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-foreground mb-2 group-hover:text-accent transition-colors">
                            {doc.title}
                          </h3>
                          <p className="text-sm text-muted-foreground mb-1">{doc.type}</p>
                          <p className="text-sm text-muted-foreground mb-4">{doc.description}</p>
                          <div className="inline-block px-3 py-1 bg-muted rounded-full text-xs text-muted-foreground">
                            {doc.size}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 mt-4">
                          <Button className="flex-1 bg-accent hover:bg-accent/90 text-white" size="sm">
                            <Download className="mr-2 h-4 w-4" />
                            Télécharger
                          </Button>
                          <Button variant="outline" size="sm" className="border-border hover:border-accent">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </motion.div>
                    </div>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
            <CarouselPrevious className="-left-12" />
            <CarouselNext className="-right-12" />
          </Carousel>
        </div>
      </div>
    </section>
  );
};

export default DocumentsSection;
