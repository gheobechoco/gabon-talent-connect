import React from "react";
import { useNavigate } from "react-router-dom";

const Welcome: React.FC = () => {
  const nav = useNavigate();

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-4">Bienvenue — Choisissez un rôle</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 border rounded">
          <h2 className="text-xl">🎓 Étudiant</h2>
          <p>Créez votre PorteCV certifié gratuitement</p>
          <button
            className="mt-3 btn"
            onClick={() => nav("/register/student")}
          >
            Créer mon PorteCV gratuitement
          </button>
        </div>

        <div className="p-4 border rounded">
          <h2 className="text-xl">🏢 Recruteur</h2>
          <p>Recrutez des talents certifiés</p>
          <button
            className="mt-3 btn"
            onClick={() => nav("/register/recruiter")}
          >
            Accéder à l'espace recruteur
          </button>
        </div>

        <div className="p-4 border rounded">
          <h2 className="text-xl">🏫 École</h2>
          <p>Gérez vos étudiants et certifications</p>
          <button
            className="mt-3 btn"
            onClick={() => nav("/register/school")}
          >
            Demander un accès école
          </button>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
