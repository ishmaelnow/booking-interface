// src/pages/DriverHub.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function DriverHub() {
  return (
    <div className="card" style={{ padding: 16, maxWidth: 720, margin: "0 auto" }}>
      <h2 style={{ marginTop: 0 }}>Drivers</h2>
      <p className="muted">Quick links for driver-related tools.</p>
      <ul style={{ lineHeight: 1.8, paddingLeft: 18 }}>
        <li><Link to="/drivers">Available Drivers</Link></li>
        <li><Link to="/track">Track Location (send pings)</Link></li>
      </ul>
    </div>
  );
}
