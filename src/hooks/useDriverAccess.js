// src/hooks/useDriverAccess.js
// Lightweight driver gating using a shared access code from env.
// Stores result in sessionStorage with a short TTL.

import { useEffect, useState } from "react";

const KEY = "driver_access_granted";
const TTL_MS = 5 * 60 * 1000; // 5 min

export function useDriverAccess() {
  const [status, setStatus] = useState("checking"); // 'checking' | 'granted' | 'denied'

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(KEY);
      if (raw) {
        const { ok, ts } = JSON.parse(raw);
        if (Date.now() - ts < TTL_MS) {
          setStatus(ok ? "granted" : "denied");
          return;
        }
      }
    } catch {}
    setStatus("denied");
  }, []);

  const verify = (code) => {
    const expected = (process.env.REACT_APP_DRIVER_ACCESS_CODE || "").trim();
    const ok = expected && code.trim() === expected;
    sessionStorage.setItem(KEY, JSON.stringify({ ok, ts: Date.now() }));
    setStatus(ok ? "granted" : "denied");
    return ok;
  };

  const reset = () => {
    sessionStorage.removeItem(KEY);
    setStatus("denied");
  };

  return { status, verify, reset };
}
