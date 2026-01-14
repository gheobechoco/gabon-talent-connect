import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { X, Plus, FileText, Upload, Calculator } from "lucide-react";

interface Document {
  title: string;
  type: string;
  description: string;
  size: string;
  badge: string;
  color: string;
  fileUrl: string;
}

interface Step5Props {
  data: { documents: Document[] };
  onChange: (field: string, value: unknown) => void;
}

const badgeOptions = ["Mis à jour", "Modèle", "Validé", "Original", "Certifié"];
const colorOptions = [
  { value: "from-primary to-primary/80", label: "Bordeaux" },
  { value: "from-blue-500 to-blue-600", label: "Bleu" },
  { value: "from-green-500 to-green-600", label: "Vert" },
  { value: "from-purple-500 to-purple-600", label: "Violet" },
  { value: "from-orange-500 to-orange-600", label: "Orange" },
];
const typeOptions = ["CV", "Lettre de motivation", "Diplôme", "Certificat", "Attestation", "Portfolio", "Autre"];

const Step5AcademicVault = ({ data, onChange }: Step5Props) => {
  const addDocument = () => {
    onChange("documents", [...data.documents, {
      title: "", type: "CV", description: "", size: "", badge: "Mis à jour",
      color: "from-primary to-primary/80", fileUrl: "",
    }]);
  };

  const updateDocument = (index: number, field: string, value: string) => {
    const updated = data.documents.map((doc, i) => i === index ? { ...doc, [field]: value } : doc);
    onChange("documents", updated);
  };

  const removeDocument = (index: number) => {
    onChange("documents", data.documents.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <FileText className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h3 className="font-semibold">Documents & Score</h3>
            <p className="text-sm text-muted-foreground">CV, diplômes, certifications</p>
          </div>
        </div>
        <Button onClick={addDocument} size="sm"><Plus className="w-4 h-4 mr-1" /> Ajouter</Button>
      </div>

      {/* Score info */}
      <Card className="p-4 bg-gradient-to-r from-accent/10 to-primary/10 border-accent/30">
        <div className="flex items-center gap-3">
          <Calculator className="w-5 h-5 text-accent" />
          <div>
            <p className="font-medium text-sm">Calcul automatique du score</p>
            <p className="text-xs text-muted-foreground">Formation (20%) + Pratique (35%) + Certification (25%) + Expérience (20%)</p>
          </div>
        </div>
      </Card>

      {data.documents.length === 0 ? (
        <Card className="p-8 text-center bg-muted/30 border-dashed">
          <Upload className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
          <p className="font-medium">Aucun document</p>
          <Button onClick={addDocument} variant="outline" className="mt-4"><Plus className="w-4 h-4 mr-2" /> Ajouter un document</Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {data.documents.map((doc, index) => (
            <Card key={index} className="p-4">
              <div className="flex justify-between mb-4">
                <Badge className={`bg-gradient-to-r ${doc.color} text-white`}>{doc.badge}</Badge>
                <Button variant="ghost" size="icon" onClick={() => removeDocument(index)}><X className="w-4 h-4" /></Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">Titre</Label>
                  <Input placeholder="Curriculum Vitae" value={doc.title} onChange={(e) => updateDocument(index, "title", e.target.value)} className="bg-muted/50" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Type</Label>
                  <Select value={doc.type} onValueChange={(v) => updateDocument(index, "type", v)}>
                    <SelectTrigger className="bg-muted/50"><SelectValue /></SelectTrigger>
                    <SelectContent>{typeOptions.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Badge</Label>
                  <Select value={doc.badge} onValueChange={(v) => updateDocument(index, "badge", v)}>
                    <SelectTrigger className="bg-muted/50"><SelectValue /></SelectTrigger>
                    <SelectContent>{badgeOptions.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Couleur</Label>
                  <Select value={doc.color} onValueChange={(v) => updateDocument(index, "color", v)}>
                    <SelectTrigger className="bg-muted/50"><SelectValue /></SelectTrigger>
                    <SelectContent>{colorOptions.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="mt-3 space-y-1">
                <Label className="text-xs">URL du fichier</Label>
                <Input placeholder="https://..." value={doc.fileUrl} onChange={(e) => updateDocument(index, "fileUrl", e.target.value)} className="bg-muted/50" />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Step5AcademicVault;
