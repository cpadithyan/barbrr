import React, { useEffect, useRef, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase";
import {
  watchSalonByOwner,
  createSalon,
  addServiceToSalon,
  watchBookingsForSalon,
  setBookingStatus,
} from "../lib/db";
import { notifyWhatsApp } from "../lib/notify";
import PhoneAuth from "../components/PhoneAuth";
import { Button, Field, Pill, inputClass } from "../components/ui";

function AddressAutocomplete({ onSelect }) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (!window.google || !inputRef.current) return;
    const ac = new window.google.maps.places.Autocomplete(inputRef.current, {
      fields: ["formatted_address", "geometry"],
      componentRestrictions: { country: "in" },
    });
    ac.addListener("place_changed", () => {
      const place = ac.getPlace();
      if (!place.geometry) return;
      onSelect({
        address: place.formatted_address,
        lat: place.geometry.location.lat(),
        lng: place.geometry.location.lng(),
      });
    });
  }, [onSelect]);

  return <input ref={inputRef} className={inputClass} placeholder="Start typing your shop address…" />;
}

export default function OwnerView() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [salon, setSalon] = useState(null);
  const [bookings, setBookings] = useState([]);

  const [name, setName] = useState("");
  const [location, setLocation] = useState(null);
  const [svcName, setSvcName] = useState("");
  const [svcPrice, setSvcPrice] = useState("");
  const [svcDuration, setSvcDuration] = useState("");

  useEffect(() => onAuthStateChanged(auth, (u) => {
    setUser(u);
    setAuthLoading(false);
  }), []);

  useEffect(() => {
    if (!user) return;
    return watchSalonByOwner(user.uid, setSalon);
  }, [user]);

  useEffect(() => {
    if (!salon) return;
    return watchBookingsForSalon(salon.id, setBookings);
  }, [salon]);

  if (authLoading) return <div className="text-center py-20 text-muted font-body">Loading…</div>;

  if (!user) {
    return <PhoneAuth title="Owner portal" subtitle="Log in with the phone number you'll manage your shop with." onSuccess={setUser} />;
  }

  if (!salon) {
    const submit = async (e) => {
      e.preventDefault();
      if (!name || !location) return;
      await createSalon({ name, location, ownerUid: user.uid, ownerPhone: user.phoneNumber });
      setName("");
    };
    return (
      <div className="max-w-md mx-auto px-6 py-16">
        <h2 className="font-display text-ivory text-3xl mb-2">List your shop</h2>
        <p className="text-muted font-body text-xs mb-6">
          Logged in as {user.phoneNumber}. New listings need admin approval before customers can see them.
        </p>
        <form onSubmit={submit}>
          <Field label="Shop name">
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Field label="Address">
            <AddressAutocomplete onSelect={setLocation} />
            {location && <p className="text-brass font-body text-xs mt-1">✓ {location.address}</p>}
          </Field>
          <Button type="submit" disabled={!location}>Submit for approval</Button>
        </form>
        <button onClick={() => signOut(auth)} className="text-muted font-body text-xs mt-6 underline">Log out</button>
      </div>
    );
  }

  const addService = async (e) => {
    e.preventDefault();
    if (!svcName || !svcPrice) return;
    await addServiceToSalon(salon.id, salon.services, {
      id: crypto.randomUUID(),
      name: svcName,
      price: Number(svcPrice),
      duration: Number(svcDuration) || 30,
    });
    setSvcName(""); setSvcPrice(""); setSvcDuration("");
  };

  const updateBooking = async (booking, status) => {
    await setBookingStatus(booking.id, status);
    const label = status === "confirmed" ? "confirmed" : status === "cancelled" ? "cancelled" : "marked done";
    await notifyWhatsApp(booking.customerPhone, `Your booking at ${salon.name} was ${label}. — Barbrr`);
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center gap-3 mb-1">
        <h2 className="font-display text-ivory text-3xl">{salon.name}</h2>
        <Pill tone={salon.status === "approved" ? "green" : "brass"}>{salon.status}</Pill>
      </div>
      <p className="text-muted font-body text-xs mb-1">{salon.location?.address}</p>
      <button onClick={() => signOut(auth)} className="text-muted font-body text-xs underline mb-8">Log out</button>

      <div className="grid lg:grid-cols-2 gap-8">
        <div>
          <h3 className="font-body font-bold text-ivory text-sm uppercase tracking-widest mb-4">
            Bookings ({bookings.length})
          </h3>
          <div className="space-y-2">
            {bookings.length === 0 && <p className="text-muted font-body text-xs">No bookings yet.</p>}
            {bookings.map((b) => {
              const service = salon.services.find((s) => s.id === b.serviceId);
              return (
                <div key={b.id} className="p-3 rounded-md flex items-center justify-between bg-card border border-brass/10">
                  <div>
                    <div className="font-body text-ivory text-sm font-semibold">{b.customerName}</div>
                    <div className="font-body text-muted text-xs">{service?.name} · {b.date} {b.time} · {b.customerPhone}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Pill tone={b.status === "confirmed" ? "green" : b.status === "cancelled" ? "red" : "brass"}>{b.status}</Pill>
                    {b.status === "pending" && (
                      <button onClick={() => updateBooking(b, "confirmed")} className="text-green text-xs font-body">Confirm</button>
                    )}
                    {b.status !== "cancelled" && (
                      <button onClick={() => updateBooking(b, "cancelled")} className="text-red text-xs font-body">Cancel</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="font-body font-bold text-ivory text-sm uppercase tracking-widest mb-4">Services</h3>
          <div className="space-y-2 mb-5">
            {salon.services.map((s) => (
              <div key={s.id} className="flex justify-between text-sm p-2.5 rounded bg-card font-body text-muted">
                <span>{s.name} ({s.duration} min)</span>
                <span className="font-mono text-ivory">₹{s.price}</span>
              </div>
            ))}
          </div>
          <form onSubmit={addService} className="p-4 rounded-md bg-card border border-brass/10">
            <Field label="Add a service">
              <input className={`${inputClass} mb-2`} placeholder="Service name" value={svcName} onChange={(e) => setSvcName(e.target.value)} />
              <div className="grid grid-cols-2 gap-2">
                <input className={inputClass} placeholder="Price ₹" value={svcPrice} onChange={(e) => setSvcPrice(e.target.value)} />
                <input className={inputClass} placeholder="Duration (min)" value={svcDuration} onChange={(e) => setSvcDuration(e.target.value)} />
              </div>
            </Field>
            <Button type="submit">Add service</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
