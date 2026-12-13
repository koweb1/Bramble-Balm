export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  size: string;
  /** Integer kobo when the item was added. The server recalculates at checkout. */
  price: number;
  image: string;
  imageAlt: string;
  quantity: number;
  /** Stock when the item was added, capped for the quantity selector. */
  maxQuantity: number;
};
