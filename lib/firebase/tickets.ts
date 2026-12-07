import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "./client";
import type { Ticket, TicketStatus } from "@/types";

const ticketsCol = collection(db, "tickets");

export async function saveTicket(ticket: Ticket) {
  await setDoc(doc(db, "tickets", ticket.id), ticket);
}

export async function getTicketById(id: string): Promise<Ticket | null> {
  const snap = await getDoc(doc(db, "tickets", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Ticket;
}

export async function getTicketByRef(transactionRef: string): Promise<Ticket | null> {
  const q = query(ticketsCol, where("transactionRef", "==", transactionRef), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as Ticket;
}

export async function getTicketByQR(qrCodeString: string): Promise<Ticket | null> {
  const q = query(ticketsCol, where("qrCodeString", "==", qrCodeString), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as Ticket;
}

export async function getTicketsByEvent(eventId: string): Promise<Ticket[]> {
  const q = query(ticketsCol, where("eventId", "==", eventId), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Ticket));
}

export async function getAllTickets(): Promise<Ticket[]> {
  const q = query(ticketsCol, orderBy("createdAt", "desc"), limit(100));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Ticket));
}

export async function checkInTicket(
  ticketId: string,
  checkedInBy: string
): Promise<{
  success: boolean;
  status: TicketStatus | "invalid";
  message: string;
  ticket?: Ticket;
}> {
  const ticket = await getTicketById(ticketId);

  if (!ticket) {
    return { success: false, status: "invalid", message: "Ticket not found" };
  }

  if (ticket.status === "used") {
    return {
      success: false,
      status: "used",
      message: "Ticket already checked in",
      ticket,
    };
  }

  if (ticket.status !== "valid") {
    return {
      success: false,
      status: ticket.status,
      message: `Ticket is ${ticket.status}`,
      ticket,
    };
  }

  await updateDoc(doc(db, "tickets", ticketId), {
    status: "used",
    checkedInAt: new Date().toISOString(),
    checkedInBy,
  });

  return {
    success: true,
    status: "valid",
    message: "Check-in successful",
    ticket: { ...ticket, status: "used" },
  };
}

/** Real-time listener for admin dashboard */
export function subscribeToTickets(
  callback: (tickets: Ticket[]) => void
): Unsubscribe {
  const q = query(ticketsCol, orderBy("createdAt", "desc"), limit(50));
  return onSnapshot(q, (snap) => {
    const tickets = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Ticket));
    callback(tickets);
  });
}