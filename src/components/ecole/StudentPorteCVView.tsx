import { motion } from "framer-motion";
import { X, User, BookOpen, Briefcase, Award, Lock, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface StudentData {
  id: string;
  nom: string;
  prenom: string;
  matricule: string;
  niveau: string;
  filiere: string;
  promotion: string;
  completion: number;
  status: "incomplet" | "complet" | "certifie";
}

interface StudentPorteCVViewProps {
  student: StudentData;
  onClose: () => void;
  onCertify: () => void;
}

const StudentPorteCVView = ({ student, onClose, onCertify }: StudentPorteCVViewProps) => {
  // Mock data for the restricted PorteCV view
  const porteCVData = {
    competences: ["Marketing Digital", "Community Management", "SEO/SEA", "Canva", "Excel Avancé"],
    projets: [
      { titre: "Campagne digitale pour startup locale", type: "Projet académique encadré" },
      { titre: "Audit SEO site e-commerce", type: "Stage" },
      { titre: "Stratégie réseaux sociaux PME", type: "Projet personnel" },
    ],
    formation: {
      diplome: `Licence ${student.niveau} - ${student.filiere}`,
      etablissement: "SUP DE COM – Port-Gentil",
      annee: student.promotion,
    },
    certifications: student.status === "certifie" ? [
      { nom: "Diplôme validé par l'établissement", date: "2024-05-15" },
      { nom: "Projet académique validé", date: "2024-04-20" },
    ] : [],
  };

  const maskedFields = [
    "Email personnel",
    "Numéro de téléphone",
    "Messages recruteurs",
    "Candidatures envoyées",
    "Salaire souhaité",
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-card rounded-xl shadow-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-primary text-primary-foreground p-6 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold font-display">
                {student.nom} {student.prenom}
              </h2>
              <p className="text-primary-foreground/80 mt-1">
                Vue institutionnelle restreinte
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-primary-foreground hover:bg-primary-foreground/20"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="w-5 h-5 text-primary" />
                Informations académiques
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Matricule</p>
                <p className="font-mono font-semibold">{student.matricule}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Niveau</p>
                <Badge variant="secondary">{student.niveau}</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Filière</p>
                <p className="font-medium">{student.filiere}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Promotion</p>
                <p className="font-medium">{student.promotion}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Complétion PorteCV</p>
                <div className="flex items-center gap-2">
                  <div className="w-16 bg-muted rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${student.completion}%` }}
                    />
                  </div>
                  <span className="font-semibold">{student.completion}%</span>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Statut</p>
                <Badge variant={student.status === "certifie" ? "default" : "outline"}>
                  {student.status === "certifie" ? "Certifié ✓" : student.status === "complet" ? "Complet" : "Incomplet"}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Competences */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <BookOpen className="w-5 h-5 text-primary" />
                Compétences principales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {porteCVData.competences.map((comp) => (
                  <Badge key={comp} variant="secondary" className="px-3 py-1">
                    {comp}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Projets */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Briefcase className="w-5 h-5 text-primary" />
                Projets académiques
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {porteCVData.projets.map((projet, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                  <div>
                    <p className="font-medium">{projet.titre}</p>
                    <p className="text-sm text-muted-foreground">{projet.type}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Certifications */}
          {porteCVData.certifications.length > 0 && (
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Award className="w-5 h-5 text-primary" />
                  Certifications académiques
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {porteCVData.certifications.map((cert, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-card rounded-lg border">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-primary" />
                      <span className="font-medium">{cert.nom}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{cert.date}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Masked Fields Notice */}
          <Card className="border-dashed">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg text-muted-foreground">
                <Lock className="w-5 h-5" />
                Données confidentielles (non accessibles)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {maskedFields.map((field) => (
                  <Badge key={field} variant="outline" className="opacity-50">
                    {field}
                  </Badge>
                ))}
              </div>
              <p className="text-sm text-muted-foreground mt-3">
                Ces informations sont protégées et ne sont accessibles qu'à l'étudiant et aux recruteurs autorisés.
              </p>
            </CardContent>
          </Card>

          <Separator />

          {/* Actions */}
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={onClose}>
              Fermer
            </Button>
            {student.status !== "certifie" && student.completion >= 80 && (
              <Button onClick={onCertify} className="gap-2">
                <Award className="w-4 h-4" />
                Certifier ce PorteCV
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default StudentPorteCVView;
