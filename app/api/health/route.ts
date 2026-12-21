import { connection, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";

export async function GET() {
  // Always read the live settings, never a copy made at build time.
  await connection();

  const key = process.env.PAYSTACK_SECRET_KEY?.trim().replace(
    /^["']|["']$/g,
    "",
  );

  const report = {
    paystackKey: !key
      ? "MISSING"
      : key.startsWith("sk_test_")
        ? "present (test key)"
        : "present but NOT a test key (it must start with sk_test_)",
    firebaseAdminSettings:
      process.env.FIREBASE_ADMIN_PROJECT_ID &&
      process.env.FIREBASE_ADMIN_CLIENT_EMAIL &&
      process.env.FIREBASE_ADMIN_PRIVATE_KEY
        ? "present"
        : "MISSING",
    firestore: "not checked",
    paystack: "not checked",
  };

  try {
    await getAdminDb().collection("deliveryZones").doc("lagos").get();
    report.firestore = "ok";
  } catch {
    report.firestore = "FAILED (see the runtime logs)";
  }

  if (key?.startsWith("sk_test_")) {
    try {
      const response = await fetch(
        "https://api.paystack.co/transaction/verify/health-check",
        { headers: { Authorization: `Bearer ${key}` }, cache: "no-store" },
      );

      report.paystack =
        response.status === 401
          ? "KEY REJECTED by Paystack"
          : "key accepted by Paystack";
    } catch {
      report.paystack = "could not reach Paystack";
    }
  }

  return NextResponse.json(report);
}
