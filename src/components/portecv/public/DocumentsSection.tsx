import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Download, ExternalLink, FileText, Mail, Award } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Document {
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
}

interface DocumentsSectionProps {
  data: {
    documents: Document[];
  };
}

const defaultDocuments: Document[] = [
  {
    id: "1",
    title: "Curriculum vitae",
    type: "CV",
    description: "CV complet avec parcours académique et projets",
    size: "245 Ko",
    badge: "Mis à jour",
    badgeColor: "bg-primary text-white",
    icon: <FileText className="w-6 h-6 text-primary" />,
    iconBg: "bg-primary/10",
  },
  {
    id: "2",
    title: "Lettre de Motivation",
    type: "Lettre",
    description: "Lettre personnalisable selon l'entreprise",
    size: "128 Ko",
    badge: "Modèle",
    badgeColor: "bg-slate-600 text-white",
    icon: <Mail className="w-6 h-6 text-slate-600" />,
    iconBg: "bg-slate-100",
  },
  {
    id: "3",
    title: "Certifications",
    type: "Diplômes",
    description: "Ensemble des certifications obtenues",
    size: "892 Ko",
    badge: "Validé",
    badgeColor: "bg-slate-700 text-white",
    icon: <Award className="w-6 h-6 text-slate-700" />,
    iconBg: "bg-slate-100",
  },
];

const DocumentsSection = ({ data }: DocumentsSectionProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const documents = data?.documents?.length ? data.documents : defaultDocuments;

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, documents.length - 2));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + Math.max(1, documents.length - 2)) % Math.max(1, documents.length - 2));
  };

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Mes documents académiques
          </h2>
          <p className="text-lg text-primary">
            Diplômes, attestations et certifications disponibles en téléchargement
          </p>
        </motion.div>

        {/* Carousel */}
        <div className="relative">
          {/* Navigation buttons */}
          <Button
            variant="outline"
            size="icon"
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg hover:bg-muted rounded-full w-10 h-10"
            onClick={prevSlide}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg hover:bg-muted rounded-full w-10 h-10"
            onClick={nextSlide}
          >
            <ChevronRight className="w-5 h-5" />
          </Button>

          {/* Cards */}
          <div className="overflow-hidden px-12">
            <motion.div
              className="flex gap-6"
              animate={{ x: `-${currentIndex * (100 / 3)}%` }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {documents.map((doc, index) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex-shrink-0 w-full md:w-[calc(33.333%-16px)]"
                >
                  <Card className="p-6 h-full bg-white hover:shadow-lg transition-all duration-300 rounded-xl border">
                    <div className="flex flex-col h-full">
                      {/* Header with icon and badge */}
                      <div className="flex justify-between items-start mb-5">
                        <div
                          className={`w-14 h-14 ${doc.iconBg} rounded-xl flex items-center justify-center`}
                        >
                          {doc.icon}
                        </div>
                        <Badge className={`${doc.badgeColor} border-0 text-xs px-3 py-1 rounded-full`}>
                          {doc.badge}
                        </Badge>
                      </div>

                      {/* Content */}
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-foreground mb-1">
                          {doc.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {doc.type}
                        </p>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {doc.description}
                        </p>
                        <Badge variant="outline" className="mb-4 text-xs">
                          {doc.size}
                        </Badge>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button className="flex-1 bg-primary hover:bg-primary/90 rounded-lg">
                          <Download className="w-4 h-4 mr-2" />
                          Télécharger
                        </Button>
                        <Button variant="outline" size="icon" className="rounded-lg">
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DocumentsSection;
