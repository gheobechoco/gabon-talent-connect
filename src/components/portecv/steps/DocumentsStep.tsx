import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, Trash2, Plus, Award } from "lucide-react";

interface Certification {
  name: string;
  issuer: string;
  dateIssued: string;
  expirationDate: string;
  file: string | null;
}

interface DocumentsStepProps {
  data: {
    cvDocument: string | null;
    coverLetter: string | null;
    certifications: Certification[];
  };
  onChange: (field: string, value: string | null | Certification[]) => void;
}

const DocumentsStep = ({ data, onChange }: DocumentsStepProps) => {
  const addCertification = () => {
    onChange("certifications", [
      ...data.certifications,
      { name: "", issuer: "", dateIssued: "", expirationDate: "", file: null },
    ]);
  };

  const updateCertification = (index: number, field: string, value: string | null) => {
    const updated = [...data.certifications];
    updated[index] = { ...updated[index], [field]: value };
    onChange("certifications", updated);
  };

  const removeCertification = (index: number) => {
    onChange("certifications", data.certifications.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-8">
      {/* CV Upload */}
      <div className="space-y-4">
        <div>
          <Label>CV (PDF) <span className="text-destructive">*</span></Label>
          <p className="text-xs text-muted-foreground mt-1">
            Téléchargez votre CV classique pour référence (max 5MB)
          </p>
        </div>

        <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
          {data.cvDocument ? (
            <div className="flex items-center justify-center gap-3">
              <FileText className="w-8 h-8 text-primary" />
              <div className="text-left">
                <p className="font-medium">CV téléchargé</p>
                <p className="text-xs text-muted-foreground">Cliquez pour remplacer</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-destructive"
                onClick={() => onChange("cvDocument", null)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <label className="cursor-pointer">
              <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm font-medium">Glissez votre CV ici</p>
              <p className="text-xs text-muted-foreground">ou cliquez pour sélectionner</p>
              <Badge variant="secondary" className="mt-2">PDF, DOCX</Badge>
              <input
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    onChange("cvDocument", e.target.files[0].name);
                  }
                }}
              />
            </label>
          )}
        </div>
      </div>

      {/* Cover Letter Upload */}
      <div className="space-y-4">
        <div>
          <Label>Lettre de motivation (optionnelle)</Label>
          <p className="text-xs text-muted-foreground mt-1">
            Ajoutez une lettre de motivation générique (max 3MB)
          </p>
        </div>

        <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
          {data.coverLetter ? (
            <div className="flex items-center justify-center gap-3">
              <FileText className="w-8 h-8 text-primary" />
              <div className="text-left">
                <p className="font-medium">Lettre téléchargée</p>
                <p className="text-xs text-muted-foreground">Cliquez pour remplacer</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-destructive"
                onClick={() => onChange("coverLetter", null)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <label className="cursor-pointer">
              <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm">Ajouter une lettre de motivation</p>
              <Badge variant="secondary" className="mt-2">PDF, DOCX</Badge>
              <input
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    onChange("coverLetter", e.target.files[0].name);
                  }
                }}
              />
            </label>
          )}
        </div>
      </div>

      {/* Certifications */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-base">Certifications & Diplômes</Label>
            <p className="text-xs text-muted-foreground mt-1">
              Ajoutez vos certifications professionnelles
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addCertification}>
            <Plus className="w-4 h-4 mr-1" /> Ajouter
          </Button>
        </div>

        {data.certifications.length === 0 && (
          <div className="text-center py-8 bg-muted/30 rounded-lg border-2 border-dashed">
            <Award className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
            <p className="text-muted-foreground text-sm">
              Aucune certification ajoutée
            </p>
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={addCertification}
              className="mt-2"
            >
              + Ajouter votre première certification
            </Button>
          </div>
        )}

        {data.certifications.map((cert, index) => (
          <Card key={index}>
            <CardContent className="pt-6 space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Nom de la certification</Label>
                    <Input
                      placeholder="Ex: Google Analytics"
                      value={cert.name}
                      onChange={(e) => updateCertification(index, "name", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Organisme émetteur</Label>
                    <Input
                      placeholder="Ex: Google"
                      value={cert.issuer}
                      onChange={(e) => updateCertification(index, "issuer", e.target.value)}
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive ml-2"
                  onClick={() => removeCertification(index)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Date d'obtention</Label>
                  <Input
                    type="date"
                    value={cert.dateIssued}
                    onChange={(e) => updateCertification(index, "dateIssued", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Date d'expiration (optionnel)</Label>
                  <Input
                    type="date"
                    value={cert.expirationDate}
                    onChange={(e) => updateCertification(index, "expirationDate", e.target.value)}
                  />
                </div>
              </div>

              {/* File upload for certification */}
              <div className="border rounded-lg p-3 bg-muted/30">
                {cert.file ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="w-5 h-5 text-primary" />
                      <span className="text-sm">{cert.file}</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => updateCertification(index, "file", null)}
                    >
                      Supprimer
                    </Button>
                  </div>
                ) : (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Upload className="w-5 h-5 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      Joindre le certificat (PDF, JPG)
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          updateCertification(index, "file", e.target.files[0].name);
                        }
                      }}
                    />
                  </label>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default DocumentsStep;
