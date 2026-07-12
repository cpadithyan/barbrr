import React, { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth, ADMIN_PHONES } from "../firebase";
import { watchAllSalons, watchAllBookings, setSalonStatus, deleteSalon } from "../lib/db";
import PhoneAuth from "../components/PhoneAuth";
import { Button, Pill } from "../components/ui";

export default function AdminView() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [salons, setSalons] = useState([]);
  const [bookings, setBookings] = useState([]);

  useEffect(() => onAuthStateChanged(auth, (u) => {
    setUser(u);
    setAuthLoading(false);
  }), []);

  useEffect(() => {
    const unsub1 = watchAllSalons(setSalons);
    const unsub2 = watchAllBookings(setBookings);
    return () => { unsub1(); unsub2(); };
  }, []);

  if (authLoading) return <div className="text-center py-20 text-muted font-body">Loading…</div>;

  if (!user) {
    return <PhoneAuth title="Admin login" subtitle="Log in with a number on the admin allow-list." onSuccess={setUser} />;
  }

  const isAdmin = ADMIN_PHONES.includes(user.phoneNumber);
  if (!isAdmin) {
    return (
      <div className="max-w-sm mx-auto px-6 py-16 text-center">
        <p className="text-red font-body text-sm mb-4">This number isn't on the admin list.</p>
        <button onClick={() => signOut(auth)} className="text-muted font-body text-xs underline">Log out and try another number</button>
      </div>
    );
  }

  const pending = salons.filter((s) => s.status === "pending");
  const approved = salons.filter((s) => s.status === "approved");

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h2 className="font-display text-ivory text-3xl">Admin dashboard</h2>
        <button onClick={() => signOut(auth)} className="text-muted font-body text-xs underline">Log out</button>
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-10">
        {[["Total shops", salons.length], ["Pending approval", pending.length], ["Total bookings", bookings.length]].map(([label, val]) => (
          <div key={label} className="p-5 rounded-md bg-card border border-brass/20">
            <div className="font-display text-brass text-4xl">{val}</div>
            <div className="font-body text-muted text-xs uppercase tracking-widest">{label}</div>
          </div>
        ))}
      </div>

      {pending.length > 0 && (
        <div className="mb-10">
          <h3 className="font-body font-bold text-ivory text-sm uppercase tracking-widest mb-4">Pending approvals</h3>
          <div className="space-y-2">
            {pending.map((s) => (
              <div key={s.id} className="p-4 rounded-md flex items-center justify-between bg-card border border-brass/20">
                <div>
                  <div className="font-body text-ivory font-semibold">{s.name}</div>
                  <div className="font-body text-muted text-xs">{s.location?.address} · {s.ownerPhone}</div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => setSalonStatus(s.id, "approved")}>Approve</Button>
                  <Button variant="danger" onClick={() => deleteSalon(s.id)}>Reject</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <h3 className="font-body font-bold text-ivory text-sm uppercase tracking-widest mb-4">All shops</h3>
      <div className="space-y-2">
        {approved.map((s) => {
          const count = bookings.filter((b) => b.salonId === s.id).length;
          return (
            <div key={s.id} className="p-4 rounded-md flex items-center justify-between bg-card border border-brass/10">
              <div>
                <div className="font-body text-ivory font-semibold">{s.name}</div>
                <div className="font-body text-muted text-xs">{s.location?.address}</div>
              </div>
              <Pill tone="green">{count} bookings</Pill>
            </div>
          );
        })}
      </div>
    </div>
  );
}
