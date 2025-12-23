import { useState } from "react";
import { motion } from "framer-motion";
import { Award, CheckCircle, FileCheck, GraduationCap, History, Signature, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface StudentData {
  id: string;
  nom: string;
  prenom: string;
  matricule: string;
  niveau: string;
  filiere: string;
}

interface CertificationPanelProps {
  student: StudentData;
  onClose: () => void;
  onCertified: () => void;
}

const certificationHistory = [
  {
    etudiant: "MBA Sylvie",
    type: "Diplôme + Projet",
    date: "2024-05-15",
    validateur: "Dr. NZENG Michel",
  },
  {
    etudiant: "MOUSSAVOU Jean-Pierre",
    type: "Diplôme",
    date: "2024-05-10",
    validateur: "Prof. ONDO Marie",
  },
];

const CertificationPanel = ({ student, onClose, onCertified }: CertificationPanelProps) => {
  const { toast } = useToast();
  const [certifications, setCertifications] = useState({
    diplome: false,
    niveau: false,
    projet: false,
  });
  const [validatorName, setValidatorName] = useState("");
  const [validatorFunction, setValidatorFunction] = useState("");
  const [notes, setNotes] = useState("");
  const [consentConfirmed, setConsentConfirmed] = useState(false);

  const canSubmit =
    (certifications.diplome || certifications.niveau || certifications.projet) &&
    validatorName &&
    validatorFunction &&
    consentConfirmed;

  const handleSubmit = () => {
    if (!canSubmit) return;

    // Simulate certification
    toast({
      title: "Certification réussie !",
      description: `Le PorteCV de ${student.prenom} ${student.nom} a été certifié avec succès.`,
    });
    onCertified();
  };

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
        className="bg-card rounded-xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-accent text-accent-foreground p-6 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8" />
              <div>
                <h2 className="text-xl font-bold font-display">Certification académique</h2>
                <p className="text-accent-foreground/80">
                  {student.prenom} {student.nom} – {student.matricule}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-accent-foreground hover:bg-accent-foreground/20"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Student Info */}
          <Card>
            <CardContent className="pt-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Niveau</p>
                  <p className="font-semibold">{student.niveau}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Filière</p>
                  <p className="font-semibold">{student.filiere}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Matricule</p>
                  <p className="font-mono font-semibold">{student.matricule}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Date</p>
                  <p className="font-semibold">{new Date().toLocaleDateString('fr-FR')}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Certification Options */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileCheck className="w-5 h-5 text-primary" />
                Éléments à certifier
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                <Checkbox
                  id="diplome"
                  checked={certifications.diplome}
                  onCheckedChange={(checked) =>
                    setCertifications((prev) => ({ ...prev, diplome: checked as boolean }))
                  }
                />
                <div className="flex-1">
                  <Label htmlFor="diplome" className="font-medium cursor-pointer">
                    Validation du diplôme
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Confirme que l'étudiant est inscrit et suit le cursus indiqué
                  </p>
                </div>
                <GraduationCap className="w-5 h-5 text-muted-foreground" />
              </div>

              <div className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                <Checkbox
                  id="niveau"
                  checked={certifications.niveau}
                  onCheckedChange={(checked) =>
                    setCertifications((prev) => ({ ...prev, niveau: checked as boolean }))
                  }
                />
                <div className="flex-1">
                  <Label htmlFor="niveau" className="font-medium cursor-pointer">
                    Validation du niveau académique
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Confirme le niveau actuel de l'étudiant ({student.niveau})
                  </p>
                </div>
                <CheckCircle className="w-5 h-5 text-muted-foreground" />
              </div>

              <div className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                <Checkbox
                  id="projet"
                  checked={certifications.projet}
                  onCheckedChange={(checked) =>
                    setCertifications((prev) => ({ ...prev, projet: checked as boolean }))
                  }
                />
                <div className="flex-1">
                  <Label htmlFor="projet" className="font-medium cursor-pointer">
                    Validation d'un projet encadré
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Confirme la réalisation d'un projet académique supervisé
                  </p>
                </div>
                <Award className="w-5 h-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          {/* Digital Signature */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Signature className="w-5 h-5 text-primary" />
                Signature numérique
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="validatorName">Nom du validateur *</Label>
                  <Input
                    id="validatorName"
                    placeholder="Ex: Dr. NZENG Michel"
                    value={validatorName}
                    onChange={(e) => setValidatorName(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="validatorFunction">Fonction *</Label>
                  <Input
                    id="validatorFunction"
                    placeholder="Ex: Directeur des études"
                    value={validatorFunction}
                    onChange={(e) => setValidatorFunction(e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="notes">Notes (optionnel)</Label>
                <Textarea
                  id="notes"
                  placeholder="Ajouter des remarques ou précisions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1"
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

          {/* Consent */}
          <div className="flex items-start space-x-3 p-4 rounded-lg bg-muted">
            <Checkbox
              id="consent"
              checked={consentConfirmed}
              onCheckedChange={(checked) => setConsentConfirmed(checked as boolean)}
            />
            <Label htmlFor="consent" className="text-sm cursor-pointer leading-relaxed">
              Je confirme que l'étudiant a donné son consentement explicite pour cette certification
              et que les informations validées sont exactes.
            </Label>
          </div>

          {/* Recent History */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <History className="w-5 h-5 text-primary" />
                Certifications récentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {certificationHistory.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 text-sm border-b last:border-0"
                  >
                    <div>
                      <span className="font-medium">{item.etudiant}</span>
                      <Badge variant="outline" className="ml-2 text-xs">
                        {item.type}
                      </Badge>
                    </div>
                    <div className="text-muted-foreground text-xs">
                      {item.validateur} • {item.date}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button onClick={handleSubmit} disabled={!canSubmit} className="gap-2">
              <Award className="w-4 h-4" />
              Certifier le PorteCV
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default CertificationPanel;
