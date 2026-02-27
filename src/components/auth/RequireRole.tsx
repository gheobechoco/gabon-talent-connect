import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

type Props = {
  allowedRoles: string[];
  children: JSX.Element;
};

const RequireRole: React.FC<Props> = ({ allowedRoles, children }) => {
  const { primaryRole } = useAuth();

  if (!primaryRole) return <Navigate to="/welcome" replace />;

  if (!allowedRoles.includes(primaryRole)) {
    // Redirect to role-based dashboard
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
