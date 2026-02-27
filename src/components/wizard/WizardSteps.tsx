import React from "react";
import { useWizard } from "@/contexts/WizardContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2 } from "lucide-react";

// STEP 1: Hero
export const Step1Hero: React.FC = () => {
  const { data, updateSection } = useWizard();
  const hero = data.hero;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Section Hero</h2>
        <p className="text-gray-600">Présentez-vous avec impact</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Nom complet *</label>
          <Input
            placeholder="Sergent Lazare Prince"
            value={hero.name}
            onChange={(e) => updateSection("hero", { name: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Titre professionnel *</label>
          <Input
            placeholder="Étudiant en Communication"
            value={hero.title}
            onChange={(e) => updateSection("hero", { title: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Tagline (accroche) *</label>
          <Input
            placeholder="De l'idée au projet, du potentiel à l'opportunité"
            maxLength={120}
            value={hero.tagline}
            onChange={(e) => updateSection("hero", { tagline: e.target.value })}
          />
          <p className="text-xs text-gray-500 mt-1">{hero.tagline.length}/120</p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Description *</label>
          <Textarea
            placeholder="Décrivez vous en quelques lignes..."
            maxLength={300}
            value={hero.description}
            onChange={(e) => updateSection("hero", { description: e.target.value })}
            rows={3}
          />
          <p className="text-xs text-gray-500 mt-1">{hero.description.length}/300</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Nombre de projets</label>
            <Input
              type="number"
              value={hero.projectsCount}
              onChange={(e) =>
                updateSection("hero", { projectsCount: parseInt(e.target.value) })
              }
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Nombre de compétences</label>
            <Input
              type="number"
              value={hero.skillsCount}
              onChange={(e) =>
                updateSection("hero", { skillsCount: parseInt(e.target.value) })
              }
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Types de recherche</label>
          <div className="flex gap-2 flex-wrap mb-2">
            {hero.searchTypes.map((type, idx) => (
              <Badge
                key={idx}
                variant="secondary"
                className="flex items-center gap-1"
              >
                {type}
                <button
                  onClick={() => {
                    const newTypes = hero.searchTypes.filter((_, i) => i !== idx);
                    updateSection("hero", { searchTypes: newTypes });
                  }}
                  className="ml-1 hover:text-red-500"
                >
                  ×
                </button>
              </Badge>
            ))}
          </div>
          <Input
            placeholder="Ex: Mission freelance"
            onKeyPress={(e) => {
              if (e.key === "Enter" && e.currentTarget.value) {
                updateSection("hero", {
                  searchTypes: [
                    ...hero.searchTypes,
                    e.currentTarget.value,
                  ],
                });
                e.currentTarget.value = "";
              }
            }}
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="freelance"
            checked={hero.isFreelance}
            onChange={(e) =>
              updateSection("hero", { isFreelance: e.target.checked })
            }
            className="w-4 h-4"
          />
          <label htmlFor="freelance" className="text-sm font-medium cursor-pointer">
            Recherche une mission freelance
          </label>
        </div>
      </div>
    </div>
  );
};

// STEP 2: Video
export const Step2Video: React.FC = () => {
  const { data, updateSection } = useWizard();
  const video = data.video;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Vidéo de Présentation</h2>
        <p className="text-gray-600">Laissez une première impression vidéo</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">URL YouTube/Vimeo</label>
          <Input
            placeholder="https://www.youtube.com/watch?v=..."
            value={video.url}
            onChange={(e) => updateSection("video", { url: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Titre de la vidéo</label>
          <Input
            placeholder="Ma Présentation en Vidéo"
            value={video.title || ""}
            onChange={(e) => updateSection("video", { title: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Transcription</label>
          <Textarea
            placeholder="Transcrivez votre vidéo (optionnel, utile pour SEO)"
            value={video.transcript}
            onChange={(e) => updateSection("video", { transcript: e.target.value })}
            rows={4}
          />
        </div>
      </div>
    </div>
  );
};

// STEP 3: Languages
export const Step3Languages: React.FC = () => {
  const { data, updateSection } = useWizard();
  const languages = data.languages;

  const addLanguage = () => {
    updateSection("languages", [
      ...languages,
      {
        code: "EN",
        name: "Anglais",
        level: "A1",
        isNative: false,
      },
    ]);
  };

  const updateLanguage = (idx: number, updates: any) => {
    const newLangs = [...languages];
    newLangs[idx] = { ...newLangs[idx], ...updates };
    updateSection("languages", newLangs);
  };

  const deleteLanguage = (idx: number) => {
    updateSection(
      "languages",
      languages.filter((_, i) => i !== idx)
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Compétences Linguistiques</h2>
        <p className="text-gray-600">Listez vos langues (max 5)</p>
      </div>

      <div className="space-y-4">
        {languages.map((lang, idx) => (
          <div key={idx} className="p-4 border border-gray-200 rounded-lg space-y-3">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Code</label>
                    <Input
                      value={lang.code}
                      onChange={(e) => updateLanguage(idx, { code: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Nom</label>
                    <Input
                      value={lang.name}
                      onChange={(e) => updateLanguage(idx, { name: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Niveau</label>
                    <select
                      value={lang.level}
                      onChange={(e) => updateLanguage(idx, { level: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                    >
                      {["A1", "A2", "B1", "B2", "C1", "C2 - Natif"].map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={lang.isNative}
                        onChange={(e) =>
                          updateLanguage(idx, { isNative: e.target.checked })
                        }
                        className="w-4 h-4"
                      />
                      <span className="text-sm">Langue maternelle</span>
                    </label>
                  </div>
                </div>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => deleteLanguage(idx)}
                className="ml-2 text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}

        {languages.length < 5 && (
          <Button
            type="button"
            variant="outline"
            onClick={addLanguage}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            Ajouter une langue
          </Button>
        )}
      </div>
    </div>
  );
};

// STEP 4: Skills
export const Step4Skills: React.FC = () => {
  const { data, updateSection } = useWizard();
  const skills = data.skills;

  const updateSkills = (updates: any) => {
    updateSection("skills", updates);
  };

  const addOfficeSuite = () => {
    updateSkills({
      officeSuite: [
        ...skills.officeSuite,
        { name: "", description: "", percentage: 50 },
      ],
    });
  };

  const updateOfficeSuite = (idx: number, updates: any) => {
    const newSuite = [...skills.officeSuite];
    newSuite[idx] = { ...newSuite[idx], ...updates };
    updateSkills({ officeSuite: newSuite });
  };

  const deleteOfficeSuite = (idx: number) => {
    updateSkills({
      officeSuite: skills.officeSuite.filter((_, i) => i !== idx),
    });
  };

  const addDigitalTool = () => {
    updateSkills({
      digitalTools: [
        ...skills.digitalTools,
        { name: "", description: "", percentage: 50 },
      ],
    });
  };

  const updateDigitalTool = (idx: number, updates: any) => {
    const newTools = [...skills.digitalTools];
    newTools[idx] = { ...newTools[idx], ...updates };
    updateSkills({ digitalTools: newTools });
  };

  const deleteDigitalTool = (idx: number) => {
    updateSkills({
      digitalTools: skills.digitalTools.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Compétences Digitales</h2>
        <p className="text-gray-600">Suite Office et Outils de Gestion</p>
      </div>

      {/* Office Suite */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Suite Office</h3>
        <div className="space-y-3">
          {skills.officeSuite.map((skill, idx) => (
            <div key={idx} className="p-3 border border-gray-200 rounded-lg space-y-2">
              <div className="flex gap-2">
                <Input
                  placeholder="Nom"
                  value={skill.name}
                  onChange={(e) => updateOfficeSuite(idx, { name: e.target.value })}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteOfficeSuite(idx)}
                  className="text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-sm font-medium">Niveau</label>
                  <span className="text-sm font-semibold">{skill.percentage}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={skill.percentage}
                  onChange={(e) =>
                    updateOfficeSuite(idx, { percentage: parseInt(e.target.value) })
                  }
                  className="w-full"
                />
              </div>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={addOfficeSuite}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            Ajouter une compétence Office
          </Button>
        </div>
      </div>

      {/* Digital Tools */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Outils de Gestion</h3>
        <div className="space-y-3">
          {skills.digitalTools.map((skill, idx) => (
            <div key={idx} className="p-3 border border-gray-200 rounded-lg space-y-2">
              <div className="flex gap-2">
                <Input
                  placeholder="Nom de l'outil"
                  value={skill.name}
                  onChange={(e) => updateDigitalTool(idx, { name: e.target.value })}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteDigitalTool(idx)}
                  className="text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-sm font-medium">Maîtrise</label>
                  <span className="text-sm font-semibold">{skill.percentage}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={skill.percentage}
                  onChange={(e) =>
                    updateDigitalTool(idx, { percentage: parseInt(e.target.value) })
                  }
                  className="w-full"
                />
              </div>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={addDigitalTool}
            className="w-full"
          >
            <Plus className="w-4 h-4 mr-2" />
            Ajouter un outil
          </Button>
        </div>
      </div>
    </div>
  );
};

// STEP 5, 6, 7 - Placeholders for brevity (à continuer selon l'espace)
export const Step5Experiences: React.FC = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold">Expériences Professionnelles</h2>
    <p className="text-gray-600">À implémenter (Step 5)</p>
  </div>
);

export const Step6Documents: React.FC = () => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold">Documents Académiques</h2>
    <p className="text-gray-600">À implémenter (Step 6)</p>
  </div>
);

export const Step7Contact: React.FC = () => {
  const { data, updateSection } = useWizard();
  const contact = data.contact;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Contact & Rendez-vous</h2>
        <p className="text-gray-600">Finalisez vos informations de contact</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Email *</label>
          <Input
            type="email"
            value={contact.email}
            onChange={(e) => updateSection("contact", { email: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Téléphone *</label>
          <Input
            type="tel"
            value={contact.phone}
            onChange={(e) => updateSection("contact", { phone: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Localisation *</label>
          <Input
            value={contact.location}
            onChange={(e) => updateSection("contact", { location: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">LinkedIn</label>
          <Input
            placeholder="https://linkedin.com/in/..."
            value={contact.linkedin || ""}
            onChange={(e) => updateSection("contact", { linkedin: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Calendly</label>
          <Input
            placeholder="https://calendly.com/..."
            value={contact.calendlyUrl || ""}
            onChange={(e) =>
              updateSection("contact", { calendlyUrl: e.target.value })
            }
          />
        </div>
      </div>
    </div>
  );
};
