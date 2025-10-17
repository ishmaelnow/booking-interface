// src/lib/api.js
// Purpose: one file to call your backend. No guessing, no hardcoding.
// Reads base URL from CRA env; builds JSON requests; exposes 1:1 functions.
// Includes ADMIN helpers that forward the `?token=` your backend expects.
// Live tracking reader is compatible with /track/live while returning a single point.

//
// ---------- config ----------
//
const API_BASE = (process.env.REACT_APP_API_BASE_URL || "").replace(/\/+$/, "");
console.log("API BASE =", process.env.REACT_APP_API_BASE_URL);
if (!API_BASE) console.warn("[config] REACT_APP_API_BASE_URL is empty. Set it and restart.");

// Read admin token from env; sent on every /admin/* call as ?token=...
const ADMIN_TOKEN = process.env.REACT_APP_ADMIN_TOKEN || "";

//
// ---------- tiny fetch helper (JSON) ----------
//
async function request(method, path, { query, body, headers, signal } = {}) {
  // Build query string safely
  const q = query
    ? "?" +
      Object.entries(query)
        .filter(([, v]) => v !== undefined && v !== null)
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join("&")
    : "";
  const url = `${API_BASE}${path}${q}`;

  // Default JSON headers; caller can add/override via headers param
  const hdrs = { "Content-Type": "application/json", ...(headers || {}) };

  // Fire the request
  const res = await fetch(url, {
    method,
    headers: hdrs,
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });

  // Parse JSON (tolerate empty body)
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const detail = (data && (data.detail || data.message)) || res.statusText;
    const err = new Error(`[${res.status}] ${detail}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

const http = {
  get: (path, opts) => request("GET", path, opts),
  post: (path, opts) => request("POST", path, opts),
};

//
// ---------- public api: existing routes ----------
//

// System
export const getHealth = () => http.get("/health");

// Booking
export const postBookRide = (body) => http.post("/book/ride", { body });
export const getBookHistory = (limit = 20, offset = 0) =>
  http.get("/book/history", { query: { limit, offset } });
export const getBookingsView = (limit = 20, offset = 0) =>
  http.get("/bookings/view", { query: { limit, offset } });

// Fare
export const getFareEstimate = (pickup, dropoff, explain = true) =>
  http.get("/fare/estimate", { query: { pickup, dropoff, explain } });
export const getFarePreview = (miles, explain = true) =>
  http.get("/fare/preview", { query: { miles, explain } });

// Distance
export const postDistance = (body) => http.post("/distance", { body });

// Drivers
export const getDriversAvailable = () => http.get("/drivers/available");

// Jobs (public)
export const postJobsClaim = (job_id, driver_name, driver_email) =>
  http.post("/jobs/claim", { query: { job_id, driver_name, driver_email } });
export const postJobsComplete = (job_id) =>
  http.post("/jobs/complete", { query: { job_id } });
export const getJobStatus = (job_id) =>
  http.get("/jobs/status", { query: { job_id } });

// Tracking (write)
export const postTrackLocation = (body) => http.post("/track/location", { body });

// Multipart complete (form-data)
export const postCompleteRideForm = async (job_id, driver_name) => {
  const form = new FormData();
  form.set("job_id", String(job_id));
  form.set("driver_name", String(driver_name));
  const res = await fetch(`${API_BASE}/complete/ride`, { method: "POST", body: form });
  if (!res.ok) throw new Error(`[${res.status}] ${await res.text()}`);
  return res.json();
};

//
// ---------- Live tracking (read) ----------
// Calls backend GET /track/live?pin=... which returns:
//   { driver?: {lat,lng,timestamp}, rider?: {lat,lng,timestamp} }
//
// To stay compatible with existing pages that expect a *single* point,
// we pick the record for the requested `role` (if provided); otherwise fall back
// to whichever exists.
//
export async function getLiveLatest(pin, role) {
  const url = new URL("/track/live", API_BASE);
  if (pin != null) url.searchParams.set("pin", String(pin));

  let res;
  try {
    res = await fetch(url.toString(), { headers: { Accept: "application/json" } });
  } catch (_e) {
    const err = new Error("live-read-not-available");
    err.code = "not-available";
    throw err;
  }

  if ([404, 405, 500].includes(res.status)) {
    const err = new Error("live-read-not-available");
    err.code = "not-available";
    throw err;
  }
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.code = "generic";
    throw err;
  }

  const data = await res.json(); // {driver?, rider?}

  // choose a record
  const candidate =
    (role && data && data[role]) ||
    data?.driver ||
    data?.rider ||
    null;

  if (!candidate || !Number.isFinite(Number(candidate.lat)) || !Number.isFinite(Number(candidate.lng))) {
    const err = new Error("live-read-bad-payload");
    err.code = "not-available";
    throw err;
  }

  return {
    lat: Number(candidate.lat),
    lng: Number(candidate.lng),
    timestamp: candidate.timestamp ?? null,
  };
}

//
// ---------- ADMIN endpoints (use ?token= from env) ----------
// All functions below auto-append { token: ADMIN_TOKEN } to query params.
//
const qWithToken = (extra = {}) => ({ ...(extra || {}), token: ADMIN_TOKEN });

// Drivers admin
export const adminListDrivers = () =>
  http.get("/admin/drivers", { query: qWithToken() });

export const adminSeedDrivers = (seedArray /* array of SeedDriver */) =>
  http.post("/admin/drivers/seed", { query: qWithToken({}), body: seedArray });

export const adminResetAvailability = () =>
  http.post("/admin/drivers/reset", { query: qWithToken() });

export const adminSetAvailability = (driver_id, available /* bool */) =>
  http.post(`/admin/drivers/${driver_id}/availability`, {
    query: qWithToken({ available }),
  });

// Jobs admin
export const adminListJobs = (limit = 50, offset = 0) =>
  http.get("/admin/jobs", { query: qWithToken({ limit, offset }) });

export const adminLatestJob = () =>
  http.get("/admin/jobs/latest", { query: qWithToken() });

export const adminClearJobs = () =>
  http.post("/admin/jobs/clear", { query: qWithToken() });

// CSV export returns a stream; handled in the page (use window.location)
export const adminExportJobsUrl = () =>
  `${API_BASE}/admin/jobs/export?token=${encodeURIComponent(ADMIN_TOKEN)}`;

export const adminCompleteJob = (job_id) =>
  http.post(`/admin/jobs/${job_id}/complete`, { query: qWithToken() });

//
// ---------- NEW: Driver-PIN helpers (admin + public verify) ----------
//
export const adminIssueDriverPin = (job_id, lifetime_minutes) =>
  http.post(`/admin/jobs/${job_id}/driver-pin/issue`, {
    query: qWithToken({ lifetime_minutes }),
  });

export const adminDriverPinStatus = (job_id) =>
  http.get(`/admin/jobs/${job_id}/driver-pin/status`, { query: qWithToken() });

export const verifyDriverPin = (job_id, pin) =>
  http.post(`/jobs/driver-pin/verify`, { body: { job_id, pin } });
