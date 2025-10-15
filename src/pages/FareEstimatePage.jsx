// src/pages/FareEstimatePage.jsx
// Purpose:
//  - Call GET /fare/preview?miles=... (your backend expects miles here)
//  - Optional "explain" toggle
//  - Defensive: block negative/zero miles; inline errors

import React, { useState } from "react";
import { getFarePreview } from "../lib/api";

export default function FareEstimatePage() {
  const [miles, setMiles] = useState("");
  const [explain, setExplain] = useState(true);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const milesErr =
    miles === ""
      ? "Enter miles"
      : Number(miles) > 0
      ? ""
      : "Miles must be a positive number";

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setResult(null);
    if (milesErr) {
      setErr(milesErr);
      return;
    }
    setLoading(true);
    try {
      const res = await getFarePreview(Number(miles), explain);
      setResult(res);
    } catch (ex) {
      setErr(ex?.message || "Failed to get fare preview");
    } finally {
      setLoading(false);
    }
  };

  const box = { border: "1px solid #eee", padding: 12, borderRadius: 8 };
  const fieldErr = { color: "#a4000f", fontSize: 12, marginTop: 4 };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <h2>Fare Preview (by miles)</h2>
      <form onSubmit={submit} style={{ display: "grid", gap: 8 }}>
        <div>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Miles, e.g., 12.5"
            value={miles}
            onChange={(e) => setMiles(e.target.value)}
            disabled={loading}
            style={{ width: "100%" }}
          />
          {milesErr && <div style={fieldErr}>{milesErr}</div>}
        </div>

        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input
            type="checkbox"
            checked={explain}
            onChange={(e) => setExplain(e.target.checked)}
            disabled={loading}
          />
          Include short explanation
        </label>

        <button type="submit" disabled={loading || !!milesErr}>
          {loading ? "Estimating…" : "Estimate"}
        </button>
      </form>

      {err && <div style={{ ...box, marginTop: 12, background: "#fde7e9", color: "#611a1d" }}><b>Error:</b> {err}</div>}

      {result && !loading && (
        <div style={{ ...box, marginTop: 12 }}>
          <p><b>input_miles:</b> {Number(result.input_miles).toFixed(2)}</p>
          <p><b>fare_estimate:</b> ${result.fare_estimate}</p>
          {result.fare_explanation && <p>{result.fare_explanation}</p>}
        </div>
      )}
    </div>
  );
}
