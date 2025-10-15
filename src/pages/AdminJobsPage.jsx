// src/pages/AdminJobsPage.jsx
// Purpose: operator UI for your admin job endpoints.
// - List recent jobs
// - View latest job
// - Complete a job (frees driver + unclaims job)
// - Clear ALL jobs
// - Export CSV (opens download via your /admin/jobs/export)
//
// Uses the same ?token= from env as AdminDriversPage.

import React, { useEffect, useState } from "react";
import {
  adminListJobs,
  adminLatestJob,
  adminCompleteJob,
  adminClearJobs,
  adminExportJobsUrl,
} from "../lib/api";

export default function AdminJobsPage() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [limit, setLimit] = useState(50);
  const [offset, setOffset] = useState(0);
  const [completeId, setCompleteId] = useState("");

  const load = async () => {
    setErr(""); setLoading(true);
    try {
      const data = await adminListJobs(limit, offset); // GET /admin/jobs?token&limit&offset
      setItems(data.items || []);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setLoading(false);
    }
  };

  const doLatest = async () => {
    setErr(""); setLoading(true);
    try {
      const data = await adminLatestJob(); // GET /admin/jobs/latest?token
      setItems(data.item ? [data.item] : []);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setLoading(false);
    }
  };

  const doComplete = async () => {
    setErr("");
    if (!completeId) return;
    setLoading(true);
    try {
      await adminCompleteJob(Number(completeId)); // POST /admin/jobs/{id}/complete?token
      await load();
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setLoading(false);
    }
  };

  const doClear = async () => {
    if (!window.confirm("Delete ALL jobs? This cannot be undone.")) return;
    setErr(""); setLoading(true);
    try {
      await adminClearJobs(); // POST /admin/jobs/clear?token
      setItems([]);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // initial fetch

  const box = { border: "1px solid #eee", padding: 12, borderRadius: 8 };

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gap: 16 }}>
      <h2>Admin — Jobs</h2>

      <section style={{ ...box, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
        <label>
          Limit{" "}
          <input type="number" min="1" max="500" value={limit} onChange={(e)=>setLimit(Number(e.target.value))}/>
        </label>
        <label>
          Offset{" "}
          <input type="number" min="0" value={offset} onChange={(e)=>setOffset(Number(e.target.value))}/>
        </label>
        <button onClick={load} disabled={loading}>Refresh</button>
        <button onClick={doLatest} disabled={loading}>Latest</button>
        <a href={adminExportJobsUrl()} target="_blank" rel="noreferrer">
          <button type="button">Export CSV</button>
        </a>
        <button onClick={doClear} disabled={loading} style={{ marginLeft: "auto", color: "#611a1d", borderColor: "#611a1d" }}>
          Clear ALL Jobs
        </button>
      </section>

      <section style={{ ...box, display: "flex", gap: 8, alignItems: "center" }}>
        <label>
          Complete Job ID{" "}
          <input placeholder="e.g. 123" value={completeId} onChange={(e)=>setCompleteId(e.target.value)} />
        </label>
        <button onClick={doComplete} disabled={loading || !completeId}>Complete</button>
      </section>

      {err && <div style={{ ...box, background: "#fde7e9", color: "#611a1d" }}><b>Error:</b> {err}</div>}

      <section style={box}>
        <h3 style={{ marginTop: 0 }}>Jobs ({items.length})</h3>
        <div style={{ overflowX: "auto" }}>
          <table style={{ borderCollapse: "collapse", width: "100%" }}>
            <thead>
              <tr>
                {["ID","Pickup","Dropoff","Rider","Phone","Fare","Claimed","Driver ID","Driver Name"].map((h)=>(
                  <th key={h} style={{ textAlign: "left", padding: 8, borderBottom: "1px solid #eee" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((j) => (
                <tr key={j.id}>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>{j.id}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>{j.pickup_location}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>{j.dropoff_location}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>{j.rider_name}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>{j.phone_number}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>{j.fare_estimate}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>{String(j.claimed)}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>{j.driver_id ?? "—"}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>{j.driver_name ?? "—"}</td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ padding: 12, color: "#666" }}>No jobs.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
