import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { X, Plus, FileText, Upload, File, FileSpreadsheet, FileImage, FileArchive, Download } from "lucide-react";
import { useRef, useState } from "react";

interface Document {
  title: string;
  type: string;
  description: string;
  size: string;
  badge: string;
  color: string;
  fileUrl: string;
  fileName?: string; // nom original du fichier uploadé
  uploadedAt?: string; // date d'upload
}

interface DocumentsCarouselStepProps {
  data: {
    documents: Document[];
  };
  onChange: (field: string, value: unknown) => void;
}

const documentTypes = [
  { value: "CV", label: "CV" },
  { value: "Lettre", label: "Lettre de motivation" },
  { value: "Diplôme", label: "Diplôme" },
  { value: "Certificat", label: "Certificat" },
  { value: "Attestation", label: "Attestation" },
  { value: "Projet", label: "Projet" },
  { value: "Recommandation", label: "Recommandation" },
  { value: "Relevé", label: "Relevé de notes" },
];

const badgeOptions = [
  { value: "Mis à jour", label: "Mis à jour" },
  { value: "Nouveau", label: "Nouveau" },
  { value: "Officiel", label: "Officiel" },
  { value: "Vérifié", label: "Vérifié" },
  { value: "Validé", label: "Validé" },
];

const colorOptions = [
  { value: "from-accent to-accent-light", label: "Accent", preview: "bg-accent" },
  { value: "from-primary to-primary/80", label: "Primaire", preview: "bg-primary" },
  { value: "from-emerald-500 to-emerald-400", label: "Vert", preview: "bg-emerald-500" },
  { value: "from-amber-500 to-amber-400", label: "Or", preview: "bg-amber-500" },
  { value: "from-purple-500 to-purple-400", label: "Violet", preview: "bg-purple-500" },
  { value: "from-rose-500 to-rose-400", label: "Rose", preview: "bg-rose-500" },
];

// Fonction pour obtenir une icône adaptée au type de document
const getDocumentIcon = (type: string, className = "w-5 h-5") => {
  switch (type.toLowerCase()) {
    case "cv":
    case "lettre":
      return <FileText className={`${className} text-white`} />;
    case "diplôme":
    case "certificat":
      return <FileSpreadsheet className={`${className} text-white`} />;
    case "relevé":
      return <FileText className={`${className} text-white`} />;
    case "recommandation":
      return <FileText className={`${className} text-white`} />;
    case "projet":
      return <FileArchive className={`${className} text-white`} />;
    default:
      return <File className={`${className} text-white`} />;
  }
};

const DocumentsCarouselStep = ({ data, onChange }: DocumentsCarouselStepProps) => {
  const { toast } = useToast();
  const [uploadingIndex, setUploadingIndex] = useState<number | null>(null);
  const fileInputRefs = useRef<{ [key: number]: HTMLInputElement | null }>({});

  const addDocument = () => {
    if (data.documents.length < 5) {
      onChange("documents", [...data.documents, {
        title: "",
        type: "CV",
        description: "",
        size: "",
        badge: "Nouveau",
        color: "from-accent to-accent-light",
        fileUrl: "",
        fileName: "",
        uploadedAt: new Date().toLocaleDateString("fr-FR"),
      }]);
    }
  };

  const updateDocument = (index: number, field: string, value: string) => {
    const updated = data.documents.map((doc, i) =>
      i === index ? { ...doc, [field]: value } : doc
    );
    onChange("documents", updated);
  };

  const removeDocument = (index: number) => {
    onChange("documents", data.documents.filter((_, i) => i !== index));
  };

  // Upload de fichier vers Supabase Storage
  const handleFileUpload = async (index: number, file: File) => {
    if (!file) return;

    // Vérification du type (PDF uniquement pour l'instant)
    if (file.type !== "application/pdf") {
      toast({
        title: "Format non supporté",
        description: "Veuillez sélectionner un fichier PDF.",
        variant: "destructive",
      });
      return;
    }

    // Taille max : 10 Mo
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      toast({
        title: "Fichier trop volumineux",
        description: "La taille maximum est de 10 Mo.",
        variant: "destructive",
      });
      return;
    }

    setUploadingIndex(index);

    try {
      const fileName = `${Date.now()}_${file.name}`;
      const { data: uploadData, error } = await supabase.storage
        .from("documents") // Assurez-vous que le bucket "documents" existe
        .upload(fileName, file);

      if (error) throw error;

      // Récupérer l'URL publique
      const { data: urlData } = supabase.storage
        .from("documents")
        .getPublicUrl(fileName);

      // Mettre à jour le document avec l'URL, la taille et le nom
      const updatedDoc = {
        ...data.documents[index],
        fileUrl: urlData.publicUrl,
        fileName: file.name,
        size: `${(file.size / 1024).toFixed(0)} Ko`,
        uploadedAt: new Date().toLocaleDateString("fr-FR"),
      };

      const updated = data.documents.map((doc, i) =>
        i === index ? updatedDoc : doc
      );
      onChange("documents", updated);

      toast({
        title: "Fichier uploadé",
        description: "Le document a été ajouté avec succès.",
      });
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'uploader le fichier.",
        variant: "destructive",
      });
    } finally {
      setUploadingIndex(null);
    }
  };

  const triggerFileInput = (index: number) => {
    fileInputRefs.current[index]?.click();
  };

  const handleDownload = (url: string, fileName: string) => {
    // Ouvre l'URL dans un nouvel onglet (le navigateur gère le téléchargement)
    window.open(url, "_blank");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Documents académiques</h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={addDocument}
          disabled={data.documents.length >= 5}
        >
          <Plus className="w-4 h-4 mr-1" /> Ajouter
        </Button>
      </div>

      <p className="text-sm text-muted-foreground">
        Ajoutez jusqu'à 5 documents (CV, diplômes, lettres de recommandation, etc.) qui seront affichés dans votre PorteCV.
      </p>

      {data.documents.length === 0 && (
        <Card className="p-8 text-center border-dashed">
          <FileText className="w-12 h-12 mx-auto mb-3 text-muted-foreground/50" />
          <p className="text-muted-foreground mb-4">Aucun document ajouté</p>
          <Button onClick={addDocument}>
            <Plus className="w-4 h-4 mr-2" /> Ajouter votre premier document
          </Button>
        </Card>
      )}

      <div className="space-y-4">
        {data.documents.map((doc, index) => (
          <Card key={index} className="p-4 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${doc.color} flex items-center justify-center`}>
                  {getDocumentIcon(doc.type, "w-5 h-5")}
                </div>
                <span className="text-sm font-medium text-muted-foreground">
                  Document {index + 1} {doc.fileName && `– ${doc.fileName}`}
                </span>
              </div>
              <Button variant="ghost" size="icon" onClick={() => removeDocument(index)}>
                <X className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Titre <span className="text-destructive">*</span></Label>
                <Input
                  placeholder="Curriculum Vitae"
                  value={doc.title}
                  onChange={(e) => updateDocument(index, "title", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={doc.type}
                  onValueChange={(value) => updateDocument(index, "type", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {documentTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Input
                placeholder="CV complet avec parcours académique et projets"
                value={doc.description}
                onChange={(e) => updateDocument(index, "description", e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Taille (automatique après upload)</Label>
                <Input
                  placeholder="245 Ko"
                  value={doc.size}
                  onChange={(e) => updateDocument(index, "size", e.target.value)}
                  disabled={!!doc.fileUrl} // désactivé si déjà uploadé
                />
              </div>

              <div className="space-y-2">
                <Label>Badge</Label>
                <Select
                  value={doc.badge}
                  onValueChange={(value) => updateDocument(index, "badge", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {badgeOptions.map((badge) => (
                      <SelectItem key={badge.value} value={badge.value}>
                        {badge.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Couleur</Label>
                <div className="flex gap-2">
                  {colorOptions.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      className={`w-8 h-8 rounded-full ${color.preview} border-2 transition-all ${
                        doc.color === color.value
                          ? "border-foreground scale-110"
                          : "border-transparent"
                      }`}
                      onClick={() => updateDocument(index, "color", color.value)}
                      title={color.label}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Fichier (PDF)</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="https://exemple.com/mon-cv.pdf"
                  value={doc.fileUrl}
                  onChange={(e) => updateDocument(index, "fileUrl", e.target.value)}
                  disabled={!!doc.fileName} // désactivé si déjà uploadé
                />
                <input
                  ref={(el) => (fileInputRefs.current[index] = el)}
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileUpload(index, file);
                  }}
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => triggerFileInput(index)}
                  disabled={uploadingIndex === index}
                  title="Téléverser un fichier PDF"
                >
                  {uploadingIndex === index ? (
                    <span className="animate-spin">⏳</span>
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                </Button>
                {doc.fileUrl && (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleDownload(doc.fileUrl, doc.fileName || "document.pdf")}
                    title="Télécharger"
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {doc.fileName
                  ? `Fichier uploadé : ${doc.fileName} (${doc.size})`
                  : "Téléversez un fichier PDF ou entrez une URL publique"}
              </p>
            </div>

            {/* Prévisualisation style "carte document" comme dans les images */}
            <div className={`p-4 rounded-lg bg-gradient-to-br ${doc.color} text-white relative overflow-hidden`}>
              {/* Badge en haut à droite */}
              <Badge className="absolute top-2 right-2 bg-white/20 text-white border-none">
                {doc.badge}
              </Badge>

              <div className="flex items-start gap-3">
                {/* Icône adaptée */}
                <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center">
                  {getDocumentIcon(doc.type, "w-6 h-6")}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold">{doc.title || "Sans titre"}</h4>
                  <p className="text-sm text-white/80">{doc.type}</p>
                </div>
              </div>

              {/* Description et taille */}
              <p className="text-sm text-white/70 mt-3 line-clamp-2">{doc.description || "Aucune description"}</p>
              <div className="flex items-center justify-between mt-3 text-xs text-white/60">
                <span>{doc.size || "Taille inconnue"}</span>
                {doc.uploadedAt && <span>📅 {doc.uploadedAt}</span>}
              </div>

              {/* Bouton de téléchargement dans la prévisualisation */}
              {doc.fileUrl && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="mt-3 w-full bg-white/20 hover:bg-white/30 text-white border-none"
                  onClick={() => handleDownload(doc.fileUrl, doc.fileName || "document.pdf")}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Télécharger
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      {data.documents.length > 0 && data.documents.length < 5 && (
        <Button variant="outline" className="w-full" onClick={addDocument}>
          <Plus className="w-4 h-4 mr-2" /> Ajouter un autre document ({data.documents.length}/5)
        </Button>
      )}
    </div>
  );
};

export default DocumentsCarouselStep;