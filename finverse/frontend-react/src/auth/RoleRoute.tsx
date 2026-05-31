import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { getDefaultRoute, normalizeRole, type AppRole } from "./roleAccess";

export function RoleRoute({ allow, children }: { allow: AppRole[]; children: React.ReactNode }) {
  const { user } = useAuth();
  const role = normalizeRole(user?.role);
  if (!allow.includes(role)) {
    return <Navigate to={getDefaultRoute(role)} replace />;
  }
  return <>{children}</>;
}
