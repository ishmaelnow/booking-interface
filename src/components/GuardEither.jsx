// src/components/GuardEither.jsx
import React from "react";
import { useAdminAccess } from "../hooks/useAdminAccess";
import { useDriverAccess } from "../hooks/useDriverAccess";
import DriverGate from "./DriverGate";

export default function GuardEither({ children }) {
  const { status: admin } = useAdminAccess();   // 'checking' | 'granted' | 'denied'
  const { status: driver } = useDriverAccess(); // 'checking' | 'granted' | 'denied'

  // If either is checking, show a small wait
  if (admin === "checking") {
    return (
      <div className="card" style={{ padding: 16 }}>
        <span className="spin" /> Checking access…
      </div>
    );
  }

  if (admin === "granted" || driver === "granted") {
    return <>{children}</>;
  }

  // Neither granted: show driver gate
  return <DriverGate />;
}
