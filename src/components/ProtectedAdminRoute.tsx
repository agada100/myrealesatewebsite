import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

interface Props {
  children: React.ReactElement;
}

const ProtectedAdminRoute: React.FC<Props> = ({ children }) => {
  const { auth } = useAuth();
  if (!auth.isAuthenticated || !auth.isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
};

export default ProtectedAdminRoute;
