// src/auth/ProtectedRoute.js
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

export function ProtectedRoute({ roles = ["admin", "driver"], redirectTo, fallback, children }) {
  const { user } = useAuth();
  const location = useLocation();

  // Not logged in: choose login based on roles
  if (!user) {
    const inferred =
      redirectTo ??
      (roles.length === 1 && roles[0] === "admin" ? "/admin/login" : "/driver/login");

    return <Navigate to={inferred} state={{ from: location }} replace />;
  }

  // Logged in but wrong role
  if (roles.length > 0 && !roles.includes(user.role)) {
    return fallback ?? <Navigate to="/" replace />;
  }

  return children;
}

export function RoleGuard({ roles = [], children }) {
  const { user } = useAuth();
  if (!user || (roles.length > 0 && !roles.includes(user.role))) return null;
  return children;
}
