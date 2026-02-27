import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { usePortecvForm, PortecvFormData } from '@/components/portecv/usePortecvForm';
import { StepProgressBar } from '@/components/portecv/StepProgressBar';
import { PhotoUpload } from '@/components/portecv/PhotoUpload';
import { SkillsSelector } from '@/components/portecv/SkillsSelector';
import { PortecvLivePreview } from '@/components/portecv/PortecvLivePreview';

const steps = [
  { id: 'personal_info', title: '👤 Identité & Photo', subtitle: 'Donnez une bonne première impression' },
  { id: 'professional_identity', title: '🎯 Identité Professionnelle', subtitle: 'Comment vous présentez-vous?' },
  { id: 'education', title: '🎓 Formation Académique', subtitle: 'Votre parcours scolaire' },
  { id: 'skills', title: '💪 Compétences', subtitle: 'Vos atouts pour les recruteurs' },
  { id: 'experiences', title: '🚀 Expériences & Projets', subtitle: 'Montrez ce que vous savez faire' },
  { id: 'documents', title: '📄 Documents & Certifications', subtitle: 'Téléchargez vos preuves' },
  { id: 'finalization', title: '🎨 Finalisation', subtitle: 'Personnalisez et publiez' }
];

const gabon_cities = ['Libreville', 'Port-Gentil', 'Franceville', 'Oyem', 'Mouila', 'Lambaréné', 'Tchibanga'];
const gabon_schools = ['Université Omar Bongo', 'ENSA', 'ISTS', 'IST Gabon', 'Lycée René Ilanda'];

const PortecvCreateWizard: React.FC = () => {
  const nav = useNavigate();
  const { profile, primaryRole } = useAuth();
  const form = usePortecvForm();
  const [isSaving, setIsSaving] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);

  useEffect(() => {
    // Load draft from localStorage
    const saved = localStorage.getItem('portecv_draft');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        form.setFormData(data);
      } catch (e) {
        console.error('Failed to load draft', e);
      }
    }
  }, []);

  const saveDraft = async () => {
    localStorage.setItem('portecv_draft', JSON.stringify(form.formData));
    // TODO: POST to /api/portecv/draft on backend
  };

  const publishPortecv = async () => {
    setIsSaving(true);
    try {
      const payload = {
        student_id: profile?.id,
        school_id: profile?.id, // TODO: get actual school_id
        ...form.formData
      };

      const res = await fetch('http://localhost:4000/api/portecv', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': primaryRole || 'anonymous',
          'x-user-id': profile?.id || ''
        },
        body: JSON.stringify(payload)
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error);

      localStorage.removeItem('portecv_draft');
      nav(`/student/portecv/preview/${json.id}`);
    } catch (err: any) {
      alert('Erreur lors de la publication: ' + err.message);
    } finally {
      setIsSaving(false);
      setShowPublishModal(false);
    }
  };

  const isStep = (stepNum: number) => form.step === stepNum;
  const allFieldsRequired = (fields: (keyof PortecvFormData)[]) =>
    fields.every(f => form.formData[f]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar with save draft button */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-40">
        <h1 className="text-2xl font-bold">Créer mon PorteCV Premium</h1>
        <button
          onClick={saveDraft}
          className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
        >
          💾 Enregistrer brouillon
        </button>
      </div>

      {/* Main layout: 60% form, 40% preview */}
      <div className="flex gap-6 p-6 max-w-7xl mx-auto pb-32">
        {/* Left panel - Form */}
        <div className="flex-1">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold mb-2">{steps[form.step].title}</h2>
            <p className="text-gray-600 mb-6">{steps[form.step].subtitle}</p>

            {/* Step 1: Personal Info */}
            {isStep(0) && (
              <div className="space-y-4">
                <PhotoUpload
                  value={form.formData.profile_photo}
                  onChange={(val) => form.updateField('profile_photo', val)}
                />
                <div>
                  <label className="block text-sm font-medium mb-1">Prénom *</label>
                  <input
                    type="text"
                    value={form.formData.first_name || ''}
                    onChange={(e) => form.updateField('first_name', e.target.value)}
                    placeholder="Gheof"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Nom *</label>
                  <input
                    type="text"
                    value={form.formData.last_name || ''}
                    onChange={(e) => form.updateField('last_name', e.target.value)}
                    placeholder="Mouelet"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Email académique *</label>
                  <input
                    type="email"
                    value={form.formData.academic_email || ''}
                    onChange={(e) => form.updateField('academic_email', e.target.value)}
                    placeholder="prenom.nom@ecole-gabon.ga"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Téléphone/WhatsApp *</label>
                  <input
                    type="tel"
                    value={form.formData.phone || ''}
                    onChange={(e) => form.updateField('phone', e.target.value)}
                    placeholder="+241 XX XX XX XX"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Ville au Gabon *</label>
                  <select
                    value={form.formData.location || ''}
                    onChange={(e) => form.updateField('location', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  >
                    <option value="">Sélectionnez une ville</option>
                    {gabon_cities.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Step 2: Professional Identity */}
            {isStep(1) && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Titre professionnel *</label>
                  <input
                    type="text"
                    value={form.formData.professional_title || ''}
                    onChange={(e) => form.updateField('professional_title', e.target.value)}
                    placeholder="Ex: Étudiant en Informatique"
                    maxLength={80}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Phrase d'accroche *</label>
                  <textarea
                    value={form.formData.professional_tagline || ''}
                    onChange={(e) => form.updateField('professional_tagline', e.target.value)}
                    placeholder="Ex: Passionné par le développement web"
                    maxLength={120}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                  <p className="text-xs text-gray-500 mt-1">{form.formData.professional_tagline?.length || 0}/120</p>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Disponibilité *</label>
                  <select
                    value={form.formData.availability_status || ''}
                    onChange={(e) => form.updateField('availability_status', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  >
                    <option value="">Sélectionnez</option>
                    <option value="available">✅ Disponible immédiatement</option>
                    <option value="soon">⏳ Disponible sous 1 mois</option>
                    <option value="searching">🔍 En recherche active</option>
                    <option value="internship">🎓 Recherche stage uniquement</option>
                  </select>
                </div>
                {form.formData.availability_status === 'soon' && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Date de disponibilité</label>
                    <input
                      type="date"
                      value={form.formData.availability_date || ''}
                      onChange={(e) => form.updateField('availability_date', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Education */}
            {isStep(2) && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Établissement *</label>
                  <select
                    value={form.formData.school || ''}
                    onChange={(e) => form.updateField('school', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  >
                    <option value="">Sélectionnez votre école</option>
                    {gabon_schools.map(school => (
                      <option key={school} value={school}>{school}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Niveau d'étude *</label>
                  <select
                    value={form.formData.education_level || ''}
                    onChange={(e) => form.updateField('education_level', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  >
                    <option value="">Sélectionnez</option>
                    <option value="bac">BAC</option>
                    <option value="bac1">BAC+1 (Licence 1)</option>
                    <option value="bac2">BAC+2 (Licence 2)</option>
                    <option value="bac3">BAC+3 (Licence)</option>
                    <option value="bac4">BAC+4 (Master 1)</option>
                    <option value="bac5">BAC+5 (Master)</option>
                    <option value="doctorat">Doctorat</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Diplôme en cours *</label>
                  <input
                    type="text"
                    value={form.formData.diploma || ''}
                    onChange={(e) => form.updateField('diploma', e.target.value)}
                    placeholder="Ex: Licence en Informatique"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Spécialisation</label>
                  <input
                    type="text"
                    value={form.formData.specialization || ''}
                    onChange={(e) => form.updateField('specialization', e.target.value)}
                    placeholder="Ex: Développement Web"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Date de début *</label>
                    <input
                      type="date"
                      value={form.formData.education_period?.from || ''}
                      onChange={(e) => form.updateField('education_period', {
                        ...form.formData.education_period,
                        from: e.target.value
                      })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Date de fin prévue *</label>
                    <input
                      type="date"
                      value={form.formData.education_period?.to || ''}
                      onChange={(e) => form.updateField('education_period', {
                        ...form.formData.education_period,
                        to: e.target.value
                      })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.formData.currently_studying !== false}
                    onChange={(e) => form.updateField('currently_studying', e.target.checked)}
                  />
                  <span className="text-sm">En cours d'étude</span>
                </label>
              </div>
            )}

            {/* Step 4: Skills */}
            {isStep(3) && (
              <div className="space-y-4">
                <SkillsSelector
                  skills={form.formData.technical_skills}
                  onChange={(val) => form.updateField('technical_skills', val)}
                />
                <div>
                  <label className="block text-sm font-medium mb-2">Langues *</label>
                  <div className="space-y-2">
                    <div className="p-3 border border-gray-200 rounded bg-gray-50">
                      <p className="text-sm">🇬🇦 Français - <span className="font-medium">Natif (C2)</span></p>
                    </div>
                    <button type="button" className="text-sm text-blue-600 hover:underline">
                      + Ajouter une langue
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Experiences */}
            {isStep(4) && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Expériences professionnelles</label>
                  <button type="button" className="text-sm text-blue-600 hover:underline">
                    + Ajouter une expérience
                  </button>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Projets académiques</label>
                  <button type="button" className="text-sm text-blue-600 hover:underline">
                    + Ajouter un projet
                  </button>
                </div>
              </div>
            )}

            {/* Step 6: Documents */}
            {isStep(5) && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">CV (PDF) *</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <p className="text-sm text-gray-600">Glissez-déposez votre CV ou cliquez</p>
                    <p className="text-xs text-gray-500">PDF ou DOCX (max 5MB)</p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Certifications & Diplômes</label>
                  <button type="button" className="text-sm text-blue-600 hover:underline">
                    + Ajouter une certification
                  </button>
                </div>
              </div>
            )}

            {/* Step 7: Finalization */}
            {isStep(6) && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Thème visuel *</label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { id: 'classic', name: 'Classique', color: '#1a56db' },
                      { id: 'modern', name: 'Moderne', color: '#046c4e' },
                      { id: 'minimal', name: 'Minimaliste', color: '#1f2937' },
                      { id: 'african', name: 'Afrique', color: '#dc2626' }
                    ].map(theme => (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => form.updateField('portecv_theme', theme.id)}
                        className={`p-3 border-2 rounded-lg text-sm font-medium transition ${
                          form.formData.portecv_theme === theme.id
                            ? 'border-blue-600 bg-blue-50'
                            : 'border-gray-300'
                        }`}
                      >
                        <div className="w-8 h-8 rounded mb-2" style={{ backgroundColor: theme.color }}></div>
                        {theme.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Visibilité *</label>
                  <div className="space-y-2">
                    {[
                      { value: 'public', label: '🌍 Public', desc: 'Visible par tous' },
                      { value: 'school_only', label: '🏫 École uniquement', desc: 'Seulement votre école' },
                      { value: 'private_link', label: '🔗 Lien privé', desc: 'Uniquement en partageant le lien' }
                    ].map(opt => (
                      <label key={opt.value} className="flex items-start gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                        <input
                          type="radio"
                          name="visibility"
                          value={opt.value}
                          checked={form.formData.visibility === opt.value}
                          onChange={(e) => form.updateField('visibility', e.target.value)}
                          className="mt-1"
                        />
                        <div>
                          <p className="font-medium text-sm">{opt.label}</p>
                          <p className="text-xs text-gray-600">{opt.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Préférences de contact *</label>
                  <div className="space-y-2">
                    {[
                      { value: 'calendly', label: '📅 Calendly', desc: 'Prise de rendez-vous direct' },
                      { value: 'contact_form', label: '📝 Formulaire', desc: 'Les recruteurs envoient un message' },
                      { value: 'email_only', label: '✉️ Email', desc: 'Seulement par email' }
                    ].map(opt => (
                      <label key={opt.value} className="flex items-start gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                        <input
                          type="radio"
                          name="contact"
                          value={opt.value}
                          checked={form.formData.contact_preferences === opt.value}
                          onChange={(e) => form.updateField('contact_preferences', e.target.value)}
                          className="mt-1"
                        />
                        <div>
                          <p className="font-medium text-sm">{opt.label}</p>
                          <p className="text-xs text-gray-600">{opt.desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right panel - Live preview */}
        <div className="w-96 sticky top-24">
          <PortecvLivePreview formData={form.formData} theme={form.formData.portecv_theme} />
        </div>
      </div>

      {/* Bottom navigation bar */}
      <StepProgressBar
        currentStep={form.step}
        totalSteps={steps.length}
        onStepClick={(s) => form.goToStep(s)}
        clickableSteps={true}
      />

      {/* Bottom action buttons */}
      <div className="fixed bottom-24 left-0 right-0 bg-white border-t border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <button
            onClick={() => form.prevStep()}
            disabled={form.step === 0}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-800 hover:bg-gray-100 disabled:opacity-50"
          >
            ← Retour
          </button>

          {form.step < steps.length - 1 ? (
            <button
              onClick={() => form.nextStep()}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Continuer →
            </button>
          ) : (
            <button
              onClick={() => setShowPublishModal(true)}
              disabled={isSaving}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
            >
              {isSaving ? 'Publication...' : '🚀 Publier mon PorteCV'}
            </button>
          )}
        </div>
      </div>

      {/* Publish confirmation modal */}
      {showPublishModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md">
            <h2 className="text-2xl font-bold mb-4">Prêt à publier ?</h2>
            <p className="text-gray-600 mb-6">
              Votre PorteCV sera visible par les recruteurs et votre école. Vous pourrez toujours le modifier après.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowPublishModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
              >
                Annuler
              </button>
              <button
                onClick={publishPortecv}
                disabled={isSaving}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {isSaving ? 'Publication...' : '✓ Publier'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PortecvCreateWizard;
