import { Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { toOrder } from "@/lib/order-mapper";
import type { OrderDoc } from "@/lib/order-mapper";
import type { Order } from "@/types/order";
import type { SavedAddress, UserProfile } from "@/types/user";

type UserDoc = {
  name: string;
  email: string;
  role: "customer" | "admin";
  savedAddress: SavedAddress | null;
  createdAt: Timestamp;
};

function toProfile(id: string, data: UserDoc): UserProfile {
  return {
    id,
    name: data.name ?? "",
    email: data.email ?? "",
    role: data.role === "admin" ? "admin" : "customer",
    savedAddress: data.savedAddress ?? null,
  };
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getAdminDb().collection("users").doc(uid).get();
  if (!snap.exists) return null;
  return toProfile(uid, snap.data() as UserDoc);
}

/** Creates the user record on first login. Everyone starts as a customer. */
export async function ensureUserProfile(
  uid: string,
  email: string,
  name: string,
): Promise<UserProfile> {
  const ref = getAdminDb().collection("users").doc(uid);
  const snap = await ref.get();

  if (snap.exists) return toProfile(uid, snap.data() as UserDoc);

  const doc: UserDoc = {
    name: name.trim().slice(0, 100),
    email,
    role: "customer",
    savedAddress: null,
    createdAt: Timestamp.now(),
  };

  await ref.set(doc);
  return toProfile(uid, doc);
}

export async function updateUserProfile(
  uid: string,
  data: { name: string; savedAddress: SavedAddress | null },
): Promise<void> {
  await getAdminDb()
    .collection("users")
    .doc(uid)
    .set({ name: data.name, savedAddress: data.savedAddress }, { merge: true });
}

/** Links an order to the customer who was logged in at checkout. */
export async function attachOrderToUser(
  orderId: string,
  uid: string,
): Promise<void> {
  await getAdminDb().collection("orders").doc(orderId).update({ userId: uid });
}

/** Paid orders for one customer, newest first. Abandoned checkouts are left out. */
export async function getOrdersForUser(uid: string): Promise<Order[]> {
  const snapshot = await getAdminDb()
    .collection("orders")
    .where("userId", "==", uid)
    .get();

  return snapshot.docs
    .map((doc) => toOrder(doc.id, doc.data() as OrderDoc))
    .filter((order) => order.paymentStatus === "paid")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
