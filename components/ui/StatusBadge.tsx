import type { OrderStatus } from "@/types/order";

const styles: Record<OrderStatus, string> = {
  Pending: "border border-noir/40 text-noir/70",
  Paid: "bg-gold text-noir",
  Processing: "bg-plum text-ivory",
  Shipped: "bg-wine text-ivory",
  Delivered: "bg-noir text-ivory",
  Cancelled: "border border-wine text-wine",
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
}
