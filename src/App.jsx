// src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./components/Layout";

// Public pages
import Home from "./pages/Home";
import BookRidePage from "./pages/BookRidePage";
import FareEstimatePage from "./pages/FareEstimatePage";
import HistoryPage from "./pages/HistoryPage";

// Driver/Jobs pages & hubs
import DriverHub from "./pages/DriverHub";
import JobsHub from "./pages/JobsHub";
import DriversPage from "./pages/DriversPage";
import JobsPage from "./pages/JobsPage";
import TrackLocationPage from "./pages/TrackLocationPage";

// Admin pages + guard
import AdminDetail from "./components/AdminDetail";
import AdminHub from "./pages/AdminHub";
import AdminDriversPage from "./pages/AdminDriversPage";
import AdminJobsPage from "./pages/AdminJobsPage";

// New: guard that allows Admin OR Driver access
import GuardEither from "./components/GuardEither";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/book" element={<BookRidePage />} />
          <Route path="/fare" element={<FareEstimatePage />} />
          <Route path="/history" element={<HistoryPage />} />

          {/* Driver / Jobs hubs (guarded for admin OR driver) */}
          <Route
            path="/driver"
            element={
              <GuardEither>
                <DriverHub />
              </GuardEither>
            }
          />
          <Route
            path="/work"
            element={
              <GuardEither>
                <JobsHub />
              </GuardEither>
            }
          />

          {/* Deep driver pages also guarded */}
          <Route
            path="/drivers"
            element={
              <GuardEither>
                <DriversPage />
              </GuardEither>
            }
          />
          <Route
            path="/jobs"
            element={
              <GuardEither>
                <JobsPage />
              </GuardEither>
            }
          />
          <Route
            path="/track"
            element={
              <GuardEither>
                <TrackLocationPage />
              </GuardEither>
            }
          />

          {/* Admin hub */}
          <Route
            path="/admin"
            element={
              <AdminDetail>
                <AdminHub />
              </AdminDetail>
            }
          />
          {/* Deep admin routes */}
          <Route
            path="/admin/drivers"
            element={
              <AdminDetail>
                <AdminDriversPage />
              </AdminDetail>
            }
          />
          <Route
            path="/admin/jobs"
            element={
              <AdminDetail>
                <AdminJobsPage />
              </AdminDetail>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
