import type { CartItem } from "@/types/cart";
import type { Product } from "@/types/product";

export const HERO_SLUG = "blackberry-dew-serum";
export const MAX_PER_ITEM = 10;

export type SortOption = "featured" | "price-asc" | "price-desc" | "name";

export const sortOptions: { value: SortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
];

export function getCategories(products: Product[]): string[] {
  return Array.from(new Set(products.map((product) => product.category)));
}

export function filterProducts(
  products: Product[],
  query: string,
  category: string,
): Product[] {
  const search = query.trim().toLowerCase();

  return products.filter((product) => {
    const matchesCategory = category === "All" || product.category === category;
    const matchesQuery =
      search === "" ||
      [
        product.name,
        product.category,
        product.shortDescription,
        ...product.ingredients,
      ].some((field) => field.toLowerCase().includes(search));

    return matchesCategory && matchesQuery;
  });
}

export function sortProducts(products: Product[], sort: SortOption): Product[] {
  const list = [...products];

  switch (sort) {
    case "price-asc":
      return list.sort((a, b) => a.price - b.price);
    case "price-desc":
      return list.sort((a, b) => b.price - a.price);
    case "name":
      return list.sort((a, b) => a.name.localeCompare(b.name));
    default:
      // Featured: the hero serum first, then A to Z.
      return list.sort(
        (a, b) =>
          Number(b.slug === HERO_SLUG) - Number(a.slug === HERO_SLUG) ||
          a.name.localeCompare(b.name),
      );
  }
}

export function getRelatedProducts(
  products: Product[],
  current: Product,
  limit = 3,
): Product[] {
  const others = products.filter((product) => product.id !== current.id);
  const sameCategory = others.filter(
    (product) => product.category === current.category,
  );
  const rest = others.filter(
    (product) => product.category !== current.category,
  );

  return [...sameCategory, ...rest].slice(0, limit);
}

export function toCartItem(product: Product): Omit<CartItem, "quantity"> {
  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    size: product.size,
    price: product.price,
    image: product.images.front,
    imageAlt: product.images.alt,
    maxQuantity: product.stock,
  };
}
