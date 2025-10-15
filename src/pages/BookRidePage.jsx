// src/pages/BookRidePage.jsx
// Adds: user-friendly phone input with live formatting and strict validation.
// Sends digits-only to backend, while displaying a pretty US format for the user.

import React, { useEffect, useMemo, useRef, useState } from "react";
import { postBookRide } from "../lib/api";

// ---------------- Address + Phone helpers ----------------
const STATE_ABBR = new Set([
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT",
  "NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC"
]);

function validateAddress(s) {
  const v = (s || "").trim();
  if (v.length < 6) return "Enter a full street address with city and state.";
  if (!v.includes(",")) return "Add a city/state, e.g., \", Dallas, TX\"";
  const tail = v.split(",").pop().trim();
  const m = /^([A-Za-z]{2})(\s*\d{5})?$/.exec(tail);
  if (!m) return "End with state code, e.g., \"..., Dallas, TX\"";
  const abbr = m[1].toUpperCase();
  if (!STATE_ABBR.has(abbr)) return `Unknown state code: "${abbr}"`;
  return "";
}

// ---- Phone formatting/validation ----
// Keep a digits-only shadow value. Display a formatted string for US numbers.
function digitsOnly(s) {
  return (s || "").replace(/\D+/g, "").slice(0, 15); // hard cap 15 digits
}
function formatUS(d) {
  // Accept leading country code 1
  if (d.length === 11 && d.startsWith("1")) d = d.slice(1);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `(${d.slice(0,3)}) ${d.slice(3)}`;
  return `(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6,10)}${d.length>10 ? " "+d.slice(10) : ""}`;
}
function validatePhoneDigits(d) {
  if (!d) return "Phone is required";
  if (d.length < 10) return "Enter at least 10 digits";
  if (d.length > 15) return "Too many digits";
  return "";
}

// ------------ Time helpers (same as previous) ------------
function localToIsoWithTZ(localStr) {
  if (!localStr) return "";
  const [datePart, timePart] = localStr.split("T");
  if (!datePart || !timePart) return "";
  const [y, m, d] = datePart.split("-").map(Number);
  const [hh, mm] = timePart.split(":").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0);
  const pad = (n) => String(n).padStart(2, "0");
  const yyyy = dt.getFullYear(), MM = pad(dt.getMonth()+1), DD = pad(dt.getDate());
  const HH = pad(dt.getHours()), Min = pad(dt.getMinutes()), SS = "00";
  const minutesOffset = -dt.getTimezoneOffset(); // minutes ahead of UTC
  const sign = minutesOffset >= 0 ? "+" : "-";
  const abs = Math.abs(minutesOffset);
  const offH = pad(Math.floor(abs/60)), offM = pad(abs%60);
  return `${yyyy}-${MM}-${DD}T${HH}:${Min}:${SS}${sign}${offH}:${offM}`;
}
function prettyLocalLabel(localStr) {
  if (!localStr) return "";
  const [datePart, timePart] = localStr.split("T");
  if (!datePart || !timePart) return localStr;
  const [y, m, d] = datePart.split("-").map(Number);
  const [hh, mm] = timePart.split(":").map(Number);
  const dt = new Date(y, (m || 1)-1, d || 1, hh || 0, mm || 0, 0);
  return dt.toLocaleString(undefined, {
    weekday: "short", year: "numeric", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit",
  });
}

// ---------------- Component ----------------
export default function BookRidePage() {
  const [form, setForm] = useState({
    task: "create_booking",
    pickup_location: "",
    dropoff_location: "",
    rider_name: "",
    // phone_number will be set on submit from phoneDigits
    ride_time: "",
  });

  // friendly local datetime
  const [rideTimeLocal, setRideTimeLocal] = useState("");

  // phone managed as digits + pretty display
  const [phoneDigits, setPhoneDigits] = useState(""); // canonical
  const phonePretty = formatUS(phoneDigits);          // what the user sees

  const [result, setResult] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  // derived validation
  const errors = useMemo(() => ({
    pickup_location: validateAddress(form.pickup_location),
    dropoff_location: validateAddress(form.dropoff_location),
    rider_name: (form.rider_name || "").trim() ? "" : "Name is required",
    ride_time: rideTimeLocal ? "" : "Time is required",
    phone_number: validatePhoneDigits(phoneDigits),
  }), [form, rideTimeLocal, phoneDigits]);

  const hasErrors = Object.values(errors).some(Boolean);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // phone handlers (type/paste)
  const onPhoneChange = (e) => setPhoneDigits(digitsOnly(e.target.value));
  const onPhonePaste = (e) => {
    const t = e.clipboardData?.getData("text") ?? "";
    const d = digitsOnly(t);
    if (d) {
      e.preventDefault();
      setPhoneDigits(d);
    }
  };

  // datetime presets
  const bumpMinutes = (mins) => {
    const base = rideTimeLocal ? new Date(rideTimeLocal.replace("T"," ") + ":00") : new Date();
    base.setMinutes(base.getMinutes() + mins);
    const pad = (n) => String(n).padStart(2, "0");
    const y = base.getFullYear(), m = pad(base.getMonth()+1), d = pad(base.getDate());
    const hh = pad(base.getHours()), mm = pad(base.getMinutes());
    setRideTimeLocal(`${y}-${m}-${d}T${hh}:${mm}`);
  };
  const setNow = () => bumpMinutes(0);

  // a11y live
  const liveRef = useRef(null);
  useEffect(() => { if (liveRef.current) liveRef.current.focus(); }, [loading, err, result, hasErrors]);

  const submit = async (e) => {
    e.preventDefault();
    setErr(""); setResult(null);
    if (hasErrors) { setErr("Please fix the highlighted fields."); return; }
    const payload = {
      ...form,
      phone_number: phoneDigits,                   // send digits-only
      ride_time: localToIsoWithTZ(rideTimeLocal), // ISO with TZ
    };
    setLoading(true);
    try {
      const res = await postBookRide(payload);
      setResult(res);
    } catch (ex) {
      setErr(ex?.message || "Failed to create booking");
    } finally {
      setLoading(false);
    }
  };

  // styles
  const box = { border: "1px solid #eee", padding: 12, borderRadius: 8 };
  const help = { color: "#666", fontSize: 12 };
  const fieldErr = { color: "#a4000f", fontSize: 12, marginTop: 4 };
  const banner = (bg, color = "#111") => ({
    padding: "10px 12px", borderRadius: 8, background: bg, color,
    border: "1px solid rgba(0,0,0,0.05)", marginTop: 12,
  });

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <h2>Book Ride</h2>

      {/* a11y live */}
      <div
        ref={liveRef}
        role="status"
        aria-live="polite"
        tabIndex={-1}
        style={{ position: "absolute", left: -9999, width: 1, height: 1, overflow: "hidden" }}
      >
        {loading ? "Processing your booking…" : err ? `Error: ${err}` : result ? "Booking created" : hasErrors ? "Form has errors" : ""}
      </div>

      <form onSubmit={submit} style={{ display: "grid", gap: 10 }}>
        {/* Pickup */}
        <div>
          <input
            name="pickup_location"
            placeholder="Pickup (e.g., 8888 Park Ln, Dallas, TX)"
            value={form.pickup_location}
            onChange={onChange}
            disabled={loading}
            aria-invalid={!!errors.pickup_location}
            style={{ width: "100%" }}
          />
          {errors.pickup_location ? (
            <div style={fieldErr}>{errors.pickup_location}</div>
          ) : (
            <div style={help}>Include city and state, e.g., “Dallas, TX”.</div>
          )}
        </div>

        {/* Dropoff */}
        <div>
          <input
            name="dropoff_location"
            placeholder="Dropoff (e.g., 805 N Britain Rd, Irving, TX)"
            value={form.dropoff_location}
            onChange={onChange}
            disabled={loading}
            aria-invalid={!!errors.dropoff_location}
            style={{ width: "100%" }}
          />
          {errors.dropoff_location ? (
            <div style={fieldErr}>{errors.dropoff_location}</div>
          ) : (
            <div style={help}>Include city and state, e.g., “Irving, TX”.</div>
          )}
        </div>

        {/* Ride time */}
        <div>
          <label style={{ display: "block", fontSize: 14, marginBottom: 4 }}>Ride time</label>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <input
              type="datetime-local"
              value={rideTimeLocal}
              onChange={(e) => setRideTimeLocal(e.target.value)}
              disabled={loading}
              aria-invalid={!!errors.ride_time}
            />
            <div style={{ display: "flex", gap: 6 }}>
              <button type="button" onClick={() => bumpMinutes(15)} disabled={loading}>+15m</button>
              <button type="button" onClick={() => bumpMinutes(30)} disabled={loading}>+30m</button>
              <button type="button" onClick={() => bumpMinutes(60)} disabled={loading}>+1h</button>
              <button type="button" onClick={setNow} disabled={loading}>Now</button>
            </div>
          </div>
          {errors.ride_time ? (
            <div style={fieldErr}>{errors.ride_time}</div>
          ) : rideTimeLocal ? (
            <div style={help}>Scheduled for <b>{prettyLocalLabel(rideTimeLocal)}</b> ({localToIsoWithTZ(rideTimeLocal)})</div>
          ) : (
            <div style={help}>Pick a date & time; we’ll convert it for the backend.</div>
          )}
        </div>

        {/* Rider name */}
        <div>
          <input
            name="rider_name"
            placeholder="Rider name"
            value={form.rider_name}
            onChange={onChange}
            disabled={loading}
            aria-invalid={!!errors.rider_name}
            style={{ width: "100%" }}
          />
          {errors.rider_name && <div style={fieldErr}>{errors.rider_name}</div>}
        </div>

        {/* Phone — user-friendly */}
        <div>
          <input
            inputMode="tel"
            name="phone_pretty"
            placeholder="Phone (e.g., (469) 835-7520)"
            value={phonePretty}
            onChange={onPhoneChange}
            onPaste={onPhonePaste}
            disabled={loading}
            aria-invalid={!!errors.phone_number}
            style={{ width: "100%" }}
          />
          {errors.phone_number ? (
            <div style={fieldErr}>{errors.phone_number}</div>
          ) : (
            <div style={help}>We’ll format as you type; only digits are sent to the server.</div>
          )}
        </div>

        <button type="submit" disabled={loading || hasErrors}>
          {loading ? "Creating…" : "Create"}
        </button>
        <small style={{ color: "#555" }}>
          You’ll get a booking PIN and fare estimate. If drivers are available, dispatch info will appear too.
        </small>
      </form>

      {/* banners / result */}
      {loading && (
        <div style={banner("#fffbe6", "#664d03")}>
          <span
            aria-hidden
            style={{
              display: "inline-block",
              width: 12, height: 12,
              border: "2px solid #664d03", borderTopColor: "transparent",
              borderRadius: "50%", marginRight: 8, verticalAlign: "middle",
              animation: "spin 0.8s linear infinite",
            }}
          />
          Processing your booking… please wait.
          <style>{`@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }`}</style>
        </div>
      )}

      {err && <div style={{ ...box, marginTop: 12, background: "#fde7e9", color: "#611a1d" }}><b>Error:</b> {err}</div>}

      {result && !loading && (
        <div style={{ ...box, marginTop: 12 }}>
          <p><b>job_id:</b> {result.job_id}</p>
          <p><b>pin:</b> {result.pin}</p>
          {"fare_estimate" in result && result.fare_estimate && <p><b>fare_estimate:</b> ${result.fare_estimate}</p>}
          {"estimated_miles" in result && result.estimated_miles != null && (
            <p><b>estimated_miles:</b> {Number(result.estimated_miles).toFixed(2)}</p>
          )}
          {result.fare_explanation && <p>{result.fare_explanation}</p>}
          {result.dispatch_info && (
            <div style={{ marginTop: 8 }}>
              <b>Dispatch:</b>
              <pre style={{ whiteSpace: "pre-wrap", margin: 0 }}>{result.dispatch_info}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
