import { cacheLife } from "next/cache";
import { getAdminDb } from "@/lib/firebase-admin";
import type { DeliveryZone } from "@/types/product";

export async function getDeliveryZones(): Promise<DeliveryZone[]> {
  "use cache";
  cacheLife("minutes");

  const snapshot = await getAdminDb().collection("deliveryZones").get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<DeliveryZone, "id">),
  }));
}
