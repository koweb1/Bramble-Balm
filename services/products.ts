import { cacheLife } from "next/cache";
import { getAdminDb } from "@/lib/firebase-admin";
import type { Product } from "@/types/product";

type ProductData = Omit<Product, "id">;

export async function getActiveProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");

  const snapshot = await getAdminDb()
    .collection("products")
    .where("active", "==", true)
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as ProductData),
  }));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("minutes");

  const snapshot = await getAdminDb()
    .collection("products")
    .where("slug", "==", slug)
    .where("active", "==", true)
    .limit(1)
    .get();

  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  return { id: doc.id, ...(doc.data() as ProductData) };
}
