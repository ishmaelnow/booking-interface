// src/pages/JobsPage.jsx
import React, { useState } from "react";
import { postJobsClaim, postJobsComplete, getJobStatus } from "../lib/api";

export default function JobsPage() {
  return (
    <div style={{ maxWidth: 720, margin: "0 auto", display: "grid", gap: 24 }}>
      <h2>Jobs</h2>
      <ClaimForm />
      <StatusForm />
      <CompleteForm />
    </div>
  );
}

function ClaimForm() {
  const [jobId, setJobId] = useState("");
  const [driverName, setDriverName] = useState("");
  const [driverEmail, setDriverEmail] = useState("");
  const [res, setRes] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setRes(null); setLoading(true);
    try {
      const data = await postJobsClaim(Number(jobId), driverName, driverEmail || undefined);
      setRes(data);
    } catch (ex) {
      setErr(ex.message);
    } finally { setLoading(false); }
  };

  return (
    <section>
      <h3>Claim Job</h3>
      <form onSubmit={submit} style={{ display: "grid", gap: 8 }}>
        <input type="number" min="1" placeholder="Job ID" value={jobId} onChange={e=>setJobId(e.target.value)} required />
        <input placeholder="Driver name" value={driverName} onChange={e=>setDriverName(e.target.value)} required />
        <input placeholder="Driver email (optional)" value={driverEmail} onChange={e=>setDriverEmail(e.target.value)} />
        <button type="submit" disabled={loading}>{loading ? "Claiming..." : "Claim"}</button>
      </form>
      {err && <p style={{ color: "crimson" }}>{err}</p>}
      {res && (
        <pre style={{ background: "#f7f7f7", padding: 12, borderRadius: 8, marginTop: 8 }}>
{JSON.stringify(res, null, 2)}
        </pre>
      )}
    </section>
  );
}

function StatusForm() {
  const [jobId, setJobId] = useState("");
  const [res, setRes] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setRes(null); setLoading(true);
    try {
      const data = await getJobStatus(Number(jobId));
      setRes(data);
    } catch (ex) {
      setErr(ex.message);
    } finally { setLoading(false); }
  };

  return (
    <section>
      <h3>Job Status</h3>
      <form onSubmit={submit} style={{ display: "grid", gap: 8 }}>
        <input type="number" min="1" placeholder="Job ID" value={jobId} onChange={e=>setJobId(e.target.value)} required />
        <button type="submit" disabled={loading}>{loading ? "Checking..." : "Check Status"}</button>
      </form>
      {err && <p style={{ color: "crimson" }}>{err}</p>}
      {res && (
        <div style={{ marginTop: 8, border: "1px solid #eee", borderRadius: 8, padding: 12 }}>
          <p><b>Status:</b> {res.status}</p>
          <p><b>Pickup:</b> {res.summary?.pickup}</p>
          <p><b>Dropoff:</b> {res.summary?.dropoff}</p>
          <p><b>Fare:</b> {res.fare?.amount} {res.fare?.currency}</p>
          <p><b>Driver:</b> {res.driver?.name || "—"}</p>
          <small>Posted: {res.timestamps?.posted_at || "—"} | Completed: {res.timestamps?.completed_at || "—"}</small>
        </div>
      )}
    </section>
  );
}

function CompleteForm() {
  const [jobId, setJobId] = useState("");
  const [res, setRes] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setRes(null); setLoading(true);
    try {
      const data = await postJobsComplete(Number(jobId));
      setRes(data);
    } catch (ex) {
      setErr(ex.message);
    } finally { setLoading(false); }
  };

  return (
    <section>
      <h3>Complete Job</h3>
      <form onSubmit={submit} style={{ display: "grid", gap: 8 }}>
        <input type="number" min="1" placeholder="Job ID" value={jobId} onChange={e=>setJobId(e.target.value)} required />
        <button type="submit" disabled={loading}>{loading ? "Completing..." : "Complete"}</button>
      </form>
      {err && <p style={{ color: "crimson" }}>{err}</p>}
      {res && <p style={{ marginTop: 8 }}>{res.status}</p>}
    </section>
  );
}
