import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import PageSkeleton from "@/components/PageSkeleton";

type Props = {
  allowedRoles: string[];
  children: JSX.Element;
};

const RequireRole: React.FC<Props> = ({ allowedRoles, children }) => {
  const { primaryRole, isLoading } = useAuth();

  if (isLoading) return <PageSkeleton withHeader />;

  if (!primaryRole) return <Navigate to="/auth" replace />;

  if (!allowedRoles.includes(primaryRole)) {
    switch (primaryRole) {
      case "student":
        return <Navigate to="/student/dashboard" replace />;
      case "recruiter":
        return <Navigate to="/recruiter/dashboard" replace />;
      case "school":
        return <Navigate to="/espace-ecole" replace />;
      default:
        return <Navigate to="/" replace />;
    }
  }

  return children;
};

export default RequireRole;
