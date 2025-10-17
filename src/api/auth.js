// src/api/auth.js
import { api } from "./client";

// Admin login
export const adminLogin = (username, password) =>
  api.post("/auth/admin/login", { username, password });

// Driver login
export const driverLogin = (email, secret) =>
  api.post("/auth/driver/login", { email, secret });

// Example protected calls
export const getDriverMe = () => api.get("/drivers/me");
export const getMyJobs = () => api.get("/drivers/jobs");
