import { motion } from "framer-motion";
import { Download, ExternalLink, FileText, Award, GraduationCap, FileCheck } from "lucide-react";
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
    badgeColor: "bg-primary/10 text-primary border-primary/20",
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
    badgeColor: "bg-muted text-foreground border-border",
    icon: <FileText className="w-6 h-6 text-muted-foreground" />,
    iconBg: "bg-muted",
  },
  {
    id: "3",
    title: "Certifications",
    type: "Diplômes",
    description: "Ensemble des certifications obtenues",
    size: "892 Ko",
    badge: "Validé",
    badgeColor: "bg-green-100 text-green-700 border-green-200",
    icon: <Award className="w-6 h-6 text-green-600" />,
    iconBg: "bg-green-50",
  },
];

const DocumentsSection = ({ data }: DocumentsSectionProps) => {
  const documents = data?.documents && data.documents.length > 0 ? data.documents : defaultDocuments;

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">Mes documents académiques</h2>
          <p className="text-lg text-primary">Diplômes, attestations et certifications disponibles en téléchargement</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {documents.map((doc, index) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="p-6 h-full bg-card hover:shadow-lg transition-all duration-300 rounded-xl border group">
                <div className="flex flex-col h-full">
                  <div className="flex justify-between items-start mb-5">
                    <div className={`w-14 h-14 ${doc.iconBg} rounded-xl flex items-center justify-center`}>
                      {doc.icon}
                    </div>
                    <Badge className={`${doc.badgeColor} border-0 text-xs px-3 py-1 rounded-full`}>
                      {doc.badge}
                    </Badge>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-foreground mb-1">{doc.title}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{doc.type}</p>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{doc.description}</p>
                    <Badge variant="outline" className="mb-4 text-xs">{doc.size}</Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button className="flex-1 bg-primary hover:bg-primary/90 rounded-lg gap-2">
                      <Download className="w-4 h-4" />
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
        </div>
      </div>
    </section>
  );
};

export default DocumentsSection;