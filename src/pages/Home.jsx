// src/pages/Home.jsx
// Uses your real HomeDetails content. Driver/Jobs/Track actions are hidden
// unless access is granted (admin OR driver).

import React from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

// Access control hooks
import { useAdminAccess } from "../hooks/useAdminAccess";
import { useDriverAccess } from "../hooks/useDriverAccess";

// Real content sections
import AccessibilityInfo from "../components/HomeDetails/AccessibilityInfo";
import BookingOptions from "../components/HomeDetails/BookingOptions";
import CompanyOverview from "../components/HomeDetails/CompanyOverview";
import FeatureList from "../components/HomeDetails/FeatureList";
import FleetGallery from "../components/HomeDetails/FleetGallery";
import HeroSection from "../components/HomeDetails/HeroSection";
import PolicySection from "../components/HomeDetails/PolicySection";
import RateTable from "../components/HomeDetails/RateTable";

export default function Home() {
  const navigate = useNavigate();

  // Compute whether driver-facing tools should be visible
  const { status: adminStatus } = useAdminAccess();   // 'checking' | 'granted' | 'denied'
  const { status: driverStatus } = useDriverAccess(); // 'checking' | 'granted' | 'denied'
  const canSeeDriverTools = adminStatus === "granted" || driverStatus === "granted";

  // Reusable button for quick actions
  const Goto = ({ to, children, kind = "primary" }) => (
    <button
      type="button"
      className={`home-btn home-btn--${kind}`}
      onClick={() => navigate(to)}
    >
      {children}
    </button>
  );

  return (
    <div className="home-wrapper">
      <header className="home-header">
        <h1>🚕 Fairfare Portal</h1>
        <p>Plan your ride with ease</p>
      </header>

      {/* Hero */}
      <section className="hero-section card">
        <HeroSection />
      </section>

      {/* Quick Actions — Driver/Jobs/Track are access-controlled */}
      <section className="home-actions card">
        <Goto to="/book"    kind="primary">🚗 Book a Ride</Goto>
        <Goto to="/fare"    kind="neutral">💰 Fare Estimate</Goto>
        <Goto to="/history" kind="neutral">📜 View History</Goto>

        {canSeeDriverTools && (
          <>
            {/* If you prefer hubs, point to /driver and /work. Your routes already guard them. */}
            <Goto to="/driver" kind="neutral">👨‍✈️ Drivers</Goto>
            <Goto to="/work"   kind="neutral">🧾 Jobs</Goto>
            <Goto to="/track"  kind="info">📍 Track Location</Goto>
          </>
        )}
      </section>

      {/* Your content blocks */}
      <section className="fleet-showcase">
        <h2>🚗 Our Fleet & Coverage</h2>
        <div className="fleet-card">
          <FleetGallery />
        </div>
      </section>

      <section className="home-section">
        <BookingOptions />
      </section>

      <section className="home-section">
        <FeatureList />
      </section>

      <section className="home-section">
        <RateTable />
      </section>

      <section className="home-section">
        <CompanyOverview />
      </section>

      <section className="home-section">
        <PolicySection />
      </section>

      <section className="home-section">
        <AccessibilityInfo />
      </section>
    </div>
  );
}
