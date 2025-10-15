import React, { useEffect, useState } from "react";
import { getBookHistory } from "../lib/api";

export default function HistoryPage() {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await getBookHistory(20, 0);
        setItems(data.items || []);
      } catch (ex) {
        setErr(ex.message);
      }
    })();
  }, []);

  return (
    <div className="container">
      <h2>Recent Bookings</h2>
      {err && <p style={{ color: "crimson" }}>{err}</p>}
      {!err && items.length === 0 && <p>No bookings yet.</p>}
      {items.map((b, i) => (
        <div key={i} className="card" style={{ marginBottom: 8 }}>
          <p><b>{b.pickup_location}</b> → <b>{b.dropoff_location}</b></p>
          {"fare_estimate" in b && b.fare_estimate != null && <p>Fare: ${b.fare_estimate}</p>}
          {"claimed" in b && <p>Claimed: {String(b.claimed)}</p>}
          {"id" in b && <small>ID: {b.id}</small>}
        </div>
      ))}
    </div>
  );
}
