import type { Timestamp } from "firebase-admin/firestore";
import type { Order } from "@/types/order";

// How an order is stored in Firestore (dates are Timestamps).
export type OrderDoc = Omit<Order, "id" | "createdAt" | "paidAt"> & {
  createdAt: Timestamp;
  paidAt: Timestamp | null;
  updatedAt: Timestamp;
};

// Turns a stored order into the plain shape pages and components use.
export function toOrder(id: string, data: OrderDoc): Order {
  return {
    id,
    number: data.number,
    userId: data.userId,
    contact: data.contact,
    address: data.address,
    zone: data.zone,
    items: data.items,
    subtotal: data.subtotal,
    deliveryFee: data.deliveryFee,
    total: data.total,
    paymentRef: data.paymentRef,
    paymentStatus: data.paymentStatus,
    status: data.status,
    oversell: data.oversell ?? false,
    createdAt: data.createdAt.toDate().toISOString(),
    paidAt: data.paidAt ? data.paidAt.toDate().toISOString() : null,
  };
}
