import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

type Props = {
  allowedRoles: string[];
  children: JSX.Element;
};

const RequireRole: React.FC<Props> = ({ allowedRoles, children }) => {
  const { primaryRole, isLoading } = useAuth();

  if (isLoading) return null;

  if (!primaryRole) return <Navigate to="/auth" replace />;

  if (!allowedRoles.includes(primaryRole)) {
    switch (primaryRole) {
      case "student":
        return <Navigate to="/student/dashboard" replace />;
      case "recruiter":
        return <Navigate to="/recruiter/dashboard" replace />;
      case "school":
        return <Navigate to="/school/dashboard" replace />;
      default:
        return <Navigate to="/" replace />;
    }
  }

  return children;
};

export default RequireRole;
