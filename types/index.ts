export type UserRole = "admin" | "agent" | "user";
export type TicketStatus = "valid" | "used" | "cancelled" | "expired";

export interface Event {
  id: string;
  title: string;
  description: string;
  price: number;          // NGN
  capacity: number;
  sold: number;
  date: string;           // ISO
  venue: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}



export interface Transaction {
  id: string;
  reference: string;
  eventId: string;
  userEmail: string;
  userName: string;
  amount: number;
  status: "pending" | "success" | "failed";
  paystackData?: Record<string, unknown>;
  ticketId?: string;
  createdAt: string;
}
export interface Ticket {
  id: string;
  eventId: string;
  eventTitle: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  qrCodeString: string;
  qrCodeDataUrl?: string;
  status: "valid" | "used" | "cancelled" | "expired";
  transactionRef: string;
  amountPaid: number;
  checkedInAt?: string;
  checkedInBy?: string;
  createdAt: string;
}