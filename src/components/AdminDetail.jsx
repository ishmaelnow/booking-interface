// src/components/AdminDetail.jsx
import React from "react";
import { useAdminAccess } from "../hooks/useAdminAccess";

export default function AdminDetail({ children }) {
  const { status, error } = useAdminAccess();

  if (status === "checking") {
    return (
      <div className="card" style={{ padding: 16 }}>
        <span className="spin" /> Checking admin access…
      </div>
    );
  }

  if (status === "denied") {
    return (
      <div className="card" style={{ padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Admin access required</h3>
        <p style={{ color: "#b91c1c" }}>❌ {error || "Access denied"}</p>
        <p className="muted" style={{ marginTop: 8 }}>
          Ensure <code>ADMIN_TOKEN</code> is configured on the backend and
          <code>REACT_APP_ADMIN_TOKEN</code> is set in your frontend <code>.env</code>, then restart.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
