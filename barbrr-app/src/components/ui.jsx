import React from "react";

export function Pill({ children, tone = "brass" }) {
  const toneClass = {
    brass: "text-brass border-brass/40",
    green: "text-green border-green/40",
    red: "text-red border-red/40",
    muted: "text-muted border-muted/40",
  }[tone];
  return (
    <span className={`text-[10px] tracking-widest uppercase px-2 py-1 rounded-full border font-body font-semibold ${toneClass}`}>
      {children}
    </span>
  );
}

export function Button({ children, onClick, variant = "primary", type = "button", disabled, className = "" }) {
  const base = "font-body font-bold text-sm rounded px-4 py-2.5 transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0";
  const variants = {
    primary: "bg-brass text-bg",
    ghost: "bg-transparent text-ivory border border-ivory/30",
    danger: "bg-transparent text-red border border-red/50",
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
}

export function Field({ label, children }) {
  return (
    <label className="block mb-4">
      <span className="block text-[11px] tracking-widest uppercase mb-1.5 text-muted font-body font-semibold">
        {label}
      </span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full bg-bg border border-brass/30 text-ivory font-body text-sm px-3 py-2.5 rounded outline-none focus:border-brass";
