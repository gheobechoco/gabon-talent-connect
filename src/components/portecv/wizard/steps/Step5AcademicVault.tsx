import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  FileText,
  Plus,
  Trash2,
  Upload,
  Download,
  Eye,
  X,
  File,
  Image,
  Sheet,
  Award,
  GraduationCap,
  FileCheck,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Interface renommée pour éviter le conflit avec le type global Document
interface AcademicDocument {
  title: string;
  type: string;
  description: string;
  size: string;
  badge: string;
  color: string;
  file?: File;
  fileUrl?: string;
  fileType?: string;
}

interface Step5AcademicVaultProps {
  data: {
    documents: AcademicDocument[];
  };
  onChange: (field: string, value: AcademicDocument[]) => void;
}

// Options pour les types de documents
const documentTypes = [
  "CV",
  "Lettre de motivation",
  "Diplôme",
  "Certificat",
  "Attestation",
  "Recommandation",
  "Projet",
  "Relevé de notes",
  "Autre",
];

// Options pour les badges
const badgeOptions = ["Mis à jour", "Nouveau", "Officiel", "Vérifié", "Validé"];

// Couleurs disponibles
const colorOptions = [
  { value: "from-accent to-accent-light", label: "Accent", preview: "bg-accent" },
  { value: "from-primary to-primary/80", label: "Primaire", preview: "bg-primary" },
  { value: "from-emerald-500 to-emerald-400", label: "Vert", preview: "bg-emerald-500" },
  { value: "from-amber-500 to-amber-400", label: "Or", preview: "bg-amber-500" },
  { value: "from-purple-500 to-purple-400", label: "Violet", preview: "bg-purple-500" },
  { value: "from-rose-500 to-rose-400", label: "Rose", preview: "bg-rose-500" },
];

// Fonction pour obtenir l'icône adaptée selon le type de document
const getDocumentIcon = (type: string) => {
  const lowerType = type.toLowerCase();
  if (lowerType.includes("diplôme") || lowerType.includes("certificat")) return Award;
  if (lowerType.includes("relevé") || lowerType.includes("note")) return GraduationCap;
  if (lowerType.includes("recommandation")) return FileCheck;
  return FileText;
};

// Icône pour l'aperçu de fichier
const getFileIcon = (fileName: string) => {
  const ext = fileName.split('.').pop()?.toLowerCase();
  if (ext === 'pdf') return <FileText className="w-4 h-4 text-red-500" />;
  if (['jpg', 'jpeg', 'png', 'gif'].includes(ext || '')) return <Image className="w-4 h-4 text-blue-500" />;
  if (['xls', 'xlsx'].includes(ext || '')) return <Sheet className="w-4 h-4 text-green-500" />;
  if (['doc', 'docx'].includes(ext || '')) return <FileText className="w-4 h-4 text-blue-600" />;
  return <File className="w-4 h-4 text-gray-500" />;
};

const Step5AcademicVault = ({ data, onChange }: Step5AcademicVaultProps) => {
  const { toast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDoc, setNewDoc] = useState<Partial<AcademicDocument>>({
    title: "",
    type: "CV",
    description: "",
    size: "",
    badge: "Nouveau",
    color: "from-accent to-accent-light",
  });
  const [uploading, setUploading] = useState(false);
  const [previewFile, setPreviewFile] = useState<{ name: string; url: string; type: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Nettoyer les URLs temporaires lors du démontage
  useEffect(() => {
    return () => {
      data.documents.forEach(doc => {
        if (doc.fileUrl) URL.revokeObjectURL(doc.fileUrl);
      });
    };
  }, [data.documents]);

  const handleFileSelect = (file: File) => {
    // Vérification taille
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      toast({
        title: "Fichier trop volumineux",
        description: "Taille maximum : 10MB",
        variant: "destructive",
      });
      return false;
    }

    // Vérification type
    const allowedExts = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png', 'xls', 'xlsx', 'ppt', 'pptx'];
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !allowedExts.includes(ext)) {
      toast({
        title: "Type de fichier non autorisé",
        description: "Formats acceptés : PDF, DOC, DOCX, JPG, PNG, XLS, XLSX, PPT, PPTX",
        variant: "destructive",
      });
      return false;
    }

    // Créer l'URL temporaire
    const fileUrl = URL.createObjectURL(file);
    setNewDoc(prev => ({
      ...prev,
      file,
      fileUrl,
      fileType: file.type,
      size: `${(file.size / 1024).toFixed(0)} KB`,
    }));
    return true;
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const addDocument = () => {
    // Validation
    if (!newDoc.title) {
      toast({ title: "Titre requis", variant: "destructive" });
      return;
    }
    if (!newDoc.file) {
      toast({ title: "Fichier requis", variant: "destructive" });
      return;
    }

    const docToAdd: AcademicDocument = {
      title: newDoc.title,
      type: newDoc.type || "CV",
      description: newDoc.description || "",
      size: newDoc.size || "",
      badge: newDoc.badge || "Nouveau",
      color: newDoc.color || "from-accent to-accent-light",
      file: newDoc.file,
      fileUrl: newDoc.fileUrl,
      fileType: newDoc.fileType,
    };
    onChange("documents", [...data.documents, docToAdd]);
    // Réinitialiser le formulaire
    setNewDoc({
      title: "",
      type: "CV",
      description: "",
      size: "",
      badge: "Nouveau",
      color: "from-accent to-accent-light",
    });
    setShowAddForm(false);
    toast({ title: "Document ajouté" });
  };

  const removeDocument = (index: number) => {
    const docToRemove = data.documents[index];
    if (docToRemove.fileUrl) URL.revokeObjectURL(docToRemove.fileUrl);
    const newDocs = data.documents.filter((_, i) => i !== index);
    onChange("documents", newDocs);
    toast({ title: "Document supprimé" });
  };

  const handlePreview = (doc: AcademicDocument) => {
    if (doc.fileUrl) {
      setPreviewFile({
        name: doc.title,
        url: doc.fileUrl,
        type: doc.fileType || doc.file?.type || "unknown",
      });
    } else {
      toast({ title: "Aucun fichier", variant: "destructive" });
    }
  };

  const handleDownload = (doc: AcademicDocument) => {
    if (doc.file) {
      const link = document.createElement('a');
      const url = URL.createObjectURL(doc.file);
      link.href = url;
      link.download = doc.file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } else if (doc.fileUrl) {
      window.open(doc.fileUrl, '_blank');
    } else {
      toast({ title: "Fichier introuvable", variant: "destructive" });
    }
  };

  const maxDocuments = 5;
  const canAdd = data.documents.length < maxDocuments;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Documents académiques</h2>
        <p className="text-muted-foreground">
          Diplômes, attestations et certifications disponibles en téléchargement
        </p>
      </div>

      {/* Liste des documents en carrousel */}
      {data.documents.length === 0 ? (
        <Card className="p-12 text-center border-dashed">
          <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">Aucun document pour l'instant</p>
          <Button onClick={() => setShowAddForm(true)} variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Ajouter un document
          </Button>
        </Card>
      ) : (
        <div className="relative px-10 md:px-12">
          <Carousel
            opts={{ align: "start", loop: false }}
            className="w-full"
          >
            <CarouselContent>
              {data.documents.map((doc, idx) => {
                const Icon = getDocumentIcon(doc.type);
                return (
                  <CarouselItem key={idx} className="md:basis-1/2 lg:basis-1/3">
                    <Card className="h-full flex flex-col overflow-hidden border-0 shadow-md hover:shadow-lg transition-all">
                      <div className="relative h-32 bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center p-4">
                        <div className="absolute top-2 right-2">
                          <Badge className={`bg-gradient-to-r ${doc.color} text-white border-0`}>
                            {doc.badge}
                          </Badge>
                        </div>
                        <Icon className="w-12 h-12 text-primary" />
                      </div>
                      <div className="p-4 flex flex-col flex-1">
                        <h3 className="font-bold text-lg mb-1">{doc.title}</h3>
                        <p className="text-sm text-muted-foreground">{doc.type}</p>
                        {doc.description && (
                          <p className="text-sm mt-2 line-clamp-2">{doc.description}</p>
                        )}
                        <div className="flex items-center justify-between mt-4 pt-2 border-t border-border">
                          <span className="text-xs text-muted-foreground">{doc.size}</span>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => handlePreview(doc)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDownload(doc)}>
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeDocument(idx)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
            <CarouselPrevious className="-left-8" />
            <CarouselNext className="-right-8" />
          </Carousel>
        </div>
      )}

      {/* Bouton Ajouter si formulaire masqué */}
      {!showAddForm && canAdd && data.documents.length > 0 && (
        <div className="flex justify-center mt-4">
          <Button variant="outline" onClick={() => setShowAddForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Ajouter un document
          </Button>
        </div>
      )}

      {/* Formulaire d'ajout */}
      {showAddForm && (
        <Card className="p-6 border-2 border-primary/20">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Nouveau document</h3>
            <Button variant="ghost" size="icon" onClick={() => setShowAddForm(false)}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-4">
            <div>
              <Label>Titre *</Label>
              <Input
                placeholder="Curriculum Vitae"
                value={newDoc.title}
                onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Type</Label>
                <select
                  value={newDoc.type}
                  onChange={(e) => setNewDoc({ ...newDoc, type: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background"
                >
                  {documentTypes.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Badge</Label>
                <select
                  value={newDoc.badge}
                  onChange={(e) => setNewDoc({ ...newDoc, badge: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background"
                >
                  {badgeOptions.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                placeholder="Description du document..."
                value={newDoc.description}
                onChange={(e) => setNewDoc({ ...newDoc, description: e.target.value })}
                rows={2}
              />
            </div>

            <div>
              <Label>Couleur</Label>
              <div className="flex gap-2 mt-2">
                {colorOptions.map(color => (
                  <button
                    key={color.value}
                    type="button"
                    className={`w-8 h-8 rounded-full ${color.preview} border-2 transition-all ${
                      newDoc.color === color.value
                        ? "border-foreground scale-110"
                        : "border-transparent"
                    }`}
                    onClick={() => setNewDoc({ ...newDoc, color: color.value })}
                    title={color.label}
                  />
                ))}
              </div>
            </div>

            <div>
              <Label>Fichier *</Label>
              <div className="border-2 border-dashed rounded-lg p-4 text-center mt-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.ppt,.pptx"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(file);
                  }}
                />
                {newDoc.file ? (
                  <div className="flex items-center justify-between p-2 bg-muted/50 rounded">
                    <div className="flex items-center gap-2">
                      {getFileIcon(newDoc.file.name)}
                      <span className="text-sm truncate max-w-[150px]">{newDoc.file.name}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (newDoc.fileUrl) URL.revokeObjectURL(newDoc.fileUrl);
                        setNewDoc({ ...newDoc, file: undefined, fileUrl: undefined, size: "" });
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    onClick={triggerFileInput}
                    disabled={uploading}
                    className="w-full"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Choisir un fichier
                  </Button>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  PDF, DOC, Images, XLS • Max 10MB
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Annuler
              </Button>
              <Button onClick={addDocument}>
                <Plus className="w-4 h-4 mr-2" />
                Ajouter
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Modal de prévisualisation */}
      {previewFile && (
        <Dialog open={!!previewFile} onOpenChange={() => setPreviewFile(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {getFileIcon(previewFile.name)}
                {previewFile.name}
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 overflow-auto max-h-[70vh]">
              {previewFile.type === 'pdf' ? (
                <iframe src={previewFile.url} className="w-full h-[70vh]" title={previewFile.name} />
              ) : ['jpg', 'jpeg', 'png', 'gif'].includes(previewFile.type) ? (
                <img src={previewFile.url} alt={previewFile.name} className="max-w-full mx-auto" />
              ) : (
                <div className="text-center py-12">
                  <File className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="mb-4">Ce type de fichier ne peut pas être prévisualisé</p>
                  <Button asChild>
                    <a href={previewFile.url} download={previewFile.name}>
                      <Download className="w-4 h-4 mr-2" />
                      Télécharger
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default Step5AcademicVault;