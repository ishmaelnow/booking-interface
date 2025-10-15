// src/pages/DriversPage.jsx
import React, { useState } from "react";
import { getDriversAvailable } from "../lib/api";

export default function DriversPage() {
  const [res, setRes] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setErr(""); setRes(null); setLoading(true);
    try {
      const data = await getDriversAvailable();
      setRes(data);
    } catch (ex) {
      setErr(ex.message);
    } finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      <h2>Drivers</h2>
      <button onClick={load} disabled={loading}>{loading ? "Loading..." : "Refresh Available Drivers"}</button>
      {err && <p style={{ color: "crimson" }}>{err}</p>}
      {res && (
        <>
          <p style={{ marginTop: 12 }}><b>Count:</b> {Array.isArray(res.available_drivers) ? res.available_drivers.length : "—"}</p>
          <pre style={{ background: "#f7f7f7", padding: 12, borderRadius: 8 }}>
{JSON.stringify(res, null, 2)}
          </pre>
        </>
      )}
    </div>
  );
}
