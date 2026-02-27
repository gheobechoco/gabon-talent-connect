import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FormProvider, useForm, useFormContext, useFieldArray } from "react-hook-form";
import { useAuth } from "@/contexts/AuthContext";
import { PortfolioData, DEFAULT_PORTFOLIO } from "@/types/portfolio";
import PortecvLivePreview from "@/components/PortecvLivePreview";
import { CheckCircle2, ChevronRight, Loader, Plus, Trash2, Image as ImageIcon, FileText, Download, Award, GraduationCap, FileCheck, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

// ==================== ÉTAPE 1 : COORDONNÉES ====================
const HeroStep: React.FC<{ onNext: () => void }> = ({ onNext }) => {
  const { register } = useFormContext();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Commençons par vos coordonnées</h2>
        <p className="text-gray-600">
          Indiquez au moins votre nom et votre adresse e-mail
        </p>
      </div>

      <div className="space-y-4 bg-white p-6 rounded-lg border">
          <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="hero.name">Nom complet *</Label>
            <Input
              {...register("hero.name")}
              className="w-full"
              placeholder="Nom et prénom"
            />
          </div>
          <div>
            <Label htmlFor="hero.title">Titre / Accroche</Label>
            <Input
              {...register("hero.title")}
              className="w-full"
              placeholder="Ex: Développeur Full Stack"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="footer.email">Email *</Label>
          <Input
            type="email"
            {...register("footer.email")}
            className="w-full"
            placeholder="email@exemple.com"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="footer.phone">Téléphone</Label>
            <Input
              type="tel"
              {...register("footer.phone")}
              className="w-full"
              placeholder="+241 XX XX XX XX"
            />
          </div>
          <div>
            <Label htmlFor="footer.location">Ville *</Label>
            <Input
              {...register("footer.location")}
              className="w-full"
              placeholder="Libreville, Port-Gentil..."
            />
          </div>
        </div>

        <div>
          <Label htmlFor="hero.photo">Photo de profil (URL)</Label>
          <Input
            {...register("hero.photo")}
            className="w-full"
            placeholder="https://..."
          />
        </div>

        <div>
          <Label htmlFor="video.url">Lien YouTube (présentation vidéo)</Label>
          <Input
            {...register("video.url")}
            className="w-full"
            placeholder="https://youtube.com/watch?v=..."
          />
        </div>
      </div>

      <div className="flex gap-4 pt-4">
        <Button onClick={onNext} className="flex-1">
          Suivant →
        </Button>
      </div>
    </div>
  );
};

// ==================== ÉTAPE 2 : EXPÉRIENCE ====================
const ExperienceStep: React.FC<{ onNext: () => void; onPrev: () => void }> = ({
  onNext,
  onPrev,
}) => {
  const { register, control, setValue, watch } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "experiences",
  });

  // Helper to handle image file -> object URL
  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>, path: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setValue(path, url, { shouldDirty: true, shouldTouch: true });
  };

  const addExperience = () => {
    append({
      company: "",
      position: "",
      period: "",
      imageUrl: "",
      skills: [],
      result: "",
    });
  };

  const experiences = watch("experiences");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Vos Expériences Professionnelles</h2>
        <p className="text-gray-600">
          Décrivez vos expériences professionnelles, stages ou bénévolat avec images et compétences détaillées
        </p>
      </div>

      <div className="space-y-6 bg-white p-6 rounded-lg border">
        {fields.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <p>Aucune expérience ajoutée. Cliquez sur "+ Ajouter une Expérience" pour commencer.</p>
          </div>
        ) : (
          fields.map((field, index) => (
            <div key={field.id} className="border-b pb-6 last:border-b-0">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Expérience {index + 1}</h3>
                <Button
                  type="button"
                  onClick={() => remove(index)}
                  variant="destructive"
                  size="sm"
                  className="gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Supprimer
                </Button>
              </div>

              <div className="space-y-4">
                {/* Image upload */}
                <div>
                  <Label htmlFor={`experiences.${index}.imageUrl`}>Image de l'entreprise</Label>
                  <div className="flex gap-2 items-end">
                    <div className="flex-1">
                      <Input
                        {...register(`experiences.${index}.imageUrl`)}
                        className="w-full"
                        placeholder="https://... ou téléverser une image"
                      />
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageFile(e, `experiences.${index}.imageUrl`)}
                      className="hidden"
                      id={`image-upload-${index}`}
                    />
                    <label htmlFor={`image-upload-${index}`}>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-2 cursor-pointer"
                        onClick={(e) => {
                          e.preventDefault();
                          document.getElementById(`image-upload-${index}`)?.click();
                        }}
                      >
                        <ImageIcon className="w-4 h-4" />
                        Téléverser
                      </Button>
                    </label>
                  </div>
                  {experiences[index]?.imageUrl && (
                    <img
                      src={experiences[index].imageUrl}
                      alt="Aperçu"
                      className="mt-3 h-32 w-full object-cover rounded-lg"
                    />
                  )}
                </div>

                {/* Company and Position */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor={`experiences.${index}.company`}>Employeur *</Label>
                    <Input
                      {...register(`experiences.${index}.company`)}
                      className="w-full"
                      placeholder="Ex: Restaurant Chez Maman"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`experiences.${index}.position`}>Intitulé de poste *</Label>
                    <Input
                      {...register(`experiences.${index}.position`)}
                      className="w-full"
                      placeholder="Ex: Serveur & Gestion de Salle"
                    />
                  </div>
                </div>

                {/* Period */}
                <div>
                  <Label htmlFor={`experiences.${index}.period`}>Période / Ville</Label>
                  <Input
                    {...register(`experiences.${index}.period`)}
                    className="w-full"
                    placeholder="Ex: Étés 2022 - 2023 Libreville"
                  />
                </div>

                {/* Skills (comma-separated, will be normalized in preview) */}
                <div>
                  <Label htmlFor={`experiences.${index}.skills`}>Compétences (virgules)</Label>
                  <Input
                    {...register(`experiences.${index}.skills`)}
                    className="w-full"
                    placeholder="Ex: Gestion de Flux Clients, Service Client, Travail en Équipe"
                  />
                </div>

                {/* Result */}
                <div>
                  <Label htmlFor={`experiences.${index}.result`}>Résultat / Impact</Label>
                  <Input
                    {...register(`experiences.${index}.result`)}
                    className="w-full"
                    placeholder="Ex: +15% de pourboires, 24% de taux de conversion"
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Experience Button */}
      <div className="flex justify-center">
        <Button
          type="button"
          onClick={addExperience}
          variant="outline"
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Ajouter une Expérience
        </Button>
      </div>

      <div className="flex justify-between pt-4">
        <Button onClick={onPrev} variant="outline">
          ← Précédent
        </Button>
        <Button onClick={onNext}>Suivant →</Button>
      </div>
    </div>
  );
};

// ==================== ÉTAPE 3 : ÉDUCATION ====================
const EducationStep: React.FC<{ onNext: () => void; onPrev: () => void }> = ({
  onNext,
  onPrev,
}) => {
  const { register } = useFormContext();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Poursuivons avec votre formation</h2>
        <p className="text-gray-600">
          Vos formations sont importantes (diplôme, alternance, cours...)
        </p>
      </div>

      <div className="space-y-4 bg-white p-6 rounded-lg border">
        <div>
          <Label htmlFor="documents.0.title">Nom de l'établissement / Document *</Label>
          <Input
            {...register("documents.0.title")}
            className="w-full"
            placeholder="Université Paris III / Diplôme"
          />
        </div>

        <div>
          <Label htmlFor="documents.0.type">Type de document</Label>
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Sélectionner" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CV">CV</SelectItem>
              <SelectItem value="Diplôme">Diplôme</SelectItem>
              <SelectItem value="Certificat">Certificat</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="documents.0.description">Spécialisation / Description</Label>
          <Input
            {...register("documents.0.description")}
            className="w-full"
            placeholder="Ex: Technologie de l'information"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="documents.0.size">Année / Taille</Label>
            <Input
              type="text"
              {...register("documents.0.size")}
              className="w-full"
              placeholder="2020 / 245 KB"
            />
          </div>
          <div>
            <Label htmlFor="documents.0.fileUrl">URL du document (optionnel)</Label>
            <Input
              type="url"
              {...register("documents.0.fileUrl")}
              className="w-full"
              placeholder="https://..."
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <Button onClick={onPrev} variant="outline">
          ← Précédent
        </Button>
        <Button onClick={onNext}>Suivant →</Button>
      </div>
    </div>
  );
};

// ==================== ÉTAPE 4 : DOCUMENTS ACADÉMIQUES ====================
const DocumentsStep: React.FC<{ onNext: () => void; onPrev: () => void }> = ({
  onNext,
  onPrev,
}) => {
  const { register, control, watch, getValues } = useFormContext();
  const { fields: documents, append, remove } = useFieldArray({
    control,
    name: "documents",
  });

  const documentsList = watch("documents") || [];

  const handleDocumentFile = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const docs = getValues("documents") as any[];
    if (docs[index]) {
      docs[index].fileUrl = url;
      docs[index].size = `${(file.size / 1024).toFixed(0)} KB`;
    }
  };

  const addDocument = () => {
    append({
      title: "",
      type: "CV",
      description: "",
      size: "",
      badge: "",
      color: "from-accent to-accent-light",
      fileUrl: "",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Vos Documents Académiques</h2>
        <p className="text-gray-600">
          Ajoutez vos diplômes, CV, lettres de motivation et certificats
        </p>
      </div>

      <div className="space-y-6 bg-white p-6 rounded-lg border">
        {documents.length === 0 ? (
          <p className="text-gray-500 text-center py-6">Aucun document ajouté. Cliquez sur "Ajouter un Document" pour commencer.</p>
        ) : (
          documents.map((doc, index) => (
            <div key={doc.id} className="space-y-4 p-4 border-l-4 border-accent rounded-lg bg-gray-50">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-lg">Document {index + 1}</h3>
                {documents.length > 1 && (
                  <Button
                    type="button"
                    onClick={() => remove(index)}
                    variant="destructive"
                    size="sm"
                    className="gap-1"
                  >
                    <Trash2 className="w-4 h-4" />
                    Supprimer
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor={`documents.${index}.type`}>Type de document *</Label>
                  <Select defaultValue={documentsList[index]?.type || "CV"}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CV">CV</SelectItem>
                      <SelectItem value="Lettre">Lettre de Motivation</SelectItem>
                      <SelectItem value="Diplômes">Diplômes</SelectItem>
                      <SelectItem value="Références">Recommandations</SelectItem>
                      <SelectItem value="Académique">Relevé de Notes</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor={`documents.${index}.badge`}>Badge / Statut</Label>
                  <Input
                    {...register(`documents.${index}.badge`)}
                    className="w-full"
                    placeholder="Ex: Mis à jour, Modèle, Validé"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor={`documents.${index}.title`}>Titre du document *</Label>
                <Input
                  {...register(`documents.${index}.title`)}
                  className="w-full"
                  placeholder="Ex: Curriculum Vitae"
                />
              </div>

              <div>
                <Label htmlFor={`documents.${index}.description`}>Description</Label>
                <Input
                  {...register(`documents.${index}.description`)}
                  className="w-full"
                  placeholder="Ex: CV complet avec parcours académique et projets"
                />
              </div>

              <div>
                <Label>Fichier *</Label>
                <div className="flex gap-3 items-center">
                  <label className="flex-1">
                    <Input
                      type="file"
                      id={`doc-upload-${index}`}
                      className="hidden"
                      onChange={(e) => handleDocumentFile(e, index)}
                      accept=".pdf,.doc,.docx,.txt"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full gap-2 cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(`doc-upload-${index}`)?.click();
                      }}
                    >
                      <FileText className="w-4 h-4" />
                      Téléverser fichier
                    </Button>
                  </label>
                </div>
                {documentsList[index]?.fileUrl && (
                  <p className="text-xs text-green-600 mt-2">✓ Fichier chargé</p>
                )}
              </div>

              <div>
                <Label htmlFor={`documents.${index}.size`}>Taille du fichier</Label>
                <Input
                  {...register(`documents.${index}.size`)}
                  className="w-full"
                  placeholder="Ex: 245 KB"
                />
              </div>
            </div>
          ))
        )}
      </div>

      <div className="flex justify-center">
        <Button
          type="button"
          onClick={addDocument}
          variant="outline"
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Ajouter un Document
        </Button>
      </div>

      <div className="flex justify-between pt-4">
        <Button onClick={onPrev} variant="outline">
          ← Précédent
        </Button>
        <Button onClick={onNext}>Suivant →</Button>
      </div>
    </div>
  );
};

// ==================== ÉTAPE 5 : COMPÉTENCES ====================
const SkillsStep: React.FC<{ onNext: () => void; onPrev: () => void }> = ({
  onNext,
  onPrev,
}) => {
  const { register } = useFormContext();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Ajoutez vos compétences</h2>
        <p className="text-gray-600">
          Explorez les compétences recommandées par intitulé de poste ou secteur
        </p>
      </div>

      <div className="space-y-4 bg-white p-6 rounded-lg border">
        <div>
          <Label htmlFor="hero.roles">
            Compétences techniques (séparées par des virgules)
          </Label>
          <Input
            {...register("hero.roles")}
            className="w-full"
            placeholder="JavaScript, React, Python, SQL"
          />
        </div>

        <div>
          <Label htmlFor="hero.searchTypes">Compétences personnelles (soft skills)</Label>
          <Input
            {...register("hero.searchTypes")}
            className="w-full"
            placeholder="Communication, Leadership, Travail d'équipe"
          />
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <Button onClick={onPrev} variant="outline">
          ← Précédent
        </Button>
        <Button onClick={onNext}>Suivant →</Button>
      </div>
    </div>
  );
};

// ==================== ÉTAPE 6 : PROFIL PROFESSIONNEL ====================
const ProfessionalProfileStep: React.FC<{ onNext: () => void; onPrev: () => void }> = ({
  onNext,
  onPrev,
}) => {
  const { register } = useFormContext();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Rédigez un profil professionnel</h2>
        <p className="text-gray-600">
          Résumez votre parcours et mettez en avant vos compétences
        </p>
      </div>

      <div className="space-y-4 bg-white p-6 rounded-lg border">
        <div>
          <Label htmlFor="hero.tagline">Titre / Accroche *</Label>
          <Input
            {...register("hero.tagline")}
            className="w-full"
            placeholder="Ex: Développeur Full Stack passionné par l'innovation"
          />
        </div>

        <div>
          <Label htmlFor="hero.description">Résumé professionnel</Label>
          <Textarea
            {...register("hero.description")}
            className="w-full h-32"
            placeholder="Décrivez votre expérience, vos forces et vos objectifs..."
          />
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <Button onClick={onPrev} variant="outline">
          ← Précédent
        </Button>
        <Button onClick={onNext}>Suivant →</Button>
      </div>
    </div>
  );
};

// ==================== ÉTAPE 7 : LANGUES ====================
const LanguagesStep: React.FC<{ onNext: () => void; onPrev: () => void }> = ({
  onNext,
  onPrev,
}) => {
  const { register, setValue, getValues } = useFormContext();

  // helper to handle file -> object URL and store it in the form
  const handleAudioFile = (e: React.ChangeEvent<HTMLInputElement>, path: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setValue(path, url, { shouldDirty: true, shouldTouch: true });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Quelles langues parlez-vous ?</h2>
        <p className="text-gray-600">Ajoutez vos langues parlées et audio de présentation</p>
      </div>

      <div className="space-y-4 bg-white p-6 rounded-lg border">
        <div>
          <Label htmlFor="languages.0.name">Langue maternelle</Label>
          <Input {...register("languages.0.name")} className="w-full" />
        </div>

        <div>
          <Label htmlFor="languages.0.level">Niveau (ex: C2 - Natif)</Label>
          <Input {...register("languages.0.level")} className="w-full" placeholder="C2 - Natif" />
        </div>

        <div>
          <Label htmlFor="languages.0.audioUrl">Audio de présentation (URL ou téléverser)</Label>
          <div className="flex gap-2">
            <Input {...register("languages.0.audioUrl")} className="flex-1" placeholder="https://... or upload a file" />
            <input type="file" accept="audio/*" onChange={(e) => handleAudioFile(e, "languages.0.audioUrl")} />
          </div>
        </div>

        <div>
          <Label htmlFor="languages.0.transcript">Transcription / Notes</Label>
          <Textarea {...register("languages.0.transcript")} className="w-full h-20" />
        </div>

        <hr />

        <div>
          <Label htmlFor="languages.1.name">Autre langue</Label>
          <Input {...register("languages.1.name")} className="w-full" placeholder="Anglais" />
        </div>

        <div>
          <Label htmlFor="languages.1.level">Niveau</Label>
          <Input {...register("languages.1.level")} className="w-full" placeholder="B2 - Avancé" />
        </div>

        <div>
          <Label htmlFor="languages.1.audioUrl">Audio (URL ou téléverser)</Label>
          <div className="flex gap-2">
            <Input {...register("languages.1.audioUrl")} className="flex-1" placeholder="https://... or upload a file" />
            <input type="file" accept="audio/*" onChange={(e) => handleAudioFile(e, "languages.1.audioUrl")} />
          </div>
        </div>

        <div>
          <Label htmlFor="languages.1.transcript">Transcription / Notes</Label>
          <Textarea {...register("languages.1.transcript")} className="w-full h-20" />
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <Button onClick={onPrev} variant="outline">
          ← Précédent
        </Button>
        <Button onClick={onNext}>Suivant →</Button>
      </div>
    </div>
  );
};

// ==================== ÉTAPE 8 : RENDEZ-VOUS ====================
const StudentAppointmentStep: React.FC<{ onNext: () => void; onPrev: () => void }> = ({
  onNext,
  onPrev,
}) => {
  const { register, watch } = useFormContext();
  const calendlyUrl = watch("appointment.calendlyUrl");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Configurez vos rendez-vous</h2>
        <p className="text-gray-600">Permettez aux recruteurs de vous rencontrer directement</p>
      </div>

      <div className="space-y-4 bg-white p-6 rounded-lg border">
        <div>
          <Label htmlFor="appointment.calendlyUrl">Lien Calendly *</Label>
          <Input
            {...register("appointment.calendlyUrl")}
            type="url"
            className="w-full"
            placeholder="https://calendly.com/votre-lien"
          />
          <p className="text-xs text-gray-500 mt-2">
            Créez un compte sur{" "}
            <a
              href="https://calendly.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline"
            >
              calendly.com
            </a>
            {" "}pour obtenir votre lien
          </p>
        </div>

        <div>
          <Label htmlFor="appointment.notificationEmail">Email de notification *</Label>
          <Input
            type="email"
            {...register("appointment.notificationEmail")}
            className="w-full"
            placeholder="email@exemple.com"
          />
          <p className="text-xs text-gray-500 mt-2">
            Les confirmations de réservation seront envoyées à cet email
          </p>
        </div>

        <div className="pt-4 border-t">
          <div className="flex items-center gap-2 mb-3">
            <input
              type="checkbox"
              {...register("appointment.showNotifications")}
              id="show-notifications"
              className="rounded"
            />
            <label htmlFor="show-notifications" className="text-sm font-medium">
              Afficher l'email de notification sur le portfolio
            </label>
          </div>
        </div>
      </div>

      {calendlyUrl && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            ✅ Votre lien Calendly sera intégré à votre portfolio
          </p>
        </div>
      )}

      <div className="flex justify-between pt-4">
        <Button onClick={onPrev} variant="outline">
          ← Précédent
        </Button>
        <Button onClick={onNext}>Suivant →</Button>
      </div>
    </div>
  );
};

// ==================== ÉTAPE 9 : FINALISATION ====================
const FinalizationStep: React.FC<{ onPrev: () => void; onPublish: () => void }> = ({
  onPrev,
  onPublish,
}) => {
  return (
    <div className="space-y-6 text-center">
      <h2 className="text-2xl font-bold mb-2">Félicitations ! 🎉</h2>
      <p className="text-gray-600">Votre PorteCV Premium est prêt à être publié</p>

      <div className="bg-green-50 border border-green-200 rounded-lg p-6 mt-6">
        <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-3" />
        <p className="font-semibold text-green-800">Tout est en place !</p>
        <p className="text-sm text-green-700 mt-2">
          Cliquez sur "Publier" pour activer votre profil et recevoir des offres
        </p>
      </div>

      <div className="flex justify-between pt-4">
        <Button onClick={onPrev} variant="outline">
          ← Précédent
        </Button>
        <Button onClick={onPublish} className="bg-green-600 hover:bg-green-700">
          ✨ Publier le Portfolio
        </Button>
      </div>
    </div>
  );
};

// ==================== DÉFINITION DES ÉTAPES ====================
const WIZARD_STEPS = [
  { id: "hero", number: 1, label: "COORDONNÉES", icon: "👤" },
  { id: "experience", number: 2, label: "EXPÉRIENCE", icon: "💼" },
  { id: "documents", number: 3, label: "DOCUMENTS", icon: "📄" },
  { id: "skills", number: 4, label: "COMPÉTENCES", icon: "⚙️" },
  { id: "profile", number: 5, label: "PROFIL", icon: "✨" },
  { id: "languages", number: 6, label: "LANGUES", icon: "🌐" },
  { id: "appointment", number: 7, label: "RENDEZ-VOUS", icon: "📅" },
  { id: "finalization", number: 8, label: "PUBLICATION", icon: "✅" },
];

// ==================== COMPOSANT PRINCIPAL ====================
const PortecvCreate: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPublishing, setIsPublishing] = useState(false);
  const [draftId, setDraftId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { profile, primaryRole } = useAuth();

  const methods = useForm<PortfolioData>({
    mode: "onChange",
    defaultValues: DEFAULT_PORTFOLIO,
  });

  const { watch } = methods;
  const formData = watch();

  // Fonction utilitaire pour obtenir l'ID de l'école
  const getSchoolId = () => {
    if (!profile) return null;
    // Essaie différents noms de champs possibles
    return (
      (profile as any).school_id || 
      (profile as any).schoolId || 
      (profile as any).school || 
      (profile as any).institution_id || 
      null
    );
  };

  // Charger le brouillon
  useEffect(() => {
    const savedDraftId = localStorage.getItem("portecv_draft_id");
    if (savedDraftId) {
      setDraftId(savedDraftId);
      fetchDraft(savedDraftId);
    }
  }, []);

  // Autosauvegarde
  useEffect(() => {
    const timer = setTimeout(() => {
      saveDraft();
    }, 2000);
    return () => clearTimeout(timer);
  }, [formData]);

  const fetchDraft = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:4000/api/portecv/draft/${id}`, {
        headers: {
          "x-user-role": primaryRole || "anonymous",
          "x-user-id": profile?.id || "",
        },
      });
      if (res.ok) {
        const json = await res.json();
        // Restaurer les données du brouillon
        Object.entries(json.record).forEach(([key, value]) => {
          if (
            key !== "id" &&
            key !== "student_id" &&
            key !== "school_id" &&
            key !== "created_at" &&
            key !== "updated_at"
          ) {
            methods.setValue(key as keyof PortfolioData, value as any);
          }
        });
      }
    } catch (err) {
      console.error("Failed to fetch draft", err);
    }
  };

  const saveDraft = async () => {
    try {
      const payload = {
        id: draftId,
        student_id: profile?.id || null,
        school_id: getSchoolId() || null, // CORRIGÉ ICI
        ...formData,
      };

      const res = await fetch("http://localhost:4000/api/portecv/draft", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-user-role": primaryRole || "anonymous",
          "x-user-id": profile?.id || "",
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const json = await res.json();
        if (!draftId) {
          setDraftId(json.id);
          localStorage.setItem("portecv_draft_id", json.id);
        }
      }
    } catch (err) {
      console.error("Autosave failed", err);
    }
  };

  const goStep = (stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < WIZARD_STEPS.length) {
      setCurrentStep(stepIndex);
    }
  };

  const goNext = () => goStep(currentStep + 1);
  const goPrev = () => goStep(currentStep - 1);

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      const res = await fetch("http://localhost:4000/api/portecv", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-role": primaryRole || "student",
          "x-user-id": profile?.id || "",
        },
        body: JSON.stringify({
          student_id: profile?.id || null,
          school_id: getSchoolId() || null, // CORRIGÉ ICI
          ...formData,
          visibility: "public",
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Publish failed");
      }

      const json = await res.json();
      localStorage.removeItem("portecv_draft_id");
      navigate(`/student/portecv/preview/${json.id}`);
    } catch (err) {
      console.error("Publish failed", err);
      alert("Erreur lors de la publication. Voir console.");
    } finally {
      setIsPublishing(false);
    }
  };

  const renderStepContent = () => {
    const step = WIZARD_STEPS[currentStep].id;

    switch (step) {
      case "hero":
        return <HeroStep onNext={goNext} />;
      case "experience":
        return <ExperienceStep onNext={goNext} onPrev={goPrev} />;
      case "documents":
        return <DocumentsStep onNext={goNext} onPrev={goPrev} />;
      case "skills":
        return <SkillsStep onNext={goNext} onPrev={goPrev} />;
      case "profile":
        return <ProfessionalProfileStep onNext={goNext} onPrev={goPrev} />;
      case "languages":
        return <LanguagesStep onNext={goNext} onPrev={goPrev} />;
      case "appointment":
        return <StudentAppointmentStep onNext={goNext} onPrev={goPrev} />;
      case "finalization":
        return <FinalizationStep onPrev={goPrev} onPublish={handlePublish} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex">
      {/* Barre latérale de navigation */}
      <div className="w-64 bg-gradient-to-b from-teal-700 to-teal-900 text-white p-6 sticky top-0 h-screen overflow-y-auto shadow-lg">
        <div className="mb-8">
          <h2 className="text-2xl font-bold">✨ PorteCV</h2>
          <p className="text-xs text-teal-200 mt-1">Portfolio Premium</p>
        </div>

        <nav className="space-y-2">
          {WIZARD_STEPS.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => goStep(idx)}
              className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-all ${
                idx === currentStep
                  ? "bg-white/20 border-l-4 border-white shadow-md"
                  : "hover:bg-white/10"
              }`}
            >
              <span className="text-xl">{s.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-xs opacity-75">{s.number}</div>
                <div className="text-sm font-medium truncate">{s.label}</div>
              </div>
              {idx < currentStep && <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
            </button>
          ))}
        </nav>

        <div className="mt-8 pt-6 border-t border-white/20 space-y-3">
          <div className="bg-white/10 rounded-lg p-3">
            <p className="text-xs text-teal-100">Brouillon sauvegardé automatiquement</p>
            {draftId && (
              <p className="text-xs text-teal-200 mt-1 truncate">
                ID: {draftId.slice(0, 8)}...
              </p>
            )}
          </div>
          <button
            onClick={() => navigate("/")}
            className="w-full px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition-all"
          >
            Quitter
          </button>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Barre de progression */}
        <div className="bg-white border-b border-gray-200 px-8 py-4">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800">
                {WIZARD_STEPS[currentStep].label}
              </h3>
              <span className="text-sm text-gray-600">
                Étape {currentStep + 1} / {WIZARD_STEPS.length}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-teal-500 to-teal-600 h-2 rounded-full transition-all"
                style={{
                  width: `${((currentStep + 1) / WIZARD_STEPS.length) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Zone de contenu */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="grid grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Formulaire */}
            <div className="col-span-2">
              <div className="bg-white rounded-xl shadow-sm p-8">
                <FormProvider {...methods}>{renderStepContent()}</FormProvider>
              </div>
            </div>

            {/* Aperçu en direct */}
            <div className="col-span-1">
              <div className="bg-white rounded-xl shadow-sm p-6 sticky top-8">
                <h3 className="text-lg font-semibold mb-4">📱 Aperçu</h3>
                <PortecvLivePreview data={formData} view="mobile" />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation inférieure */}
        <div className="border-t bg-white p-6 shadow-lg">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <Button onClick={goPrev} disabled={currentStep === 0} variant="outline">
              ← Précédent
            </Button>

            {currentStep < WIZARD_STEPS.length - 1 ? (
              <Button onClick={goNext} className="gap-2">
                Suivant <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={handlePublish}
                disabled={isPublishing}
                className="gap-2 bg-green-600 hover:bg-green-700"
              >
                {isPublishing && <Loader className="w-4 h-4 animate-spin" />}
                {isPublishing ? "Publication..." : "✨ Publier le Portfolio"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortecvCreate;