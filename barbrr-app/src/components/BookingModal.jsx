import React, { useState } from "react";
import { Button, Field, inputClass } from "./ui";

export default function BookingModal({ salon, onClose, onConfirm }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+91");
  const [serviceId, setServiceId] = useState(salon.services[0]?.id || "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!name || !phone || !date || !time) return;
    setSubmitting(true);
    await onConfirm({ customerName: name, customerPhone: phone, serviceId, date, time });
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center p-4 z-50 bg-black/60" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-md p-6 bg-card border border-brass/30">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display text-ivory text-2xl">Book at {salon.name}</h3>
          <button onClick={onClose} className="text-muted text-xl">&times;</button>
        </div>
        <form onSubmit={submit}>
          <Field label="Your name">
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Field label="Phone number (for WhatsApp confirmation)">
            <input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </Field>
          <Field label="Service">
            <select className={inputClass} value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
              {salon.services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — ₹{s.price} ({s.duration} min)
                </option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date">
              <input type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} required />
            </Field>
            <Field label="Time">
              <input type="time" className={inputClass} value={time} onChange={(e) => setTime(e.target.value)} required />
            </Field>
          </div>
          <p className="text-muted text-xs font-body mb-4">Pay in cash at the shop after your service.</p>
          <div className="flex gap-3">
            <Button type="submit" disabled={submitting}>{submitting ? "Booking…" : "Confirm booking"}</Button>
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
