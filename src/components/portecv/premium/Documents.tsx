import { FileText, Download, ExternalLink, Award, GraduationCap, FileCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const defaultDocuments = [
  {
    title: "Curriculum Vitae",
    type: "CV",
    description: "CV complet avec parcours académique et projets",
    size: "245 KB",
    badge: "Mis à jour",
    color: "from-accent to-accent-light",
    icon: FileText
  },
  {
    title: "Lettre de Motivation",
    type: "Lettre",
    description: "Lettre personnalisable selon l'entreprise",
    size: "128 KB",
    badge: "Modèle",
    color: "from-primary to-primary-light",
    icon: FileText
  },
  {
    title: "Certifications",
    type: "Diplômes",
    description: "Ensemble des certifications obtenues",
    size: "892 KB",
    badge: "Validé",
    color: "from-primary to-primary-light",
    icon: Award
  },
  {
    title: "Recommandations",
    type: "Références",
    description: "Lettres de recommandation professeurs",
    size: "456 KB",
    badge: "3 lettres",
    color: "from-accent to-accent-light",
    icon: FileCheck
  },
  {
    title: "Relevé de Notes",
    type: "Académique",
    description: "Bulletins et relevés de notes officiels",
    size: "678 KB",
    badge: "Certifié",
    color: "from-primary to-primary-light",
    icon: GraduationCap
  }
];

export interface PremiumDocument { title: string; type: string; description: string; size?: string; badge: string; downloadUrl?: string }
const docColors = ["from-accent to-accent-light", "from-primary to-primary-light"];
const docIcons = [FileText, FileText, Award, FileCheck, GraduationCap];

export default function Documents({ documents: input }: { documents?: PremiumDocument[] }) {
  const documents = input && input.length
    ? input.map((d, i) => ({ ...d, size: d.size || "—", color: docColors[i % 2], icon: docIcons[i % docIcons.length] }))
    : defaultDocuments.map((d) => ({ ...d, downloadUrl: undefined as string | undefined }));
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12 space-y-4">
          <h2 className="text-4xl font-bold text-foreground">Mes Documents Académiques</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Diplômes, attestations et certifications disponibles en téléchargement
          </p>
        </div>

        {/* Documents Carousel */}
        <div className="max-w-6xl mx-auto px-12">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent>
              {documents.map((doc, index) => (
                <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                  <div className="h-full p-1">
                    <div className="group relative bg-card rounded-2xl p-6 border border-border shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 h-full flex flex-col">
                      {/* Header with icon and badge */}
                      <div className="flex items-start justify-between mb-4">
                        <div className={`p-3 rounded-xl bg-gradient-to-br ${doc.color}`}>
                          <doc.icon className="h-8 w-8 text-white" />
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${doc.color} text-white`}>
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
                        <Button className="flex-1 bg-accent hover:bg-accent-light text-white" size="sm" onClick={() => doc.downloadUrl && window.open(doc.downloadUrl, "_blank")}>
                          <Download className="mr-2 h-4 w-4" />
                          Télécharger
                        </Button>
                        <Button variant="outline" size="sm" className="border-border hover:border-accent">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="-left-12" />
            <CarouselNext className="-right-12" />
          </Carousel>
        </div>
      </div>
    </section>
  );
}
