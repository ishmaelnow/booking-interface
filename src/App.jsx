// src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./components/Layout";

// Auth context + guard (named exports)
import { AuthProvider } from "./auth/AuthContext";
import { ProtectedRoute } from "./auth/ProtectedRoute";

// Public pages
import Home from "./pages/Home";
import BookRidePage from "./pages/BookRidePage";
import FareEstimatePage from "./pages/FareEstimatePage";
import HistoryPage from "./pages/HistoryPage";
import DriversPage from "./pages/DriversPage";
import JobsPage from "./pages/JobsPage";
import TrackLocationPage from "./pages/TrackLocationPage";

// Login pages
import AdminLogin from "./pages/AdminLogin";
import DriverLogin from "./pages/DriverLogin";

// Hubs / dashboards
import DriverDashboard from "./pages/DriverDashboard"; // .js or .jsx — keep your actual filename
import AdminHub from "./pages/AdminHub";

// Admin deep pages
import AdminDriversPage from "./pages/AdminDriversPage";
import AdminJobsPage from "./pages/AdminJobsPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            {/* -------- PUBLIC -------- */}
            <Route path="/" element={<Home />} />
            <Route path="/book" element={<BookRidePage />} />
            <Route path="/fare" element={<FareEstimatePage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/drivers" element={<DriversPage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/track" element={<TrackLocationPage />} />

            {/* -------- AUTH: LOGIN PAGES -------- */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/driver/login" element={<DriverLogin />} />

            {/* -------- DRIVER-ONLY -------- */}
            <Route
              path="/driver"
              element={
                <ProtectedRoute roles={["driver"]}>
                  <DriverDashboard />
                </ProtectedRoute>
              }
            />

            {/* -------- ADMIN-ONLY -------- */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={["admin"]}>
                  <AdminHub />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/drivers"
              element={
                <ProtectedRoute roles={["admin"]}>
                  <AdminDriversPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/jobs"
              element={
                <ProtectedRoute roles={["admin"]}>
                  <AdminJobsPage />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
