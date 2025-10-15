// src/components/DriverGate.jsx
import React, { useState } from "react";
import { useDriverAccess } from "../hooks/useDriverAccess";

export default function DriverGate({ title = "Driver access required" }) {
  const { verify } = useDriverAccess();
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    setErr("");
    const ok = verify(code);
    if (!ok) setErr("Invalid driver access code");
  };

  return (
    <div className="card" style={{ padding: 16, maxWidth: 560, margin: "0 auto" }}>
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      <p className="muted" style={{ marginTop: 0 }}>
        Enter the driver access code to continue.
      </p>
      <form onSubmit={onSubmit} className="row" style={{ gap: 8 }}>
        <input
          type="password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Driver access code"
          aria-label="Driver access code"
          style={{ minWidth: 280 }}
        />
        <button type="submit" className="btn">Unlock</button>
      </form>
      {err && <p style={{ color: "#b91c1c", marginTop: 8 }}>❌ {err}</p>}
    </div>
  );
}
