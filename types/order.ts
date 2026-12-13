export type OrderStatus =
  | "Pending"
  | "Paid"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export type PaymentStatus = "pending" | "paid" | "failed";

export type OrderItem = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  /** Integer kobo, a snapshot at the time of the order. */
  price: number;
  quantity: number;
};

export type OrderContact = {
  name: string;
  email: string;
  phone: string;
};

export type OrderAddress = {
  line1: string;
  city: string;
  state: string;
};

export type Order = {
  id: string;
  number: string;
  userId: string | null;
  contact: OrderContact;
  address: OrderAddress;
  zone: { id: string; name: string };
  items: OrderItem[];
  /** Integer kobo. */
  subtotal: number;
  /** Integer kobo. */
  deliveryFee: number;
  /** Integer kobo. */
  total: number;
  paymentRef: string;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  /** True when stock ran out between checkout and payment. For the admin. */
  oversell: boolean;
  createdAt: string;
  paidAt: string | null;
};

export type CheckoutInput = {
  items: { productId: string; quantity: number }[];
  contact: OrderContact;
  address: OrderAddress;
};
