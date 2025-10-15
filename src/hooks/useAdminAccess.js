// src/hooks/useAdminAccess.js
import { useEffect, useState } from "react";
import { adminLatestJob } from "../lib/api";

const CACHE_KEY = "admin_access_cache";
const TTL_MS = 5 * 60 * 1000; // 5 minutes

export function useAdminAccess() {
  const [status, setStatus] = useState("checking"); // 'checking' | 'granted' | 'denied'
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (raw) {
        const { value, ts } = JSON.parse(raw);
        if (Date.now() - ts < TTL_MS) {
          setStatus(value ? "granted" : "denied");
          return;
        }
      }
    } catch {}

    (async () => {
      try {
        await adminLatestJob(); // probes /admin/jobs/latest with ?token=…
        if (!cancelled) {
          setStatus("granted");
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ value: true, ts: Date.now() }));
        }
      } catch (e) {
        if (!cancelled) {
          setStatus("denied");
          setError(String(e?.message || "Admin check failed"));
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ value: false, ts: Date.now() }));
        }
      }
    })();

    return () => { cancelled = true; };
  }, []);

  return { status, error };
}
