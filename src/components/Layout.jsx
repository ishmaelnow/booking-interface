// src/components/Layout.jsx
import React from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div>
      <nav style={{ display: "flex", gap: 12, padding: 12, borderBottom: "1px solid #eee" }}>
        <Link to="/">Home</Link>
        <Link to="/book">Book Ride</Link>
        <Link to="/fare">Fare Estimate</Link>
        <Link to="/history">History</Link>
        <Link to="/jobs">Jobs</Link>
        <Link to="/drivers">Drivers</Link>
        <Link to="/track">Track Location</Link>
        <span style={{ margin: "0 8px" }}>|</span>

        {/* Auth-related links */}
        {!user && (
          <>
            <Link to="/driver/login">Driver Login</Link>
            <Link to="/admin/login">Admin Login</Link>
          </>
        )}
        {user?.role === "driver" && <Link to="/driver">My Driver Hub</Link>}
        {user?.role === "admin" && <Link to="/admin">Admin Hub</Link>}

        {user && (
          <button onClick={onLogout} style={{ marginLeft: "auto" }}>
            Logout ({user.role})
          </button>
        )}
      </nav>

      <main style={{ padding: 16 }}>
        <Outlet />
      </main>
    </div>
  );
}
