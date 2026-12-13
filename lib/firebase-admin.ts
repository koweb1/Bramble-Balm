import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, initializeFirestore } from "firebase-admin/firestore";
import type { Firestore } from "firebase-admin/firestore";

// Server only. Never import this file from a "use client" component.
function getAdminApp() {
  const existing = getApps()[0];
  if (existing) return existing;

  const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(
    /\\n/g,
    "\n",
  );

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error("Missing FIREBASE_ADMIN_* environment variables");
  }

  return initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

// Kept on globalThis so hot reloads reuse the same instance.
const globalForDb = globalThis as unknown as { bbAdminDb?: Firestore };

export function getAdminDb(): Firestore {
  if (globalForDb.bbAdminDb) return globalForDb.bbAdminDb;

  const app = getAdminApp();
  let db: Firestore;

  try {
    // REST instead of gRPC: more reliable on unstable networks and VPNs.
    db = initializeFirestore(app, { preferRest: true });
  } catch (error) {
    console.warn(
      "Firestore REST mode could not be applied, using the default transport:",
      error,
    );
    db = getFirestore(app);
  }

  globalForDb.bbAdminDb = db;
  return db;
}

export function getAdminAuth() {
  return getAuth(getAdminApp());
}
