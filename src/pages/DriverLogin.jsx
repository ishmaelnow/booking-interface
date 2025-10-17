// src/pages/DriverLogin.jsx
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const API_BASE = import.meta?.env?.VITE_API_URL || process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";

export default function DriverLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [secret, setSecret] = useState("");
  const [err, setErr] = useState("");

  const from = location.state?.from?.pathname || "/driver";

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      const res = await fetch(`${API_BASE}/auth/driver/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, secret }),
      });
      if (!res.ok) throw new Error((await res.text()) || "Login failed");
      const data = await res.json(); // { access_token: "..." }
      login("driver", data.access_token);
      navigate(from, { replace: true });
    } catch (e) {
      setErr(e.message || "Login failed");
    }
  };

  return (
    <div className="page-wrapper">
      <h2>Driver Login</h2>
      <form onSubmit={submit} className="form">
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email" />
        <input value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="secret" />
        <button type="submit">Sign in</button>
      </form>
      {err && <p style={{ color: "crimson" }}>{err}</p>}
    </div>
  );
}
