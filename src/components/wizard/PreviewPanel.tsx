import React from "react";
import { useWizard } from "@/contexts/WizardContext";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

export const PreviewPanel: React.FC = () => {
  const { data } = useWizard();

  return (
    <div className="w-full h-full bg-gradient-to-br from-slate-900 to-slate-800 text-white overflow-y-auto">
      {/* Header/Navigation */}
      <div className="border-b border-slate-700 px-6 py-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center font-bold text-sm">
            {data.hero.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="font-bold">{data.hero.name.split(" ").slice(0, 2).join(" ")}</h3>
            <p className="text-xs text-gray-400">
              {data.hero.description.slice(0, 50)}...
            </p>
          </div>
        </div>
        <div className="flex gap-4 text-sm">
          <button className="text-gray-300 hover:text-white">Présentation</button>
          <button className="text-gray-300 hover:text-white">Compétences</button>
          <button className="text-gray-300 hover:text-white">Documents</button>
          <button className="text-gray-300 hover:text-white">Rendez-vous</button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="px-6 py-12 border-b border-slate-700">
        <div className="grid grid-cols-2 gap-8">
          {/* Left */}
          <div>
            <div className="bg-red-500 text-white rounded-lg px-3 py-1 text-xs w-fit mb-4">
              PorteCV Étudiant Professionnel
            </div>
            <h1 className="text-5xl font-black mb-4 leading-tight">
              {data.hero.name.toUpperCase()}
            </h1>
            <p className="text-gray-300 mb-4">{data.hero.tagline}</p>
            <p className="text-sm text-gray-400 mb-6">{data.hero.description}</p>
            <div className="flex gap-2 mb-4">
              {data.hero.searchTypes.map((type, idx) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  {type}
                </Badge>
              ))}
            </div>
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-xl">🎓</span>
                <div>
                  <p className="font-semibold">{data.hero.skillsCount}+</p>
                  <p className="text-xs text-gray-400">Compétences</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl">📁</span>
                <div>
                  <p className="font-semibold">{data.hero.projectsCount}+</p>
                  <p className="text-xs text-gray-400">Projets</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right - Photo placeholder */}
          <div className="flex justify-end">
            <div className="w-48 h-56 bg-gradient-to-br from-gray-700 to-gray-900 rounded-lg flex items-center justify-center border border-gray-600">
              <div className="text-center">
                <div className="text-6xl mb-2">👤</div>
                <p className="text-xs text-gray-400">Photo</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Section */}
      {data.video?.url && (
        <div className="px-6 py-8 border-b border-slate-700">
          <h2 className="text-2xl font-bold mb-4">Ma Présentation en Vidéo</h2>
          <div className="bg-gradient-to-br from-pink-400 to-pink-600 rounded-lg aspect-video flex items-center justify-center text-white">
            <div className="text-center">
              <div className="text-5xl mb-2">▶</div>
              <p>Vidéo</p>
            </div>
          </div>
        </div>
      )}

      {/* Languages Section */}
      {data.languages.length > 0 && (
        <div className="px-6 py-8 border-b border-slate-700">
          <h2 className="text-2xl font-bold mb-4">Compétences Linguistiques</h2>
          <div className="grid grid-cols-3 gap-4">
            {data.languages.map((lang, idx) => (
              <div
                key={idx}
                className="bg-slate-800 rounded-lg p-4 border border-slate-700"
              >
                <p className="text-2xl mb-2">🌍</p>
                <p className="font-semibold">{lang.code}</p>
                <p className="text-xs text-gray-400">{lang.name}</p>
                <p className="text-xs text-gray-500 mt-2">{lang.level}</p>
                {lang.isNative && (
                  <Badge variant="outline" className="mt-2 text-xs">
                    Natif
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills Section */}
      {(data.skills.officeSuite.length > 0 ||
        data.skills.digitalTools.length > 0) && (
        <div className="px-6 py-8 border-b border-slate-700">
          <h2 className="text-2xl font-bold mb-4">Compétences Digitales</h2>

          {data.skills.officeSuite.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-300 mb-3">
                Suite Office
              </h3>
              <div className="space-y-2">
                {data.skills.officeSuite.map((skill, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <p className="text-xs font-medium w-20">{skill.name}</p>
                    <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-red-400 to-red-600"
                        style={{ width: `${skill.percentage}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-400">{skill.percentage}%</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.skills.digitalTools.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-300 mb-3">
                Outils de Gestion
              </h3>
              <div className="space-y-2">
                {data.skills.digitalTools.map((skill, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <p className="text-xs font-medium w-20">{skill.name}</p>
                    <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-400 to-blue-600"
                        style={{ width: `${skill.percentage}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-400">{skill.percentage}%</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Documents Section - Version améliorée */}
      {data.documents.length > 0 && (
        <div className="px-6 py-8 border-b border-slate-700">
          <h2 className="text-2xl font-bold mb-4 text-white">Documents</h2>
          <div className="grid grid-cols-3 gap-4">
            {data.documents.map((doc, idx) => (
              <div
                key={idx}
                className={`bg-gradient-to-br ${doc.color} rounded-lg p-4 text-white aspect-square flex flex-col justify-between shadow-lg`}
                style={{ textShadow: "0 1px 2px rgba(0,0,0,0.3)" }}
              >
                <div>
                  <p className="font-bold text-sm">{doc.title}</p>
                  <Badge variant="secondary" className="text-xs mt-2 bg-black/30 text-white border-0">
                    {doc.badge}
                  </Badge>
                </div>
                <p className="text-xs text-white/80">{doc.size}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contact Footer */}
      <div className="px-6 py-8 bg-slate-900 border-t border-slate-700">
        <div className="grid grid-cols-3 gap-8">
          <div>
            <h4 className="text-sm font-semibold text-gray-300 mb-3">Navigation</h4>
            <ul className="text-xs text-gray-400 space-y-2">
              <li>Présentation</li>
              <li>Compétences</li>
              <li>Documents</li>
              <li>Rendez-vous</li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-300 mb-3">
              Liens Rapides
            </h4>
            <ul className="text-xs text-gray-400 space-y-2">
              <li>Présentation Vidéo</li>
              <li>Compétences Linguistiques</li>
              <li>Mes Compétences</li>
              <li>Prendre Rendez-vous</li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-300 mb-3">Contact</h4>
            <ul className="text-xs text-gray-400 space-y-2">
              <li>Email: {data.contact.email}</li>
              <li>Tél: {data.contact.phone}</li>
              <li>Lieu: {data.contact.location}</li>
            </ul>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-slate-700 text-center">
          <p className="text-xs text-gray-500">
            © 2026 {data.hero.name}. Tous droits réservés.
          </p>
          <p className="text-xs text-gray-600 mt-1">Créé avec Gabon Talent Connect</p>
        </div>
      </div>
    </div>
  );
};

export default PreviewPanel;