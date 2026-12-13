import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { products } from "../data/products";
import type { DeliveryZone } from "../types/product";

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(
  /\\n/g,
  "\n",
);

if (!projectId || !clientEmail || !privateKey) {
  throw new Error("Missing FIREBASE_ADMIN_* variables in .env.local");
}

if (!getApps().length) {
  initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
}

const db = getFirestore();

// Fees are integer kobo.
const deliveryZones: DeliveryZone[] = [
  { id: "lagos", name: "Lagos", fee: 250000 },
  { id: "rest-of-nigeria", name: "Rest of Nigeria", fee: 450000 },
];

async function seed() {
  const batch = db.batch();

  for (const { id, ...data } of products) {
    batch.set(db.collection("products").doc(id), data);
  }

  for (const { id, ...data } of deliveryZones) {
    batch.set(db.collection("deliveryZones").doc(id), data);
  }

  await batch.commit();
  console.log(
    `Seeded ${products.length} products and ${deliveryZones.length} delivery zones.`,
  );
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
