# Barbrr — Setup & Go-Live Guide

This is a real, working codebase: React + Firebase (Firestore + Phone Auth) +
Google Maps + WhatsApp notifications via Gupshup, deployable to Vercel.
Follow these steps in order — none of them require writing code, just
account setup and pasting keys into `.env`.

---

## 1. Firebase project (15 min)

1. Go to https://console.firebase.google.com → **Add project** → name it
   `barbrr` → disable Google Analytics (not needed) → Create.
2. **Build → Firestore Database** → Create database → Start in
   **production mode** → pick a region close to India (e.g. `asia-south1`).
3. **Build → Authentication** → Get started →
   - Enable **Phone** sign-in method (for owner/admin login).
   - Enable **Anonymous** sign-in method (lets customers book without an
     account).
4. **Authentication → Settings → Authorized domains** — add your Vercel
   domain once you have it (step 5). `localhost` is already allowed for
   local testing.
5. **Project settings (gear icon) → General → Your apps → Add app → Web** →
   register app `barbrr-web` → copy the `firebaseConfig` values into your
   `.env` file (see `.env.example`).
6. **Firestore → Rules tab** → paste the contents of `firestore.rules` from
   this project → Publish.

   Note: the included rules are intentionally permissive for an MVP — any
   signed-in user can update salons/bookings. Before you take real payments
   or handle sensitive data, replace the "admin" checks with Firebase
   **custom claims** set by a Cloud Function, so approve/reject actually
   requires a verified admin role instead of a client-side phone check.

7. Phone Auth in test mode needs billing enabled on the Firebase project
   (Blaze plan) once you go past the free SMS quota — but Firebase gives
   you free test phone numbers for development, so you don't need to add a
   card yet. **Authentication → Sign-in method → Phone → Phone numbers for
   testing** — add your own number here with a fixed OTP to test without
   burning real SMS.

---

## 2. Google Maps Platform (10 min)

1. Go to https://console.cloud.google.com → select the same project
   Firebase created for you.
2. **APIs & Services → Library** → enable:
   - **Places API** (for the owner's address autocomplete)
   - **Maps JavaScript API**
3. **APIs & Services → Credentials → Create credentials → API key** →
   restrict it: **Application restrictions → HTTP referrers** → add your
   Vercel domain and `localhost:5173/*` for dev. **API restrictions** →
   limit to the two APIs above.
4. Put the key in `.env` as `VITE_GOOGLE_MAPS_API_KEY`.
5. Google gives $200/month free credit — enough for an early-stage app,
   but you do need a billing account attached to the Google Cloud project
   for the key to work at all.

---

## 3. Gupshup WhatsApp (15 min)

1. Sign up at https://www.gupshup.io (free sandbox to start).
2. Create a WhatsApp app in the Gupshup dashboard, get your **API key**
   and **source number** (the sandbox number they assign you).
3. These go in Vercel's environment variables (not `.env`, since they must
   stay server-side) — see step 5 below: `GUPSHUP_API_KEY`,
   `GUPSHUP_SOURCE_NUMBER`, `GUPSHUP_APP_NAME`.
4. In sandbox mode, customers need to message your Gupshup sandbox number
   once ("join <keyword>") before they can receive messages from it —
   fine for testing, but plan to apply for an official WhatsApp Business
   number before real launch (Gupshup walks you through Meta's
   verification).

---

## 4. Local development

```bash
npm install
cp .env.example .env
# fill in the values from steps 1-2
npm run dev
```

Visit `http://localhost:5173`. WhatsApp notifications won't fire locally
unless you also run `vercel dev` (see below) since `/api/notify` is a
serverless function.

```bash
npm install -g vercel
vercel dev
```

---

## 5. Deploy to Vercel (10 min)

1. Push this project to a GitHub repo.
2. Go to https://vercel.com → **Add New → Project** → import the repo.
3. Vercel auto-detects Vite. Before deploying, add environment variables
   under **Settings → Environment Variables**:
   - All `VITE_...` values from your `.env`
   - `GUPSHUP_API_KEY`, `GUPSHUP_SOURCE_NUMBER`, `GUPSHUP_APP_NAME`
     (server-side only — do **not** prefix these with `VITE_`, or they'll
     be exposed to the browser)
4. Deploy. Copy your live URL (e.g. `barbrr.vercel.app`) and add it to
   Firebase's **Authorized domains** (step 1.4) and your Google Maps API
   key's HTTP referrer restriction (step 2.3).
5. Optional: buy a domain (Namecheap, ~₹700-900/year) and point it at
   Vercel — **Settings → Domains** in your Vercel project.

---

## 6. Getting your first real data in

1. Go to `/owner` on your live site, log in with your own phone (or a
   salon owner's, if you're onboarding them directly), and list a shop.
2. Go to `/admin`, log in with a phone number listed in
   `VITE_ADMIN_PHONES`, approve the shop.
3. Go to `/` and book a test slot to confirm the whole flow — including
   the WhatsApp confirmation — works end to end.

---

## What's deliberately left out of this MVP

- **Online payments** — you said cash after service, so nothing to build
  yet. When you're ready, Razorpay's checkout is a few hours of work to
  add.
- **Real admin roles** — currently a hardcoded phone allow-list checked in
  the browser. Fine to demo with, not fine as your only gate once real
  money or sensitive data is involved.
- **Queue position / live wait time** — the earlier landing-page demo had
  a "now serving #04" ticker; this app tracks bookings by date/time but
  doesn't yet compute live queue position. Worth adding once you have shops
  actually using it and can see how they run their day (fixed appointments
  vs. walk-in queue may need different UI).
