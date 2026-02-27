import React from "react";
import { useNavigate } from "react-router-dom";

const RegisterRecruiter: React.FC = () => {
  const nav = useNavigate();

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Inscription Recruteur</h1>
      <p className="mb-4">(Placeholder) Formulaire d'inscription recruteur à implémenter.</p>
      <button className="btn" onClick={() => nav("/auth")}>Aller à /auth</button>
    </div>
  );
};

export default RegisterRecruiter;
