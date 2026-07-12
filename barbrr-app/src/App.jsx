import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import { signInAnonymously } from "firebase/auth";
import { auth } from "./firebase";
import CustomerView from "./pages/CustomerView";
import OwnerView from "./pages/OwnerView";
import AdminView from "./pages/AdminView";

function NavBar() {
  const linkClass = ({ isActive }) =>
    `px-4 py-2 rounded text-sm font-body font-semibold transition-colors ${
      isActive ? "bg-brass text-bg" : "text-muted"
    }`;
  return (
    <header className="flex items-center justify-between px-6 sm:px-10 py-6 flex-wrap gap-4">
      <div className="font-display tracking-wide text-2xl">
        <span className="text-ivory">BARB</span>
        <span className="text-brass">RR</span>
      </div>
      <nav className="flex gap-1 p-1 rounded-md bg-card">
        <NavLink to="/" end className={linkClass}>Browse & book</NavLink>
        <NavLink to="/owner" className={linkClass}>Owner portal</NavLink>
        <NavLink to="/admin" className={linkClass}>Admin</NavLink>
      </nav>
    </header>
  );
}

export default function App() {
  useEffect(() => {
    // Anonymous auth lets unauthenticated customers create bookings
    // while still satisfying Firestore security rules (request.auth != null).
    if (!auth.currentUser) {
      signInAnonymously(auth).catch((e) => console.warn("Anonymous sign-in failed", e));
    }
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-bg">
        <NavBar />
        <Routes>
          <Route path="/" element={<CustomerView />} />
          <Route path="/owner" element={<OwnerView />} />
          <Route path="/admin" element={<AdminView />} />
        </Routes>
        <footer className="text-center py-8 text-muted font-body text-xs">
          Barbrr — Kerala's salon queue &amp; booking app
        </footer>
      </div>
    </BrowserRouter>
  );
}
