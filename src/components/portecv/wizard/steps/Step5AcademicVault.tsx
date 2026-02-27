import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  X, Plus, FileText, Upload, Calculator, Download, 
  Eye, ExternalLink, Award, GraduationCap, FileCheck,
  FileSignature, Star, Sparkles, Shield, ShieldCheck
} from "lucide-react";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Document {
  title: string;
  type: string;
  description: string;
  size: string;
  badge: string;
  color: string;
  fileUrl: string;
  uploadedAt?: string;
  verified?: boolean;
}

interface Step5Props {
  data: { documents: Document[] };
  onChange: (field: string, value: unknown) => void;
}

const badgeOptions = [
  { value: "Mis à jour", color: "bg-blue-500" },
  { value: "Modèle", color: "bg-gray-500" },
  { value: "Validé", color: "bg-green-500" },
  { value: "Original", color: "bg-purple-500" },
  { value: "Certifié", color: "bg-amber-500" },
  { value: "Premium", color: "bg-gradient-to-r from-amber-500 to-yellow-500" }
];

const colorOptions = [
  { value: "from-primary to-primary/80", label: "Bordeaux", class: "bg-primary" },
  { value: "from-blue-500 to-blue-600", label: "Bleu", class: "bg-blue-500" },
  { value: "from-green-500 to-green-600", label: "Vert", class: "bg-green-500" },
  { value: "from-purple-500 to-purple-600", label: "Violet", class: "bg-purple-500" },
  { value: "from-orange-500 to-orange-600", label: "Orange", class: "bg-orange-500" },
  { value: "from-amber-500 to-yellow-500", label: "Or", class: "bg-amber-500" },
];

const typeOptions = [
  "CV", "Lettre de motivation", "Diplôme", "Certificat", 
  "Attestation", "Portfolio", "Recommandation", "Autre"
];

const Step5AcademicVault = ({ data, onChange }: Step5Props) => {
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const fileInputRefs = useRef<{ [key: number]: HTMLInputElement | null }>({});

  const addDocument = () => {
    onChange("documents", [...data.documents, {
      title: "", 
      type: "CV", 
      description: "", 
      size: "", 
      badge: "Mis à jour",
      color: "from-primary to-primary/80", 
      fileUrl: "",
      uploadedAt: new Date().toLocaleDateString(),
      verified: false
    }]);
  };

  const updateDocument = (index: number, field: string, value: string) => {
    const updated = data.documents.map((doc, i) => i === index ? { ...doc, [field]: value } : doc);
    onChange("documents", updated);
  };

  const removeDocument = (index: number) => {
    onChange("documents", data.documents.filter((_, i) => i !== index));
  };

  const handleFileUpload = (index: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadingIndex(index);
      
      // Simuler l'upload
      setTimeout(() => {
        const fileSize = (file.size / 1024 / 1024).toFixed(2) + " MB";
        const fileUrl = URL.createObjectURL(file);
        
        updateDocument(index, "title", file.name.split('.')[0] || "Document");
        updateDocument(index, "size", fileSize);
        updateDocument(index, "fileUrl", fileUrl);
        updateDocument(index, "uploadedAt", new Date().toLocaleDateString('fr-FR'));
        
        setUploadingIndex(null);
      }, 1500);
    }
  };

  const triggerFileUpload = (index: number) => {
    fileInputRefs.current[index]?.click();
  };

  const getDocumentIcon = (type: string) => {
    switch(type) {
      case "CV": return <FileText className="w-6 h-6" />;
      case "Diplôme": return <GraduationCap className="w-6 h-6" />;
      case "Certificat": return <Award className="w-6 h-6" />;
      case "Attestation": return <FileCheck className="w-6 h-6" />;
      case "Recommandation": return <FileSignature className="w-6 h-6" />;
      default: return <FileText className="w-6 h-6" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold">Documents Académiques</h3>
            <p className="text-sm text-muted-foreground">CV, diplômes, certifications et attestations</p>
          </div>
        </div>
        <Button onClick={addDocument} size="sm" className="gap-2">
          <Plus className="w-4 h-4" /> Ajouter
        </Button>
      </div>

      {/* Score info - Design amélioré */}
      <Card className="p-5 bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 border-accent/30 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
            <Calculator className="w-6 h-6 text-accent" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-sm flex items-center gap-2">
              Calcul automatique du score de confiance
              <Badge variant="outline" className="text-[10px] bg-accent/10">PorteCV</Badge>
            </p>
            <div className="grid grid-cols-4 gap-2 mt-2 text-xs">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <span>Formation 20%</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span>Pratique 35%</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <span>Certification 25%</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-purple-500" />
                <span>Expérience 20%</span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Liste des documents */}
      {data.documents.length === 0 ? (
        <Card className="p-12 text-center bg-muted/30 border-dashed">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
            <Upload className="w-10 h-10 text-muted-foreground" />
          </div>
          <h4 className="font-semibold text-lg mb-2">Aucun document</h4>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto mb-6">
            Ajoutez vos CV, diplômes, certifications et autres documents pour renforcer votre crédibilité
          </p>
          <Button onClick={addDocument} className="gap-2">
            <Plus className="w-4 h-4" />
            Ajouter mon premier document
          </Button>
        </Card>
      ) : (
        <AnimatePresence>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.documents.map((doc, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-5 hover:shadow-lg transition-all group relative overflow-hidden">
                  {/* Badge de vérification */}
                  {doc.verified && (
                    <div className="absolute top-3 right-3 z-10">
                      <Badge className="bg-green-100 text-green-700 border-green-200 gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        Vérifié
                      </Badge>
                    </div>
                  )}

                  <div className="flex items-start gap-4">
                    {/* Icône du document */}
                    <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${doc.color} flex items-center justify-center text-white shadow-lg shrink-0`}>
                      {getDocumentIcon(doc.type)}
                    </div>

                    {/* Contenu */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-semibold truncate">{doc.title || "Nouveau document"}</h4>
                          <p className="text-sm text-muted-foreground">{doc.type}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeDocument(index)}
                          className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>

                      {/* Badge */}
                      <Badge className={`mt-2 ${badgeOptions.find(b => b.value === doc.badge)?.color} text-white`}>
                        {doc.badge}
                      </Badge>

                      {/* Métadonnées */}
                      <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                        {doc.size && (
                          <span className="flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            {doc.size}
                          </span>
                        )}
                        {doc.uploadedAt && (
                          <span className="flex items-center gap-1">
                            <Upload className="w-3 h-3" />
                            {doc.uploadedAt}
                          </span>
                        )}
                      </div>

                      {/* Actions */}
                      {doc.fileUrl ? (
                        <div className="flex gap-2 mt-3">
                          <a href={doc.fileUrl} download className="flex-1">
                            <Button size="sm" variant="outline" className="w-full gap-2">
                              <Download className="w-4 h-4" />
                              Télécharger
                            </Button>
                          </a>
                          <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                            <Button size="sm" variant="outline" className="w-full gap-2">
                              <Eye className="w-4 h-4" />
                              Voir
                            </Button>
                          </a>
                        </div>
                      ) : (
                        <div className="mt-3">
                          <input
                            ref={(el) => (fileInputRefs.current[index] = el)}
                            type="file"
                            accept=".pdf,.doc,.docx,.jpg,.png"
                            onChange={(e) => handleFileUpload(index, e)}
                            className="hidden"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => triggerFileUpload(index)}
                            className="w-full gap-2 border-dashed"
                            disabled={uploadingIndex === index}
                          >
                            {uploadingIndex === index ? (
                              <>
                                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                Upload en cours...
                              </>
                            ) : (
                              <>
                                <Upload className="w-4 h-4" />
                                Télécharger un fichier
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* Bouton ajouter supplémentaire */}
      {data.documents.length > 0 && (
        <Button 
          variant="outline" 
          onClick={addDocument}
          className="w-full border-dashed gap-2"
        >
          <Plus className="w-4 h-4" />
          Ajouter un autre document
        </Button>
      )}
    </div>
  );
};

export default Step5AcademicVault;