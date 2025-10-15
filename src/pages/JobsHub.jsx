// src/pages/JobsHub.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function JobsHub() {
  return (
    <div className="card" style={{ padding: 16, maxWidth: 720, margin: "0 auto" }}>
      <h2 style={{ marginTop: 0 }}>Jobs</h2>
      <p className="muted">Quick links for job-related tools.</p>
      <ul style={{ lineHeight: 1.8, paddingLeft: 18 }}>
        <li><Link to="/jobs">Job Actions (claim / complete / status)</Link></li>
        <li><Link to="/history">Recent Bookings</Link></li>
      </ul>
    </div>
  );
}
