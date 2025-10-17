// src/api/client.js
import axios from "axios";

export const API_BASE =
  process.env.REACT_APP_API_BASE || "https://booking-agent-api-f0d6.onrender.com";

export const api = axios.create({
  baseURL: API_BASE,
});

// Inject JWT if we have it
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // or sessionStorage
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
