// src/components/Layout.jsx
import React from "react";
import { Outlet, NavLink } from "react-router-dom";
import { useAdminAccess } from "../hooks/useAdminAccess";
import { useDriverAccess } from "../hooks/useDriverAccess";

const linkClass = ({ isActive }) =>
  `nav-link${isActive ? " nav-link--active" : ""}`;

export default function Layout() {
  const { status: admin } = useAdminAccess();
  const { status: driver } = useDriverAccess();
  const canDriver = admin === "granted" || driver === "granted";

  return (
    <div className="app-shell">
      <header className="card" style={{ marginBottom: 16 }}>
        <nav className="row" aria-label="Primary">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/book" className={linkClass}>Book Ride</NavLink>
          <NavLink to="/fare" className={linkClass}>Fare Estimate</NavLink>
          <NavLink to="/history" className={linkClass}>History</NavLink>

          {canDriver && (
            <>
              <NavLink to="/work" className={linkClass}>Jobs</NavLink>
              <NavLink to="/driver" className={linkClass}>Drivers</NavLink>
              <NavLink to="/track" className={linkClass}>Track Location</NavLink>
            </>
          )}

          {admin === "granted" && (
            <>
              <span aria-hidden="true" style={{ margin: "0 8px", opacity: 0.5 }}>|</span>
              <NavLink to="/admin" className={linkClass}>Admin</NavLink>
            </>
          )}
        </nav>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}
