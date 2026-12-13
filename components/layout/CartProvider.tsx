"use client";

import { createContext, useMemo, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import type { CartItem } from "@/types/cart";
import { MAX_PER_ITEM } from "@/utils/products";

const STORAGE_KEY = "bramble-balm-cart-v1";

export type CartContextValue = {
  items: CartItem[];
  /** False on the server and during hydration, true once the cart is read. */
  ready: boolean;
  totalItems: number;
  /** Integer kobo. Display only. The server recalculates at checkout. */
  subtotal: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
};

export const CartContext = createContext<CartContextValue | null>(null);

/* ---- Small store backed by localStorage, with an in-memory fallback ---- */

const listeners = new Set<() => void>();
let memoryCart = "[]";
let useMemory = false;

function readRaw(): string {
  if (useMemory) return memoryCart;
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    useMemory = true;
    return memoryCart;
  }
}

function writeItems(items: CartItem[]) {
  const raw = JSON.stringify(items);
  memoryCart = raw;

  if (!useMemory) {
    try {
      window.localStorage.setItem(STORAGE_KEY, raw);
    } catch {
      useMemory = true;
    }
  }

  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function noopSubscribe() {
  return () => {};
}

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    typeof item.productId === "string" &&
    typeof item.slug === "string" &&
    typeof item.name === "string" &&
    typeof item.size === "string" &&
    typeof item.price === "number" &&
    typeof item.image === "string" &&
    typeof item.imageAlt === "string" &&
    typeof item.quantity === "number" &&
    typeof item.maxQuantity === "number"
  );
}

function parseItems(raw: string): CartItem[] {
  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isCartItem) : [];
  } catch {
    return [];
  }
}

function clampQuantity(quantity: number, maxQuantity: number): number {
  const max = Math.max(1, Math.min(maxQuantity, MAX_PER_ITEM));
  return Math.min(Math.max(1, Math.floor(quantity)), max);
}

/* ---- Actions ---- */

function addItem(item: Omit<CartItem, "quantity">, quantity = 1) {
  const items = parseItems(readRaw());
  const existing = items.find((entry) => entry.productId === item.productId);

  if (existing) {
    writeItems(
      items.map((entry) =>
        entry.productId === item.productId
          ? {
              ...item,
              quantity: clampQuantity(
                entry.quantity + quantity,
                item.maxQuantity,
              ),
            }
          : entry,
      ),
    );
    return;
  }

  writeItems([
    ...items,
    { ...item, quantity: clampQuantity(quantity, item.maxQuantity) },
  ]);
}

function setQuantity(productId: string, quantity: number) {
  writeItems(
    parseItems(readRaw()).map((entry) =>
      entry.productId === productId
        ? { ...entry, quantity: clampQuantity(quantity, entry.maxQuantity) }
        : entry,
    ),
  );
}

function removeItem(productId: string) {
  writeItems(
    parseItems(readRaw()).filter((entry) => entry.productId !== productId),
  );
}

function clearCart() {
  writeItems([]);
}

export default function CartProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "[]");
  const ready = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const value = useMemo<CartContextValue>(() => {
    const items = parseItems(raw);

    return {
      items,
      ready,
      totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      ),
      addItem,
      setQuantity,
      removeItem,
      clearCart,
    };
  }, [raw, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
