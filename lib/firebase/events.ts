import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  increment,
} from "firebase/firestore";
import { db } from "./client";
import type { Event } from "@/types";

const eventsCol = collection(db, "events");

export async function getActiveEvents(): Promise<Event[]> {
  const q = query(eventsCol, where("isActive", "==", true), orderBy("date", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Event));
}

export async function getAllEvents(): Promise<Event[]> {
  const q = query(eventsCol, orderBy("date", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Event));
}

export async function getEventById(id: string): Promise<Event | null> {
  const snap = await getDoc(doc(db, "events", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Event;
}

export async function createEvent(
  data: Omit<Event, "id" | "sold" | "createdAt" | "updatedAt">
): Promise<string> {
  const ref = await addDoc(eventsCol, {
    ...data,
    sold: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  return ref.id;
}

export async function updateEvent(id: string, data: Partial<Event>) {
  await updateDoc(doc(db, "events", id), {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteEvent(id: string) {
  await deleteDoc(doc(db, "events", id));
}

export async function incrementSold(eventId: string) {
  await updateDoc(doc(db, "events", eventId), {
    sold: increment(1),
    updatedAt: new Date().toISOString(),
  });
}