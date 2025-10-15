// src/pages/AdminDriversPage.jsx
// Purpose: operator UI for your existing admin driver endpoints.
// - List all drivers
// - Seed new drivers (JSON array per your SeedDriver schema)
// - Reset ALL drivers to is_available=true
// - Toggle a single driver's availability
//
// Security: reads REACT_APP_ADMIN_TOKEN and passes it as ?token=... (backend validates).
// Nothing is hardcoded; base URL comes from REACT_APP_API_BASE_URL.

import React, { useEffect, useState } from "react";
import {
  adminListDrivers,
  adminSeedDrivers,
  adminResetAvailability,
  adminSetAvailability,
} from "../lib/api";

export default function AdminDriversPage() {
  // ---- local UI state ----
  const [items, setItems] = useState([]);            // driver rows
  const [loading, setLoading] = useState(false);     // busy flag for actions
  const [err, setErr] = useState("");                // error message
  const [seedText, setSeedText] = useState(          // JSON seed editor (defaults to 3 drivers)
    JSON.stringify(
      [
        {
          "name": "Alice Tester",
          "vehicle": "Toyota Camry",
          "plate": "NYC-111",
          "email": "alice@example.com",
          "is_available": true,
          "lng": -96.80,
          "lat": 32.78
        },
        {
          "name": "Bob Driver",
          "vehicle": "Honda Odyssey",
          "plate": "NYC-222",
          "email": "bob@example.com",
          "is_available": true,
          "lng": -96.79,
          "lat": 32.77
        },
        {
          "name": "Chloe Wheels",
          "vehicle": "Chevy Suburban",
          "plate": "NYC-333",
          "email": "chloe@example.com",
          "is_available": false
        }
      ],
      null,
      2
    )
  );

  // ---- helpers ----
  const load = async () => {
    setErr("");
    setLoading(true);
    try {
      const data = await adminListDrivers(); // GET /admin/drivers?token=...
      setItems(data.items || []);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setLoading(false);
    }
  };

  const runSeed = async () => {
    setErr("");
    setLoading(true);
    try {
      // Parse the textarea into an array that matches SeedDriver[]
      const payload = JSON.parse(seedText);
      if (!Array.isArray(payload)) throw new Error("Seed payload must be an array");
      await adminSeedDrivers(payload); // POST /admin/drivers/seed?token=...
      await load();                    // refresh table
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setLoading(false);
    }
  };

  const runReset = async () => {
    setErr("");
    setLoading(true);
    try {
      await adminResetAvailability();  // POST /admin/drivers/reset?token=...
      await load();
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleAvailability = async (id, current) => {
    setErr("");
    setLoading(true);
    try {
      await adminSetAvailability(id, !current); // POST /admin/drivers/{id}/availability?available=...
      await load();
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setLoading(false);
    }
  };

  // load once on mount
  useEffect(() => {
    load();
  }, []);

  // ---- render ----
  const box = { border: "1px solid #eee", padding: 12, borderRadius: 8 };

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", display: "grid", gap: 16 }}>
      <h2>Admin — Drivers</h2>

      {/* seed form */}
      <section style={{ ...box, display: "grid", gap: 8 }}>
        <h3>Seed Drivers (upsert by email)</h3>
        <p style={{ margin: 0 }}>
          Paste/edit a JSON array of drivers per your backend schema:
          <code>{` { name, vehicle, plate, email, is_available, [lng, lat] } `}</code>
        </p>
        <textarea
          value={seedText}
          onChange={(e) => setSeedText(e.target.value)}
          rows={12}
          style={{ width: "100%", fontFamily: "monospace" }}
          disabled={loading}
        />
        <button onClick={runSeed} disabled={loading}>Seed / Upsert</button>
        <button onClick={runReset} disabled={loading} style={{ marginLeft: 8 }}>
          Reset ALL to available=true
        </button>
      </section>

      {/* error banner */}
      {err && (
        <div style={{ ...box, background: "#fde7e9", color: "#611a1d" }}>
          <b>Error:</b> {err}
        </div>
      )}

      {/* drivers table */}
      <section style={box}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0 }}>Drivers ({items.length})</h3>
          <button onClick={load} disabled={loading}>Refresh</button>
        </div>

        <div style={{ overflowX: "auto", marginTop: 8 }}>
          <table style={{ borderCollapse: "collapse", width: "100%" }}>
            <thead>
              <tr>
                {["ID", "Name", "Vehicle", "Plate", "Email", "Available", "Actions"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: 8, borderBottom: "1px solid #eee" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((d) => (
                <tr key={d.id}>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>{d.id}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>{d.name}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>{d.vehicle}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>{d.plate}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>{d.email}</td>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>
                    {String(d.is_available)}
                  </td>
                  <td style={{ padding: 8, borderBottom: "1px solid #f4f4f4" }}>
                    <button onClick={() => toggleAvailability(d.id, d.is_available)} disabled={loading}>
                      Set {d.is_available ? "Unavailable" : "Available"}
                    </button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ padding: 12, color: "#666" }}>No drivers found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
