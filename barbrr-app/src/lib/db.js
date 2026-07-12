import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";

const salonsCol = collection(db, "salons");
const bookingsCol = collection(db, "bookings");

// ---- Salons ----
export function watchApprovedSalons(cb) {
  const q = query(salonsCol, where("status", "==", "approved"));
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
}

export function watchAllSalons(cb) {
  return onSnapshot(salonsCol, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
}

export function watchSalonByOwner(ownerUid, cb) {
  const q = query(salonsCol, where("ownerUid", "==", ownerUid));
  return onSnapshot(q, (snap) => {
    const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    cb(docs[0] || null);
  });
}

export async function createSalon({ name, location, ownerUid, ownerPhone }) {
  return addDoc(salonsCol, {
    name,
    location, // { address, lat, lng }
    ownerUid,
    ownerPhone,
    status: "pending",
    services: [],
    createdAt: serverTimestamp(),
  });
}

export async function setSalonStatus(salonId, status) {
  return updateDoc(doc(db, "salons", salonId), { status });
}

export async function deleteSalon(salonId) {
  return deleteDoc(doc(db, "salons", salonId));
}

export async function addServiceToSalon(salonId, services, service) {
  return updateDoc(doc(db, "salons", salonId), {
    services: [...services, service],
  });
}

// ---- Bookings ----
export function watchBookingsForSalon(salonId, cb) {
  const q = query(bookingsCol, where("salonId", "==", salonId), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
}

export function watchBookingsByPhone(phone, cb) {
  const q = query(bookingsCol, where("customerPhone", "==", phone));
  return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
}

export function watchAllBookings(cb) {
  return onSnapshot(bookingsCol, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
}

export async function createBooking(data) {
  return addDoc(bookingsCol, {
    ...data,
    status: "pending",
    createdAt: serverTimestamp(),
  });
}

export async function setBookingStatus(bookingId, status) {
  return updateDoc(doc(db, "bookings", bookingId), { status });
}
