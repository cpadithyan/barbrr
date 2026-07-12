import React, { useEffect, useState } from "react";
import { watchApprovedSalons, watchBookingsByPhone, createBooking } from "../lib/db";
import { distanceKm, getUserLocation } from "../lib/geo";
import { notifyWhatsApp } from "../lib/notify";
import { Button, Field, Pill, inputClass } from "../components/ui";
import BookingModal from "../components/BookingModal";

export default function CustomerView() {
  const [salons, setSalons] = useState([]);
  const [userLoc, setUserLoc] = useState(null);
  const [modalSalon, setModalSalon] = useState(null);
  const [showLookup, setShowLookup] = useState(false);
  const [lookupPhone, setLookupPhone] = useState("+91");
  const [myBookings, setMyBookings] = useState([]);

  useEffect(() => {
    const unsub = watchApprovedSalons(setSalons);
    getUserLocation().then(setUserLoc);
    return unsub;
  }, []);

  useEffect(() => {
    if (!showLookup || lookupPhone.length < 8) return;
    return watchBookingsByPhone(lookupPhone, setMyBookings);
  }, [showLookup, lookupPhone]);

  const sorted = userLoc
    ? [...salons].sort((a, b) => {
        const da = distanceKm(userLoc.lat, userLoc.lng, a.location?.lat, a.location?.lng) ?? Infinity;
        const db_ = distanceKm(userLoc.lat, userLoc.lng, b.location?.lat, b.location?.lng) ?? Infinity;
        return da - db_;
      })
    : salons;

  const handleConfirm = async (details) => {
    await createBooking({ salonId: modalSalon.id, ...details });
    await notifyWhatsApp(
      details.customerPhone,
      `Your booking at ${modalSalon.name} is set for ${details.date} at ${details.time}. Pay in cash after your service. — Barbrr`
    );
    setModalSalon(null);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <h2 className="font-display text-ivory text-4xl">Salons near you</h2>
        <Button variant="ghost" onClick={() => setShowLookup((s) => !s)}>
          {showLookup ? "Hide my bookings" : "Find my bookings"}
        </Button>
      </div>

      {showLookup && (
        <div className="mb-8 p-4 rounded-md bg-card border border-brass/20">
          <Field label="Your phone number">
            <input className={inputClass} value={lookupPhone} onChange={(e) => setLookupPhone(e.target.value)} />
          </Field>
          <div className="space-y-2 mt-3">
            {myBookings.length === 0 && <p className="text-muted font-body text-xs">No bookings found for this number.</p>}
            {myBookings.map((b) => {
              const salon = salons.find((s) => s.id === b.salonId);
              const service = salon?.services.find((s) => s.id === b.serviceId);
              return (
                <div key={b.id} className="flex items-center justify-between text-sm font-body text-ivory">
                  <span>{salon?.name} — {service?.name} — {b.date} {b.time}</span>
                  <Pill tone={b.status === "confirmed" ? "green" : b.status === "cancelled" ? "red" : "brass"}>{b.status}</Pill>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {sorted.length === 0 && <p className="text-muted font-body">No salons listed yet — check back soon.</p>}

      <div className="grid sm:grid-cols-2 gap-5">
        {sorted.map((salon) => {
          const dist = userLoc ? distanceKm(userLoc.lat, userLoc.lng, salon.location?.lat, salon.location?.lng) : null;
          return (
            <div key={salon.id} className="rounded-md p-5 bg-card border border-brass/20">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-body font-bold text-ivory text-lg">{salon.name}</h3>
                {dist !== null && <Pill tone="brass">{dist.toFixed(1)} km away</Pill>}
              </div>
              <p className="text-muted font-body text-xs mb-4">{salon.location?.address}</p>
              <div className="space-y-1.5 mb-5">
                {salon.services.map((s) => (
                  <div key={s.id} className="flex justify-between text-sm font-body text-muted">
                    <span>{s.name}</span>
                    <span className="font-mono text-ivory">₹{s.price}</span>
                  </div>
                ))}
                {salon.services.length === 0 && <p className="text-muted font-body text-xs">No services listed yet.</p>}
              </div>
              <Button onClick={() => setModalSalon(salon)} disabled={salon.services.length === 0}>Book a slot</Button>
            </div>
          );
        })}
      </div>

      {modalSalon && (
        <BookingModal salon={modalSalon} onClose={() => setModalSalon(null)} onConfirm={handleConfirm} />
      )}
    </div>
  );
}
