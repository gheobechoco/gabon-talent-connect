import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Upload, FileText, Trash2, Plus, Award, Download, File, FileSpreadsheet, FileImage, X } from "lucide-react";
import { useRef, useState } from "react";

interface Certification {
  name: string;
  issuer: string;
  dateIssued: string;
  expirationDate: string;
  file: string | null;
  fileName?: string;
  fileSize?: string;
  uploadedAt?: string;
}

interface DocumentsStepProps {
  data: {
    cvDocument: string | null;
    cvFile?: { name: string; url: string; size: string } | null;
    coverLetter: string | null;
    coverLetterFile?: { name: string; url: string; size: string } | null;
    certifications: Certification[];
  };
  onChange: (field: string, value: string | null | Certification[] | { name: string; url: string; size: string }) => void;
}

const DocumentsStep = ({ data, onChange }: DocumentsStepProps) => {
  const { toast } = useToast();
  const [uploadingCV, setUploadingCV] = useState(false);
  const [uploadingLetter, setUploadingLetter] = useState(false);
  const [uploadingCert, setUploadingCert] = useState<number | null>(null);
  
  const cvInputRef = useRef<HTMLInputElement>(null);
  const letterInputRef = useRef<HTMLInputElement>(null);
  const certInputRefs = useRef<{ [key: number]: HTMLInputElement | null }>({});

  // Fonction pour obtenir une icône adaptée au type de fichier
  const getFileIcon = (fileName: string, className = "w-5 h-5") => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return <FileText className={`${className} text-red-500`} />;
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext || '')) return <FileImage className={`${className} text-blue-500`} />;
    if (['xls', 'xlsx'].includes(ext || '')) return <FileSpreadsheet className={`${className} text-green-500`} />;
    if (['doc', 'docx'].includes(ext || '')) return <FileText className={`${className} text-blue-600`} />;
    return <File className={`${className} text-gray-500`} />;
  };

  // Upload de fichier vers Supabase Storage
  const uploadFile = async (file: File, bucket: string, path: string): Promise<string | null> => {
    try {
      const fileName = `${Date.now()}_${file.name}`;
      const { error } = await supabase.storage
        .from(bucket)
        .upload(fileName, file);

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(fileName);

      return urlData.publicUrl;
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'uploader le fichier.",
        variant: "destructive",
      });
      return null;
    }
  };

  // Upload CV
  const handleCVUpload = async (file: File) => {
    // Vérifications
    if (!file.type.includes("pdf") && !file.type.includes("doc")) {
      toast({
        title: "Format non supporté",
        description: "Veuillez sélectionner un fichier PDF ou DOCX.",
        variant: "destructive",
      });
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast({
        title: "Fichier trop volumineux",
        description: "La taille maximum est de 5 Mo.",
        variant: "destructive",
      });
      return;
    }

    setUploadingCV(true);
    try {
      const url = await uploadFile(file, "documents", "cv");
      if (url) {
        onChange("cvDocument", file.name);
        onChange("cvFile", {
          name: file.name,
          url,
          size: `${(file.size / 1024).toFixed(0)} Ko`,
        });
        
        toast({
          title: "CV téléchargé",
          description: "Votre CV a été ajouté avec succès.",
        });
      }
    } finally {
      setUploadingCV(false);
      if (cvInputRef.current) cvInputRef.current.value = "";
    }
  };

  // Upload Lettre de motivation
  const handleLetterUpload = async (file: File) => {
    if (!file.type.includes("pdf") && !file.type.includes("doc")) {
      toast({
        title: "Format non supporté",
        description: "Veuillez sélectionner un fichier PDF ou DOCX.",
        variant: "destructive",
      });
      return;
    }

    const maxSize = 3 * 1024 * 1024; // 3MB
    if (file.size > maxSize) {
      toast({
        title: "Fichier trop volumineux",
        description: "La taille maximum est de 3 Mo.",
        variant: "destructive",
      });
      return;
    }

    setUploadingLetter(true);
    try {
      const url = await uploadFile(file, "documents", "letters");
      if (url) {
        onChange("coverLetter", file.name);
        onChange("coverLetterFile", {
          name: file.name,
          url,
          size: `${(file.size / 1024).toFixed(0)} Ko`,
        });
        
        toast({
          title: "Lettre téléchargée",
          description: "Votre lettre de motivation a été ajoutée.",
        });
      }
    } finally {
      setUploadingLetter(false);
      if (letterInputRef.current) letterInputRef.current.value = "";
    }
  };

  // Upload Certification
  const handleCertUpload = async (index: number, file: File) => {
    const allowedTypes = ['pdf', 'jpg', 'jpeg', 'png'];
    const fileExt = file.name.split('.').pop()?.toLowerCase();
    
    if (!allowedTypes.includes(fileExt || '')) {
      toast({
        title: "Format non supporté",
        description: "Veuillez sélectionner un fichier PDF, JPG ou PNG.",
        variant: "destructive",
      });
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast({
        title: "Fichier trop volumineux",
        description: "La taille maximum est de 10 Mo.",
        variant: "destructive",
      });
      return;
    }

    setUploadingCert(index);
    try {
      const url = await uploadFile(file, "documents", "certifications");
      if (url) {
        const updated = [...data.certifications];
        updated[index] = {
          ...updated[index],
          file: url,
          fileName: file.name,
          fileSize: `${(file.size / 1024).toFixed(0)} Ko`,
          uploadedAt: new Date().toLocaleDateString("fr-FR"),
        };
        onChange("certifications", updated);

        toast({
          title: "Certificat téléchargé",
          description: "Le fichier a été ajouté avec succès.",
        });
      }
    } finally {
      setUploadingCert(null);
      if (certInputRefs.current[index]) {
        certInputRefs.current[index]!.value = "";
      }
    }
  };

  const addCertification = () => {
    onChange("certifications", [
      ...data.certifications,
      { 
        name: "", 
        issuer: "", 
        dateIssued: "", 
        expirationDate: "", 
        file: null,
        fileName: "",
        fileSize: "",
      },
    ]);
  };

  const updateCertification = (index: number, field: string, value: string) => {
    const updated = [...data.certifications];
    updated[index] = { ...updated[index], [field]: value };
    onChange("certifications", updated);
  };

  const removeCertification = (index: number) => {
    onChange("certifications", data.certifications.filter((_, i) => i !== index));
  };

  const handleDownload = (url: string, fileName: string) => {
    window.open(url, "_blank");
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
          {data.cvFile ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-1">
                {getFileIcon(data.cvFile.name, "w-8 h-8")}
                <div className="text-left">
                  <p className="font-medium">{data.cvFile.name}</p>
                  <p className="text-xs text-muted-foreground">{data.cvFile.size}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDownload(data.cvFile.url, data.cvFile.name)}
                  title="Télécharger"
                >
                  <Download className="w-4 h-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => {
                    onChange("cvDocument", null);
                    onChange("cvFile", null);
                  }}
                  title="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ) : (
            <>
              <input
                ref={cvInputRef}
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleCVUpload(file);
                }}
              />
              <div 
                className="cursor-pointer"
                onClick={() => cvInputRef.current?.click()}
              >
                {uploadingCV ? (
                  <div className="py-4">
                    <span className="animate-spin inline-block">⏳</span>
                    <p className="text-sm mt-2">Téléchargement en cours...</p>
                  </div>
                ) : (
                  <>
                    <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm font-medium">Glissez votre CV ici</p>
                    <p className="text-xs text-muted-foreground">ou cliquez pour sélectionner</p>
                    <Badge variant="secondary" className="mt-2">PDF, DOCX</Badge>
                  </>
                )}
              </div>
            </>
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
          {data.coverLetterFile ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-1">
                {getFileIcon(data.coverLetterFile.name, "w-8 h-8")}
                <div className="text-left">
                  <p className="font-medium">{data.coverLetterFile.name}</p>
                  <p className="text-xs text-muted-foreground">{data.coverLetterFile.size}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDownload(data.coverLetterFile.url, data.coverLetterFile.name)}
                  title="Télécharger"
                >
                  <Download className="w-4 h-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => {
                    onChange("coverLetter", null);
                    onChange("coverLetterFile", null);
                  }}
                  title="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ) : (
            <>
              <input
                ref={letterInputRef}
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleLetterUpload(file);
                }}
              />
              <div 
                className="cursor-pointer"
                onClick={() => letterInputRef.current?.click()}
              >
                {uploadingLetter ? (
                  <div className="py-4">
                    <span className="animate-spin inline-block">⏳</span>
                    <p className="text-sm mt-2">Téléchargement en cours...</p>
                  </div>
                ) : (
                  <>
                    <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm">Ajouter une lettre de motivation</p>
                    <Badge variant="secondary" className="mt-2">PDF, DOCX</Badge>
                  </>
                )}
              </div>
            </>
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
              <div className="border rounded-lg p-4 bg-muted/30">
                {cert.file ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      {getFileIcon(cert.fileName || cert.file, "w-6 h-6")}
                      <div className="flex-1">
                        <p className="text-sm font-medium">{cert.fileName || "Certificat"}</p>
                        {cert.fileSize && (
                          <p className="text-xs text-muted-foreground">{cert.fileSize}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDownload(cert.file!, cert.fileName || "certificat.pdf")}
                        title="Télécharger"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          const updated = [...data.certifications];
                          updated[index] = { 
                            ...updated[index], 
                            file: null,
                            fileName: "",
                            fileSize: "",
                          };
                          onChange("certifications", updated);
                        }}
                        title="Supprimer"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <input
                      ref={(el) => (certInputRefs.current[index] = el)}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleCertUpload(index, file);
                      }}
                    />
                    <div 
                      className="flex items-center gap-2 cursor-pointer"
                      onClick={() => certInputRefs.current[index]?.click()}
                    >
                      {uploadingCert === index ? (
                        <>
                          <span className="animate-spin">⏳</span>
                          <span className="text-sm text-muted-foreground">
                            Téléchargement en cours...
                          </span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-5 h-5 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            Joindre le certificat (PDF, JPG, PNG)
                          </span>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Mini preview de la certification */}
              {cert.name && (
                <div className="mt-2 p-2 bg-muted/20 rounded-lg flex items-center gap-2">
                  <Award className="w-4 h-4 text-primary" />
                  <span className="text-xs">
                    {cert.name} {cert.issuer && `- ${cert.issuer}`}
                    {cert.dateIssued && ` (${new Date(cert.dateIssued).getFullYear()})`}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default DocumentsStep;