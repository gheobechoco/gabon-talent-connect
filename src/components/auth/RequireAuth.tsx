import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import PageSkeleton from "@/components/PageSkeleton";

const RequireAuth: React.FC<{ children: JSX.Element }> = ({ children }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <PageSkeleton withHeader />;

  if (!user) {
    // Après connexion, retour à la page demandée (ex. un lien de paiement reçu par e-mail)
    const back = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/auth?redirect=${back}`} state={{ from: location }} replace />;
  }

  return children;
};

export default RequireAuth;
