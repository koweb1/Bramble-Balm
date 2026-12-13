import { NIGERIAN_STATES } from "@/utils/checkout";
import type { SavedAddress } from "@/types/user";

const PHONE_PATTERN = /^(?:\+?234|0)[789][01]\d{8}$/;

export type ProfileField = "name" | "phone" | "line1" | "city" | "state";
export type ProfileErrors = Partial<Record<ProfileField, string>>;

export type ProfileResult =
  | { ok: true; data: { name: string; savedAddress: SavedAddress | null } }
  | { ok: false; errors: ProfileErrors };

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};
}

// Used by the profile form and again by the server.
// The address is optional, but if any part is filled in, all of it is required.
export function validateProfileInput(input: unknown): ProfileResult {
  const errors: ProfileErrors = {};
  const root = asRecord(input);
  const address = asRecord(root.address);

  const name = text(root.name);
  const phone = text(address.phone).replace(/[\s-]/g, "");
  const line1 = text(address.line1);
  const city = text(address.city);
  const state = text(address.state);

  if (name.length < 2 || name.length > 100) {
    errors.name = "Enter your full name.";
  }

  const hasAddress = [phone, line1, city, state].some((value) => value !== "");

  if (hasAddress) {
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
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      name,
      savedAddress: hasAddress ? { phone, line1, city, state } : null,
    },
  };
}
