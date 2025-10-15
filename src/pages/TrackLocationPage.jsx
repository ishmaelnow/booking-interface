// src/pages/TrackLocationPage.jsx
// Purpose:
//  - Show a Leaflet map with your position (marker + accuracy circle)
//  - Send pings to POST /track/location on demand or every N seconds
//  - Optionally poll a read endpoint (GET /live/latest?pin=&role=counterpart) if present
//  - Compute distance & simple ETA between you and counterpart
//
// Notes:
//  - If GET /live/latest is not available, the "Follow Counterpart" button will show a gentle
//    "not available" message and disable itself (no backend change required).

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import { postTrackLocation, getLiveLatest } from "../lib/api";

// Dallas-ish default center before we have GPS
const DEFAULT_CENTER = [32.7767, -96.7970]; // [lat,lng]
const PING_INTERVAL_MS = 5000;   // send my ping every 5s when sharing
const POLL_INTERVAL_MS = 3000;   // poll counterpart every 3s when following
const DEFAULT_SPEED_MPH = 15;    // naive ETA calc baseline

// Haversine (meters) — pure client-side distance
function haversineMeters(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371000; // meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function TrackLocationPage() {
  // -------- form state --------
  const [pin, setPin]   = useState("");        // booking PIN (4-6 digits)
  const [role, setRole] = useState("rider");   // my role
  const [lat, setLat]   = useState("");        // my lat (string input)
  const [lng, setLng]   = useState("");        // my lng (string input)

  // -------- counterpart (other party) --------
  const [other, setOther] = useState(null);    // { lat, lng, timestamp } or null
  const [followOn, setFollowOn] = useState(false);
  const [followErr, setFollowErr] = useState("");

  // -------- ui state --------
  const [status, setStatus] = useState("");
  const [error,  setError]  = useState("");
  const [sharing, setSharing] = useState(false);
  const [busy, setBusy] = useState(false);

  // -------- map refs --------
  const mapRef = useRef(null);
  const myMarkerRef = useRef(null);
  const myAccRef = useRef(null);
  const otherMarkerRef = useRef(null);
  const lineRef = useRef(null);
  const containerRef = useRef(null);

  // -------- map boot --------
  useEffect(() => {
    if (mapRef.current || !containerRef.current) return;

    const map = L.map(containerRef.current, { center: DEFAULT_CENTER, zoom: 13 });
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap",
    }).addTo(map);

    myMarkerRef.current = L.marker(DEFAULT_CENTER, {
      title: "You",
      icon: L.icon({
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        iconAnchor: [12, 41],
      }),
    }).addTo(map);

    myAccRef.current = L.circle(DEFAULT_CENTER, { radius: 0, color: "#4f46e5" }).addTo(map);

    otherMarkerRef.current = L.marker(DEFAULT_CENTER, {
      title: "Counterpart",
      opacity: 0, // hidden until we have data
      icon: L.divIcon({
        className: "other-marker",
        html: '<div style="width:16px;height:16px;border-radius:50%;background:#16a34a;border:2px solid #064e3b;"></div>',
        iconSize: [16,16],
        iconAnchor: [8,8],
      }),
    }).addTo(map);

    lineRef.current = L.polyline([], { color: "#0ea5e9", opacity: 0.6 }).addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update "my" overlays
  function updateMe(latNum, lngNum, accuracy = 0) {
    if (!mapRef.current) return;
    const p = L.latLng(latNum, lngNum);
    myMarkerRef.current?.setLatLng(p);
    myAccRef.current?.setLatLng(p).setRadius(accuracy || 0);
    // do not force recenter on every ping; only when first set
  }

  // Update "other" overlays (and the line)
  function updateOther(latNum, lngNum) {
    if (!mapRef.current) return;
    const p = L.latLng(latNum, lngNum);
    otherMarkerRef.current?.setLatLng(p).setOpacity(1);
    // draw line between points if we also have "me"
    const meLat = Number(lat), meLng = Number(lng);
    if (Number.isFinite(meLat) && Number.isFinite(meLng)) {
      lineRef.current?.setLatLngs([L.latLng(meLat, meLng), p]);
    }
  }

  // -------- my GPS --------
  function useBrowserLocation() {
    setError(""); setStatus("");
    if (!navigator.geolocation) {
      setError("Geolocation is not available in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setLat(String(latitude));
        setLng(String(longitude));
        updateMe(latitude, longitude, accuracy || 0);
        if (mapRef.current) {
          mapRef.current.setView([latitude, longitude], 15, { animate: true });
        }
        setStatus(`GPS fix: ±${Math.round(accuracy || 0)}m`);
      },
      (err) => setError(`Geolocation error: ${err.message || err}`),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );
  }

  // -------- send one ping --------
  async function sendPing() {
    setError(""); setStatus("");
    const pinStr = (pin || "").trim();
    if (!pinStr || !/^\d{4,6}$/.test(pinStr)) {
      setError("Enter a 4–6 digit PIN (from the booking).");
      return false;
    }
    const latNum = Number(lat), lngNum = Number(lng);
    if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
      setError("Latitude/Longitude must be valid numbers.");
      return false;
    }
    try {
      await postTrackLocation({ pin: pinStr, role, lat: latNum, lng: lngNum });
      updateMe(latNum, lngNum);
      setStatus(`Ping sent at ${new Date().toLocaleTimeString()}`);
      return true;
    } catch (ex) {
      setError(ex.message || "Failed to record location");
      return false;
    }
  }

  // -------- start/stop auto-ping --------
  async function toggleSharing() {
    if (sharing) { setSharing(false); return; }
    setBusy(true);
    const ok = await sendPing();
    setBusy(false);
    if (ok) setSharing(true);
  }
  useEffect(() => {
    if (!sharing) return;
    const id = setInterval(() => { void sendPing(); }, PING_INTERVAL_MS);
    return () => clearInterval(id);
  }, [sharing, pin, role, lat, lng]);

  // -------- follow counterpart (poll read endpoint if available) --------
  const counterpartRole = role === "rider" ? "driver" : "rider";
  async function stepFollow() {
    setFollowErr("");
    const pinStr = (pin || "").trim();
    if (!pinStr || !/^\d{4,6}$/.test(pinStr)) {
      setFollowErr("Enter a valid PIN first.");
      return;
    }
    try {
      const rec = await getLiveLatest(pinStr, counterpartRole);
      setOther(rec);
      updateOther(rec.lat, rec.lng);
    } catch (e) {
      if (e?.code === "not-available") {
        setFollowErr("Live read endpoint is not available on the server.");
        setFollowOn(false);
      } else {
        setFollowErr("Failed to fetch counterpart location.");
      }
    }
  }
  useEffect(() => {
    if (!followOn) return;
    // fetch immediately, then poll
    void stepFollow();
    const id = setInterval(() => { void stepFollow(); }, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [followOn, pin, role]);

  // -------- computed distance & ETA --------
  const distMeters = (() => {
    const meLat = Number(lat), meLng = Number(lng);
    if (!other || !Number.isFinite(meLat) || !Number.isFinite(meLng)) return null;
    return haversineMeters(meLat, meLng, other.lat, other.lng);
  })();

  const etaText = (() => {
    if (!distMeters) return "";
    const mph = DEFAULT_SPEED_MPH;            // naive constant
    const mps = mph * 1609.344 / 3600;        // meters per second
    const secs = distMeters / Math.max(mps, 0.1);
    if (secs < 60) return `${Math.round(secs)}s`;
    const min = Math.round(secs / 60);
    return `${min} min`;
  })();

  // -------- render --------
  const box = { border: "1px solid #eee", padding: 12, borderRadius: 8, maxWidth: 980, margin: "0 auto" };
  const errStyle = { color: "#b91c1c" };
  const okStyle  = { color: "#065f46" };
  const muted    = { color: "#666", fontSize: 12 };

  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ textAlign: "center" }}>Track Location</h2>

      <div style={box}>
        {/* Map */}
        <div ref={containerRef} style={{ height: 420, width: "100%", marginBottom: 12 }} />

        {/* Controls */}
        <div style={{ display: "grid", gap: 8 }}>
          <input
            placeholder="PIN (4–6 digits)"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            maxLength={6}
          />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8 }}>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="rider">rider (me)</option>
              <option value="driver">driver (me)</option>
            </select>

            <button type="button" onClick={useBrowserLocation} disabled={busy}>
              Use Browser Location
            </button>

            <button
              type="button"
              onClick={() => setFollowOn(!followOn)}
              disabled={!!followErr}
              title={followErr || ""}
              style={{ background: followOn ? "#bfdbfe" : undefined }}
            >
              {followOn ? "Stop Following Counterpart" : `Follow ${counterpartRole}`}
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto auto", gap: 8 }}>
            <input
              placeholder="My Latitude"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
            />
            <input
              placeholder="My Longitude"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
            />
            <button type="button" onClick={sendPing} disabled={busy}>Send Ping</button>
            <button
              type="button"
              onClick={toggleSharing}
              disabled={busy}
              style={{ background: sharing ? "#f87171" : undefined }}
            >
              {sharing ? "Stop Sharing" : "Start Sharing"}
            </button>
          </div>

          {/* Readouts */}
          {status && <div style={okStyle}>✅ {status}</div>}
          {error && <div style={errStyle}>❌ {error}</div>}
          {followErr && <div style={errStyle}>❌ {followErr}</div>}

          {/* Distance & ETA */}
          {distMeters != null && (
            <div style={{ marginTop: 8 }}>
              <b>Counterpart:</b>{" "}
              {other
                ? `lat ${other.lat.toFixed(6)}, lng ${other.lng.toFixed(6)}`
                : "—"}
              <div style={muted}>
                Distance: {distMeters < 1000
                  ? `${Math.round(distMeters)} m`
                  : `${(distMeters / 1000).toFixed(2)} km`}
                {" · "}
                ETA (at ~{DEFAULT_SPEED_MPH} mph): {etaText || "—"}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
