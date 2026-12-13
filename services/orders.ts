import { randomBytes } from "node:crypto";
import { Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import { verifyTransaction } from "@/lib/paystack";
import { getZoneIdForState } from "@/utils/checkout";
import type { CheckoutInput, Order, OrderItem } from "@/types/order";
import type { DeliveryZone, Product } from "@/types/product";

export class CheckoutError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

type OrderDoc = Omit<Order, "id" | "createdAt" | "paidAt"> & {
  createdAt: Timestamp;
  paidAt: Timestamp | null;
  updatedAt: Timestamp;
};

function toOrder(id: string, data: OrderDoc): Order {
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

/**
 * Builds a Pending order from product ids and quantities only.
 * Prices, delivery fee and total all come from Firestore, never the browser.
 */
export async function createPendingOrder(input: CheckoutInput): Promise<Order> {
  const db = getAdminDb();

  const productRefs = input.items.map((item) =>
    db.collection("products").doc(item.productId),
  );
  const productSnaps = await db.getAll(...productRefs);

  const items: OrderItem[] = [];

  for (const [index, snap] of productSnaps.entries()) {
    const requested = input.items[index];
    const product = snap.exists ? (snap.data() as Omit<Product, "id">) : null;

    if (!product || !product.active) {
      throw new CheckoutError(
        "One of the items in your cart is no longer available. Please review your cart.",
        409,
      );
    }

    if (product.stock < requested.quantity) {
      throw new CheckoutError(
        product.stock <= 0
          ? `${product.name} is sold out. Please remove it from your cart.`
          : `Only ${product.stock} of ${product.name} left. Please lower the quantity in your cart.`,
        409,
      );
    }

    items.push({
      productId: snap.id,
      slug: product.slug,
      name: product.name,
      image: product.images.front,
      price: product.price,
      quantity: requested.quantity,
    });
  }

  const zoneId = getZoneIdForState(input.address.state);
  const zoneSnap = await db.collection("deliveryZones").doc(zoneId).get();

  if (!zoneSnap.exists) {
    throw new Error(`Delivery zone is not configured: ${zoneId}`);
  }

  const zone = zoneSnap.data() as Omit<DeliveryZone, "id">;
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const deliveryFee = zone.fee;
  const total = subtotal + deliveryFee;

  const id = randomBytes(16).toString("hex");
  const paymentRef = `BB-${randomBytes(12).toString("hex")}`;
  const now = Timestamp.now();
  let orderNumber = "";

  const orderDoc: Omit<OrderDoc, "number"> = {
    userId: null,
    contact: input.contact,
    address: input.address,
    zone: { id: zoneId, name: zone.name },
    items,
    subtotal,
    deliveryFee,
    total,
    paymentRef,
    paymentStatus: "pending",
    status: "Pending",
    oversell: false,
    createdAt: now,
    paidAt: null,
    updatedAt: now,
  };

  await db.runTransaction(async (tx) => {
    const counterRef = db.collection("counters").doc("orders");
    const counterSnap = await tx.get(counterRef);
    const current = counterSnap.exists
      ? (counterSnap.data()?.value as number)
      : 1000;
    const next = current + 1;

    orderNumber = `BB-${next}`;

    tx.set(counterRef, { value: next });
    tx.set(db.collection("orders").doc(id), {
      ...orderDoc,
      number: orderNumber,
    });
  });

  return toOrder(id, { ...orderDoc, number: orderNumber });
}

export async function getOrderById(id: string): Promise<Order | null> {
  const snap = await getAdminDb().collection("orders").doc(id).get();
  if (!snap.exists) return null;
  return toOrder(snap.id, snap.data() as OrderDoc);
}

export async function getOrderByPaymentRef(
  reference: string,
): Promise<Order | null> {
  const snapshot = await getAdminDb()
    .collection("orders")
    .where("paymentRef", "==", reference)
    .limit(1)
    .get();

  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  return toOrder(doc.id, doc.data() as OrderDoc);
}

/**
 * Marks an order as paid, but only after Paystack confirms the payment
 * with the right amount and currency. Safe to call many times: stock is
 * reduced once, inside a transaction, so repeat calls and repeat webhooks
 * change nothing.
 */
export async function finalizeOrderPayment(
  orderId: string,
): Promise<Order | null> {
  const db = getAdminDb();
  const orderRef = db.collection("orders").doc(orderId);
  const snapshot = await orderRef.get();

  if (!snapshot.exists) return null;

  const data = snapshot.data() as OrderDoc;

  if (data.paymentStatus === "paid") return toOrder(orderId, data);

  const transaction = await verifyTransaction(data.paymentRef);

  if (transaction.status === "failed") {
    await orderRef.update({
      paymentStatus: "failed",
      updatedAt: Timestamp.now(),
    });
    return getOrderById(orderId);
  }

  if (transaction.status !== "success") {
    // Not paid (yet), for example abandoned. Leave the order Pending.
    return toOrder(orderId, data);
  }

  if (
    transaction.amount !== data.total ||
    transaction.currency !== "NGN" ||
    transaction.reference !== data.paymentRef
  ) {
    console.error("Paystack verification mismatch for order", orderId, {
      expectedAmount: data.total,
      paidAmount: transaction.amount,
      currency: transaction.currency,
    });
    await orderRef.update({
      paymentFlag: "verification_mismatch",
      updatedAt: Timestamp.now(),
    });
    return toOrder(orderId, data);
  }

  await db.runTransaction(async (tx) => {
    const fresh = await tx.get(orderRef);
    const order = fresh.data() as OrderDoc;

    // Another request already finished this order.
    if (order.paymentStatus === "paid") return;

    const productRefs = order.items.map((item) =>
      db.collection("products").doc(item.productId),
    );
    const productSnaps = await Promise.all(
      productRefs.map((ref) => tx.get(ref)),
    );

    let oversell = false;

    productSnaps.forEach((productSnap, index) => {
      const item = order.items[index];
      const stock = productSnap.exists
        ? (productSnap.data()?.stock as number)
        : 0;

      if (stock < item.quantity) oversell = true;

      if (productSnap.exists) {
        tx.update(productRefs[index], {
          stock: Math.max(0, stock - item.quantity),
        });
      }
    });

    const now = Timestamp.now();

    tx.update(orderRef, {
      paymentStatus: "paid",
      status: "Paid",
      oversell,
      paidAt: now,
      updatedAt: now,
    });
  });

  return getOrderById(orderId);
}
