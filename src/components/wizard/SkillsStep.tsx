import React from "react";
import { useFormContext, useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Plus, Trash2 } from "lucide-react";
import { PortfolioData } from "@/types/portfolio";

interface SkillsStepProps {
  onNext: () => void;
  onPrev: () => void;
}

const OFFICE_TOOLS = ["Word", "Excel", "PowerPoint", "Google Docs", "Google Sheets"];
const MANAGEMENT_TOOLS = [
  "Canva",
  "Trello",
  "Asana",
  "Monday.com",
  "Figma",
  "Adobe XD",
];

export const SkillsStep: React.FC<SkillsStepProps> = ({ onNext, onPrev }) => {
  const { control, watch, setValue } = useFormContext<PortfolioData>();

  const officeSuite = watch("digitalSkills.officeSuite");
  const managementTools = watch("digitalSkills.managementTools");
  const experiences = watch("experiences");

  const { fields: officeFields, append: appendOffice, remove: removeOffice } = useFieldArray({
    control,
    name: "digitalSkills.officeSuite",
  });

  const { fields: mgmtFields, append: appendMgmt, remove: removeMgmt } = useFieldArray({
    control,
    name: "digitalSkills.managementTools",
  });

  const { fields: expFields, append: appendExp, remove: removeExp } = useFieldArray({
    control,
    name: "experiences",
  });

  const { fields: skillFields, append: appendSkill, remove: removeSkill } = useFieldArray({
    control,
    name: "experiences",
  });

  const addOfficeSkill = () => {
    appendOffice({
      name: "",
      description: "",
      percentage: 75,
    });
  };

  const addManagementTool = () => {
    appendMgmt({
      name: "",
      description: "",
      percentage: 75,
    });
  };

  const addExperience = () => {
    appendExp({
      company: "",
      position: "",
      period: "",
      description: "",
      skills: [
        { name: "", percentage: 75 },
        { name: "", percentage: 75 },
        { name: "", percentage: 75 },
      ],
      result: "",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Compétences & Expériences</h2>
        <p className="text-gray-600">
          Listez vos compétences digitales et vos expériences professionnelles
        </p>
      </div>

      {/* OFFICE SUITE SKILLS */}
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          📊 Suite Office
        </h3>
        <div className="space-y-4">
          {officeFields.map((field, index) => (
            <div key={field.id} className="p-4 border border-gray-200 rounded-lg space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Outil</label>
                  <select
                    {...control.register(`digitalSkills.officeSuite.${index}.name`)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Sélectionnez un outil</option>
                    {OFFICE_TOOLS.map((tool) => (
                      <option key={tool} value={tool}>
                        {tool}
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeOffice(index)}
                  className="mt-6 text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <Input
                  placeholder="Ex: Créer des documents professionnels..."
                  {...control.register(`digitalSkills.officeSuite.${index}.description`)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Niveau: {watch(`digitalSkills.officeSuite.${index}.percentage`)}%
                </label>
                <Slider
                  value={[watch(`digitalSkills.officeSuite.${index}.percentage`) || 75]}
                  onValueChange={(value) =>
                    setValue(`digitalSkills.officeSuite.${index}.percentage`, value[0])
                  }
                  min={0}
                  max={100}
                  step={5}
                />
              </div>
            </div>
          ))}

          {officeFields.length < 5 && (
            <Button type="button" variant="outline" onClick={addOfficeSkill} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Ajouter une compétence Office
            </Button>
          )}
        </div>
      </Card>

      {/* MANAGEMENT TOOLS */}
      <Card className="p-6">
        <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
          🛠️ Outils de Gestion
        </h3>
        <div className="space-y-4">
          {mgmtFields.map((field, index) => (
            <div key={field.id} className="p-4 border border-gray-200 rounded-lg space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Outil</label>
                  <select
                    {...control.register(`digitalSkills.managementTools.${index}.name`)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Sélectionnez un outil</option>
                    {MANAGEMENT_TOOLS.map((tool) => (
                      <option key={tool} value={tool}>
                        {tool}
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeMgmt(index)}
                  className="mt-6 text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <Input
                  placeholder="Ex: Organiser les tâches d'équipe..."
                  {...control.register(`digitalSkills.managementTools.${index}.description`)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Niveau: {watch(`digitalSkills.managementTools.${index}.percentage`)}%
                </label>
                <Slider
                  value={[watch(`digitalSkills.managementTools.${index}.percentage`) || 75]}
                  onValueChange={(value) =>
                    setValue(
                      `digitalSkills.managementTools.${index}.percentage`,
                      value[0]
                    )
                  }
                  min={0}
                  max={100}
                  step={5}
                />
              </div>
            </div>
          ))}

          {mgmtFields.length < 5 && (
            <Button
              type="button"
              variant="outline"
              onClick={addManagementTool}
              className="w-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              Ajouter un outil de gestion
            </Button>
          )}
        </div>
      </Card>

      {/* PROFESSIONAL EXPERIENCES */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold flex items-center gap-2">
            💼 Expériences Professionnelles
          </h3>
          <Badge variant="secondary">{expFields.length}/3</Badge>
        </div>
        <div className="space-y-4">
          {expFields.map((field, index) => (
            <div key={field.id} className="p-4 border border-gray-200 rounded-lg space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium mb-1">Entreprise</label>
                  <Input
                    placeholder="Ex: Restaurant Chez Maman Gabonaise"
                    {...control.register(`experiences.${index}.company`)}
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeExp(index)}
                  className="mt-6 text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Poste</label>
                  <Input
                    placeholder="Ex: Serveur & Gestion de Salle"
                    {...control.register(`experiences.${index}.position`)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Période</label>
                  <Input
                    placeholder="Ex: Étés 2022-2023"
                    {...control.register(`experiences.${index}.period`)}
                  />
                </div>
              </div>

              {/* Skills for this experience */}
              <div>
                <label className="block text-sm font-medium mb-2">3 Compétences clés</label>
                <div className="space-y-2">
                  {watch(`experiences.${index}.skills`)?.map((_skill, skillIdx) => (
                    <div key={skillIdx} className="flex items-end gap-2">
                      <div className="flex-1">
                        <Input
                          placeholder={`Compétence ${skillIdx + 1}`}
                          {...control.register(`experiences.${index}.skills.${skillIdx}.name`)}
                          className="text-sm"
                        />
                      </div>
                      <div className="w-20">
                        <Slider
                          value={[
                            watch(`experiences.${index}.skills.${skillIdx}.percentage`) || 75,
                          ]}
                          onValueChange={(value) =>
                            setValue(
                              `experiences.${index}.skills.${skillIdx}.percentage`,
                              value[0]
                            )
                          }
                          min={0}
                          max={100}
                          step={5}
                        />
                      </div>
                      <span className="text-xs font-medium w-8">
                        {watch(`experiences.${index}.skills.${skillIdx}.percentage`)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Résultat chiffré</label>
                <Input
                  placeholder="Ex: +15% de pourboires"
                  {...control.register(`experiences.${index}.result`)}
                />
              </div>
            </div>
          ))}

          {expFields.length < 3 && (
            <Button
              type="button"
              variant="outline"
              onClick={addExperience}
              className="w-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              Ajouter une expérience
            </Button>
          )}
        </div>
      </Card>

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

export default SkillsStep;
