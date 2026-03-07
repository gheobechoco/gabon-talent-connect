import React, { useState } from "react";
import { useFormContext, useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileUp, Trash2, Plus, FileText } from "lucide-react";
import { PortfolioData } from "@/types/portfolio";

interface DocumentsStepProps {
  onNext: () => void;
  onPrev: () => void;
}

const BADGE_OPTIONS = ["Mis à jour", "Nouveau", "Premium", "Certifié", "En cours"];

const COLOR_GRADIENTS = [
  "from-blue-400 to-blue-600",
  "from-purple-400 to-purple-600",
  "from-pink-400 to-pink-600",
  "from-green-400 to-green-600",
  "from-yellow-400 to-yellow-600",
  "from-indigo-400 to-indigo-600",
  "from-red-400 to-red-600",
  "from-accent to-accent-light",
];

export const DocumentsStep: React.FC<DocumentsStepProps> = ({ onNext, onPrev }) => {
  const { control, watch, setValue } = useFormContext<PortfolioData>();
  const [filePreview, setFilePreview] = useState<{ [key: number]: string }>({});

  const documents = watch("documents");

  const { fields, append, remove } = useFieldArray({
    control,
    name: "documents",
  });

  const addDocument = () => {
    append({
      title: "",
      type: "CV",
      description: "",
      size: "",
      badge: "Mis à jour",
      color: "from-accent to-accent-light",
      fileUrl: "",
    });
  };

  const handleFileUpload = (index: number, file: File) => {
    if (file.type === "application/pdf") {
      // Store file in form state
      setValue(`documents.${index}.file`, file);
      
      // Generate preview URL
      const url = URL.createObjectURL(file);
      setFilePreview((prev) => ({ ...prev, [index]: url }));
      
      // Auto-fill size
      const sizeInKB = (file.size / 1024).toFixed(0);
      setValue(`documents.${index}.size`, `${sizeInKB} KB`);
    } else {
      alert("Veuillez sélectionner un fichier PDF");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Documents</h2>
        <p className="text-gray-600">
          Ajoutez jusqu'à 5 documents (CV, certificats, diplômes, etc.)
        </p>
      </div>

      <div className="space-y-4">
        {fields.map((field, index) => (
          <Card key={field.id} className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-16 h-20 bg-gradient-to-br ${watch(`documents.${index}.color`) || 'from-accent to-accent-light'} rounded-lg flex items-center justify-center text-white`}>
                  <FileText className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-semibold">{watch(`documents.${index}.title`) || "Sans titre"}</h4>
                  <p className="text-sm text-gray-500">{watch(`documents.${index}.size`) || "Pas de fichier"}</p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  remove(index);
                  setFilePreview((prev) => {
                    const newPreview = { ...prev };
                    delete newPreview[index];
                    return newPreview;
                  });
                }}
                className="text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Titre</label>
                <Input
                  placeholder="Ex: Curriculum Vitae"
                  {...control.register(`documents.${index}.title`)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select
                    {...control.register(`documents.${index}.type`)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option>CV</option>
                    <option>Certificat</option>
                    <option>Diplôme</option>
                    <option>Portfolio</option>
                    <option>Lettre de Motivation</option>
                    <option>Autre</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Badge</label>
                  <select
                    {...control.register(`documents.${index}.badge`)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    {BADGE_OPTIONS.map((badge) => (
                      <option key={badge} value={badge}>
                        {badge}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <Input
                  placeholder="Ex: CV complet avec parcours académique et projets"
                  {...control.register(`documents.${index}.description`)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Couleur</label>
                <div className="grid grid-cols-4 gap-2">
                  {COLOR_GRADIENTS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setValue(`documents.${index}.color`, color)}
                      className={`w-full h-12 rounded-lg bg-gradient-to-br ${color} ${
                        watch(`documents.${index}.color`) === color
                          ? "ring-2 ring-offset-2 ring-blue-500"
                          : ""
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Fichier PDF</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        handleFileUpload(index, e.target.files[0]);
                      }
                    }}
                    className="hidden"
                    id={`file-${index}`}
                  />
                  <label
                    htmlFor={`file-${index}`}
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <FileUp className="w-8 h-8 text-gray-400 mb-2" />
                    <span className="text-sm font-medium">
                      {filePreview[index] ? "Fichier sélectionné ✓" : "Cliquez pour charger"}
                    </span>
                    <span className="text-xs text-gray-500">PDF jusqu'à 10 MB</span>
                  </label>
                </div>
              </div>

              {/* File Preview */}
              {filePreview[index] && (
                <div className="mt-4">
                  <p className="text-sm font-medium mb-2">Aperçu :</p>
                  <div className="bg-gray-100 rounded-lg p-4 h-32 flex items-center justify-center">
                    <p className="text-sm text-gray-600">
                      PDF chargé: {watch(`documents.${index}.size`)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Card>
        ))}

        {fields.length < 5 && (
          <Button
            type="button"
            variant="outline"
            onClick={addDocument}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            Ajouter un document
          </Button>
        )}
      </div>

      {/* NAVIGATION */}
      <div className="flex gap-4 pt-4">
        <Button variant="outline" onClick={onPrev}>
          ← Précédent
        </Button>
        <Button onClick={onNext} className="flex-1">
          Suivant →
        </Button>
      </div>
    </div>
  );
};

export default DocumentsStep;
