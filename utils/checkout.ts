import { MAX_PER_ITEM } from "@/utils/products";
import type { CheckoutInput } from "@/types/order";

export const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT Abuja",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
] as const;

/** Lagos has its own fee. Every other state uses the "rest of Nigeria" fee. */
export function getZoneIdForState(state: string): "lagos" | "rest-of-nigeria" {
  return state === "Lagos" ? "lagos" : "rest-of-nigeria";
}

export type CheckoutField =
  | "name"
  | "email"
  | "phone"
  | "line1"
  | "city"
  | "state"
  | "items";

export type FieldErrors = Partial<Record<CheckoutField, string>>;

export type ValidationResult =
  | { ok: true; data: CheckoutInput }
  | { ok: false; errors: FieldErrors };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^(?:\+?234|0)[789][01]\d{8}$/;
const PRODUCT_ID_PATTERN = /^[a-z0-9-]{1,100}$/;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

// Used by the form in the browser and again by the server. Never trust the browser.
export function validateCheckoutInput(input: unknown): ValidationResult {
  const errors: FieldErrors = {};
  const root = asRecord(input);
  const contact = asRecord(root.contact);
  const address = asRecord(root.address);

  const name = text(contact.name);
  const email = text(contact.email).toLowerCase();
  const phone = text(contact.phone).replace(/[\s-]/g, "");
  const line1 = text(address.line1);
  const city = text(address.city);
  const state = text(address.state);

  if (name.length < 2 || name.length > 100) {
    errors.name = "Enter your full name.";
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.email = "Enter a valid email address.";
  }
  if (!PHONE_PATTERN.test(phone)) {
    errors.phone =
      "Enter a valid Nigerian phone number, for example 08012345678.";
  }
  if (line1.length < 5 || line1.length > 200) {
    errors.line1 = "Enter your delivery address.";
  }
  if (city.length < 2 || city.length > 100) {
    errors.city = "Enter your city or town.";
  }
  if (!(NIGERIAN_STATES as readonly string[]).includes(state)) {
    errors.state = "Choose your state.";
  }

  const rawItems = Array.isArray(root.items) ? root.items : [];
  const merged = new Map<string, number>();
  let itemsValid = rawItems.length >= 1 && rawItems.length <= 20;

  for (const raw of rawItems) {
    const item = asRecord(raw);
    const productId = typeof item.productId === "string" ? item.productId : "";
    const quantity = item.quantity;

    if (
      !PRODUCT_ID_PATTERN.test(productId) ||
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_PER_ITEM
    ) {
      itemsValid = false;
      continue;
    }

    merged.set(
      productId,
      Math.min((merged.get(productId) ?? 0) + quantity, MAX_PER_ITEM),
    );
  }

  if (!itemsValid) {
    errors.items =
      "Your cart looks empty or invalid. Please review your cart and try again.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      items: Array.from(merged, ([productId, quantity]) => ({
        productId,
        quantity,
      })),
      contact: { name, email, phone },
      address: { line1, city, state },
    },
  };
}
