import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Plus, FileText, Upload } from "lucide-react";

interface Document {
  title: string;
  type: string;
  description: string;
  size: string;
  badge: string;
  color: string;
  fileUrl: string;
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
];

const badgeOptions = [
  { value: "Mis à jour", label: "Mis à jour" },
  { value: "Nouveau", label: "Nouveau" },
  { value: "Officiel", label: "Officiel" },
  { value: "Vérifié", label: "Vérifié" },
];

const colorOptions = [
  { value: "from-accent to-accent-light", label: "Accent", preview: "bg-accent" },
  { value: "from-primary to-primary/80", label: "Primaire", preview: "bg-primary" },
  { value: "from-emerald-500 to-emerald-400", label: "Vert", preview: "bg-emerald-500" },
  { value: "from-amber-500 to-amber-400", label: "Or", preview: "bg-amber-500" },
  { value: "from-purple-500 to-purple-400", label: "Violet", preview: "bg-purple-500" },
];

const DocumentsCarouselStep = ({ data, onChange }: DocumentsCarouselStepProps) => {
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Documents du Carrousel</h3>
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
        Ajoutez jusqu'à 5 documents qui seront affichés dans un carrousel interactif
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
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <span className="text-sm font-medium text-muted-foreground">
                  Document {index + 1}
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
                <Label>Taille</Label>
                <Input
                  placeholder="245 KB"
                  value={doc.size}
                  onChange={(e) => updateDocument(index, "size", e.target.value)}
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
              <Label>URL du fichier (PDF)</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="https://exemple.com/mon-cv.pdf"
                  value={doc.fileUrl}
                  onChange={(e) => updateDocument(index, "fileUrl", e.target.value)}
                />
                <Button variant="outline" size="icon" title="Bientôt: Upload direct">
                  <Upload className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Entrez l'URL de votre document PDF hébergé en ligne
              </p>
            </div>

            {/* Preview */}
            <div className={`p-4 rounded-lg bg-gradient-to-br ${doc.color} text-white`}>
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-semibold">{doc.title || "Titre du document"}</h4>
                  <p className="text-sm text-white/80">{doc.type}</p>
                </div>
                <Badge className="bg-white/20 text-white border-none">
                  {doc.badge}
                </Badge>
              </div>
              <p className="text-sm text-white/70 mt-2">{doc.description || "Description..."}</p>
              <p className="text-xs text-white/50 mt-2">{doc.size || "-- KB"}</p>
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
