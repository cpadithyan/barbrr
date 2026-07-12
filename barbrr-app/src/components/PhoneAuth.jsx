import React, { useState, useRef } from "react";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { auth } from "../firebase";
import { Button, Field, inputClass } from "./ui";

// Reusable phone OTP login. Calls onSuccess(firebaseUser) once verified.
export default function PhoneAuth({ onSuccess, title = "Log in", subtitle = "" }) {
  const [phone, setPhone] = useState("+91");
  const [otp, setOtp] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const recaptchaRef = useRef(null);

  const ensureRecaptcha = () => {
    if (!recaptchaRef.current) {
      recaptchaRef.current = new RecaptchaVerifier(auth, "recaptcha-container", {
        size: "invisible",
      });
    }
    return recaptchaRef.current;
  };

  const sendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const verifier = ensureRecaptcha();
      const result = await signInWithPhoneNumber(auth, phone, verifier);
      setConfirmation(result);
    } catch (err) {
      setError(err.message || "Could not send OTP. Check the phone number format (+91...).");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const cred = await confirmation.confirm(otp);
      onSuccess(cred.user);
    } catch (err) {
      setError("Incorrect code. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto px-6 py-16">
      <h2 className="font-display text-ivory text-3xl mb-1">{title}</h2>
      {subtitle && <p className="text-muted font-body text-sm mb-6">{subtitle}</p>}

      {!confirmation ? (
        <form onSubmit={sendOtp}>
          <Field label="Phone number">
            <input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+9198xxxxxxx" required />
          </Field>
          {error && <p className="text-red text-xs font-body mb-3">{error}</p>}
          <Button type="submit" disabled={loading}>{loading ? "Sending…" : "Send OTP"}</Button>
        </form>
      ) : (
        <form onSubmit={verifyOtp}>
          <Field label="Enter the 6-digit code">
            <input className={inputClass} value={otp} onChange={(e) => setOtp(e.target.value)} required />
          </Field>
          {error && <p className="text-red text-xs font-body mb-3">{error}</p>}
          <Button type="submit" disabled={loading}>{loading ? "Verifying…" : "Verify"}</Button>
        </form>
      )}
      <div id="recaptcha-container" />
    </div>
  );
}
