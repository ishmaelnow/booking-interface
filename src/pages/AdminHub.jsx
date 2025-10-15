// src/pages/AdminHub.jsx
import React from "react";
import { Link } from "react-router-dom";

/**
 * Minimal landing page for admin-only tools.
 * This page is already wrapped by <AdminDetail> in App.jsx,
 * so it only renders for users with a valid admin token.
 */
export default function AdminHub() {
  return (
    <div className="card" style={{ padding: 16, maxWidth: 720, margin: "0 auto" }}>
      <h2 style={{ marginTop: 0 }}>Admin</h2>
      <p className="muted">Quick links for admin-only tools.</p>

      <ul style={{ lineHeight: 1.8, paddingLeft: 18 }}>
        <li><Link to="/admin/drivers">Admin Drivers</Link></li>
        <li><Link to="/admin/jobs">Admin Jobs</Link></li>
      </ul>

      <p className="muted" style={{ marginTop: 12, fontSize: 12 }}>
        Access is validated via <code>REACT_APP_ADMIN_TOKEN</code> (frontend) and
        <code> ADMIN_TOKEN</code> (backend).
      </p>
    </div>
  );
}
