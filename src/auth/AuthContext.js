// src/auth/AuthContext.js
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const AuthCtx = createContext(null);
const TOKEN_KEY = "fares:token";
const ROLE_KEY  = "fares:role";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [role, setRole]   = useState(null); // "admin" | "driver"

  // Bootstrap from localStorage
  useEffect(() => {
    const t = localStorage.getItem(TOKEN_KEY);
    const r = localStorage.getItem(ROLE_KEY);
    if (t && r) {
      setToken(t);
      setRole(r);
    }
  }, []);

  // Persist
  useEffect(() => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  }, [token]);

  useEffect(() => {
    if (role) localStorage.setItem(ROLE_KEY, role);
    else localStorage.removeItem(ROLE_KEY);
  }, [role]);

  const login = (nextRole, jwt) => {
    setRole(nextRole);
    setToken(jwt);
  };

  const logout = () => {
    setRole(null);
    setToken(null);
  };

  const user = useMemo(() => {
    if (!token || !role) return null;
    return { role, token };
  }, [token, role]);

  return (
    <AuthCtx.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
