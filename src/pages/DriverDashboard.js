import { useEffect, useState } from "react";
import { getDriverMe, getMyJobs } from "../api/auth";
import { useAuth } from "../auth/AuthContext";

export default function DriverDashboard() {
  const { logout } = useAuth();
  const [me, setMe] = useState(null);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    (async () => {
      const meRes = await getDriverMe();
      setMe(meRes.data);

      const jobsRes = await getMyJobs();
      setJobs(jobsRes.data.items || []);
    })().catch(() => {
      // token expired / invalid → force logout
      logout();
    });
  }, [logout]);

  return (
    <div style={{ maxWidth: 720, margin: "24px auto" }}>
      <h2>Driver Dashboard</h2>
      <button onClick={logout}>Logout</button>

      {me && (
        <div style={{ marginTop: 12 }}>
          <p><b>ID:</b> {me.sub}</p>
          <p><b>Role:</b> {me.role}</p>
          {me.name && <p><b>Name:</b> {me.name}</p>}
        </div>
      )}

      <h3 style={{ marginTop: 24 }}>My Jobs</h3>
      {jobs.length === 0 ? (
        <p>No jobs yet.</p>
      ) : (
        jobs.map((j) => (
          <div key={j.id} style={{ padding: 12, border: "1px solid #ddd", borderRadius: 8, marginBottom: 8 }}>
            <div><b>#{j.id}</b> {j.pickup_location} → {j.dropoff_location}</div>
            <div>Fare: {j.fare_estimate ?? "—"} | Claimed: {String(j.claimed)}</div>
          </div>
        ))
      )}
    </div>
  );
}
