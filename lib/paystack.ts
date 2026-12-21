import { createHmac, timingSafeEqual } from "node:crypto";

// Server only. The secret key must never reach the browser.
const PAYSTACK_BASE = "https://api.paystack.co";

function getSecretKey(): string {
    const key = process.env.PAYSTACK_SECRET_KEY?.trim().replace(
      /^["']|["']$/g,
      "",
    );
    
  if (!key) {
    throw new Error("Missing PAYSTACK_SECRET_KEY");
  }

  // This project uses test keys only. Remove this guard only when going live.
  if (!key.startsWith("sk_test_")) {
    throw new Error("PAYSTACK_SECRET_KEY must be a test key (sk_test_...)");
  }

  return key;
}

type PaystackResponse<T> = {
  status: boolean;
  message?: string;
  data: T;
};

export type InitializedTransaction = {
  authorization_url: string;
  access_code: string;
  reference: string;
};

export type VerifiedTransaction = {
  status: string;
  /** Integer kobo. */
  amount: number;
  currency: string;
  reference: string;
};

export async function initializeTransaction(params: {
  email: string;
  /** Integer kobo. */
  amount: number;
  reference: string;
  callbackUrl: string;
  metadata: Record<string, string>;
}): Promise<InitializedTransaction> {
  const response = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getSecretKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: params.amount,
      currency: "NGN",
      reference: params.reference,
      callback_url: params.callbackUrl,
      metadata: params.metadata,
    }),
    cache: "no-store",
  });

  const json =
    (await response.json()) as PaystackResponse<InitializedTransaction>;

  if (!response.ok || !json.status) {
    throw new Error(
      `Paystack initialize failed: ${json.message ?? response.status}`,
    );
  }

  return json.data;
}

export async function verifyTransaction(
  reference: string,
): Promise<VerifiedTransaction> {
  const response = await fetch(
    `${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${getSecretKey()}` },
      cache: "no-store",
    },
  );

  const json = (await response.json()) as PaystackResponse<VerifiedTransaction>;

  if (!response.ok || !json.status) {
    throw new Error(
      `Paystack verify failed: ${json.message ?? response.status}`,
    );
  }

  return json.data;
}

/** Checks the x-paystack-signature header against the raw request body. */
export function isValidSignature(
  rawBody: string,
  signature: string | null,
): boolean {
  if (!signature) return false;

  const expected = createHmac("sha512", getSecretKey())
    .update(rawBody)
    .digest("hex");

  const received = Buffer.from(signature, "hex");
  const wanted = Buffer.from(expected, "hex");

  return received.length === wanted.length && timingSafeEqual(received, wanted);
}
