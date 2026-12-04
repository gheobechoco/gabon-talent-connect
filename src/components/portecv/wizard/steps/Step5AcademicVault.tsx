import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useTx } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";
import {
  FolderOpen,
  Check,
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
  if (ext === 'pdf') return <FileText className="w-4 h-4 shrink-0 text-muted-foreground" />;
  if (['jpg', 'jpeg', 'png', 'gif'].includes(ext || '')) return <Image className="w-4 h-4 shrink-0 text-muted-foreground" />;
  if (['xls', 'xlsx'].includes(ext || '')) return <Sheet className="w-4 h-4 shrink-0 text-muted-foreground" />;
  if (['doc', 'docx'].includes(ext || '')) return <FileText className="w-4 h-4 shrink-0 text-muted-foreground" />;
  return <File className="w-4 h-4 shrink-0 text-muted-foreground" />;
};

const Step5AcademicVault = ({ data, onChange }: Step5AcademicVaultProps) => {
  const { toast } = useToast();
  const tx = useTx();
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

  const selectClass =
    "w-full h-11 sm:h-10 px-3 rounded-md border border-input bg-background text-base md:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 pb-4 border-b">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 shrink-0 rounded-md bg-primary/10 flex items-center justify-center">
            <FolderOpen className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <h3 className="font-sans font-semibold">{tx("Documents académiques", "Academic documents")}</h3>
            <p className="text-sm text-muted-foreground">
              {tx("Diplômes, attestations et certificats à télécharger", "Degrees, certificates and letters to download")}
            </p>
          </div>
        </div>
        <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
          {data.documents.length}/{maxDocuments}
        </span>
      </div>

      {/* Liste des documents */}
      {data.documents.length === 0 ? (
        !showAddForm && (
          <Card className="p-6 text-center shadow-none border-dashed">
            <FileText className="w-5 h-5 mx-auto text-muted-foreground mb-2" />
            <p className="font-medium">{tx("Aucun document pour l'instant", "No documents yet")}</p>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              {tx("Ajoutez votre CV, vos diplômes ou vos relevés de notes", "Add your CV, degrees or transcripts")}
            </p>
            <Button type="button" onClick={() => setShowAddForm(true)} className="gap-2 max-sm:h-11">
              <Plus className="w-4 h-4" />
              {tx("Ajouter un document", "Add a document")}
            </Button>
          </Card>
        )
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {data.documents.map((doc, idx) => {
            const Icon = getDocumentIcon(doc.type);
            return (
              <li key={idx}>
                <Card className="h-full flex flex-col p-4 shadow-none">
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 shrink-0 rounded-md bg-primary/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-sans font-semibold break-words">{doc.title}</p>
                        <Badge variant="secondary" className="shrink-0 rounded-md font-normal">
                          {doc.badge}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{doc.type}</p>
                      {doc.description && (
                        <p className="text-sm mt-1 line-clamp-2">{doc.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-2 border-t">
                    <span className="text-xs text-muted-foreground tabular-nums">{doc.size}</span>
                    <div className="flex gap-1">
                      <Button type="button" variant="ghost" size="icon" onClick={() => handlePreview(doc)} aria-label={tx(`Voir ${doc.title}`, `View ${doc.title}`)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button type="button" variant="ghost" size="icon" onClick={() => handleDownload(doc)} aria-label={tx(`Télécharger ${doc.title}`, `Download ${doc.title}`)}>
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeDocument(idx)}
                        aria-label={tx(`Supprimer ${doc.title}`, `Delete ${doc.title}`)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      {/* Bouton Ajouter si formulaire masqué */}
      {!showAddForm && canAdd && data.documents.length > 0 && (
        <Button type="button" variant="outline" onClick={() => setShowAddForm(true)} className="gap-2 max-sm:h-11 max-sm:w-full">
          <Plus className="w-4 h-4" />
          {tx("Ajouter un document", "Add a document")}
        </Button>
      )}

      {/* Formulaire d'ajout */}
      {showAddForm && (
        <Card className="p-4 sm:p-5 shadow-none">
          <div className="flex justify-between items-center gap-3 mb-4">
            <h4 className="font-sans font-semibold">{tx("Nouveau document", "New document")}</h4>
            <Button type="button" variant="ghost" size="icon" onClick={() => setShowAddForm(false)} aria-label={tx("Fermer", "Close")}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="doc_title" className="text-sm font-medium">{tx("Titre", "Title")} *</Label>
              <Input
                id="doc_title"
                placeholder="Curriculum Vitae"
                value={newDoc.title}
                onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
                className="h-11 sm:h-10"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="doc_type" className="text-sm font-medium">{tx("Type", "Type")}</Label>
                <select
                  id="doc_type"
                  value={newDoc.type}
                  onChange={(e) => setNewDoc({ ...newDoc, type: e.target.value })}
                  className={selectClass}
                >
                  {documentTypes.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="doc_badge" className="text-sm font-medium">{tx("Étiquette", "Label")}</Label>
                <select
                  id="doc_badge"
                  value={newDoc.badge}
                  onChange={(e) => setNewDoc({ ...newDoc, badge: e.target.value })}
                  className={selectClass}
                >
                  {badgeOptions.map(b => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="doc_description" className="text-sm font-medium">{tx("Description", "Description")}</Label>
              <Textarea
                id="doc_description"
                placeholder={tx("Ex. : Licence en gestion, Université Omar Bongo, 2024", "E.g. Bachelor in management, Omar Bongo University, 2024")}
                value={newDoc.description}
                onChange={(e) => setNewDoc({ ...newDoc, description: e.target.value })}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium" id="doc_color_label">{tx("Couleur sur le PorteCV", "Color on the PorteCV")}</p>
              <div className="flex flex-wrap gap-1" role="group" aria-labelledby="doc_color_label">
                {colorOptions.map(color => {
                  const selected = newDoc.color === color.value;
                  return (
                    <button
                      key={color.value}
                      type="button"
                      aria-pressed={selected}
                      aria-label={color.label}
                      title={color.label}
                      className="w-11 h-11 rounded-md flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      onClick={() => setNewDoc({ ...newDoc, color: color.value })}
                    >
                      <span
                        className={cn(
                          "w-7 h-7 rounded-full flex items-center justify-center ring-offset-2 ring-offset-background",
                          color.preview,
                          selected ? "ring-2 ring-foreground" : "ring-1 ring-black/10"
                        )}
                      >
                        {selected && <Check className="w-4 h-4 text-white" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">{tx("Fichier", "File")} *</p>
              <div className="border border-dashed rounded-lg p-4 text-center">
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
                  <div className="flex items-center justify-between gap-2 p-2 bg-muted/50 rounded-md">
                    <div className="flex items-center gap-2 min-w-0">
                      {getFileIcon(newDoc.file.name)}
                      <span className="text-sm truncate">{newDoc.file.name}</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={tx("Retirer le fichier", "Remove file")}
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
                    type="button"
                    variant="outline"
                    onClick={triggerFileInput}
                    disabled={uploading}
                    className="w-full gap-2 max-sm:h-11"
                  >
                    <Upload className="w-4 h-4" />
                    {tx("Choisir un fichier", "Choose a file")}
                  </Button>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  {tx("PDF, Word, Excel, PowerPoint ou image, 10 Mo maximum", "PDF, Word, Excel, PowerPoint or image, 10 MB max")}
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowAddForm(false)} className="max-sm:h-11">
                {tx("Annuler", "Cancel")}
              </Button>
              <Button type="button" onClick={addDocument} className="gap-2 max-sm:h-11">
                <Plus className="w-4 h-4" />
                {tx("Ajouter", "Add")}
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
              <DialogTitle className="flex items-center gap-2 font-sans font-semibold">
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
                  <File className="w-5 h-5 mx-auto mb-3 text-muted-foreground" />
                  <p className="mb-4">{tx("Ce type de fichier ne peut pas être prévisualisé", "This file type can't be previewed")}</p>
                  <Button asChild>
                    <a href={previewFile.url} download={previewFile.name} className="gap-2">
                      <Download className="w-4 h-4" />
                      {tx("Télécharger", "Download")}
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
