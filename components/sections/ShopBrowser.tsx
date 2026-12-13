"use client";

import { useMemo, useState } from "react";
import { FiSearch } from "react-icons/fi";
import ProductCard from "@/components/ui/ProductCard";
import {
  filterProducts,
  getCategories,
  sortOptions,
  sortProducts,
} from "@/utils/products";
import type { SortOption } from "@/utils/products";
import type { Product } from "@/types/product";

export default function ShopBrowser({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortOption>("featured");

  const categories = useMemo(
    () => ["All", ...getCategories(products)],
    [products],
  );

  const visible = useMemo(
    () => sortProducts(filterProducts(products, query, category), sort),
    [products, query, category, sort],
  );

  function clearFilters() {
    setQuery("");
    setCategory("All");
  }

  return (
    <section aria-label="Browse products">
      <div className="flex flex-col gap-6 border-b border-noir/15 pb-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <label htmlFor="shop-search" className="sr-only">
            Search products
          </label>
          <FiSearch
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-noir/60"
          />
          <input
            id="shop-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products or ingredients"
            className="h-12 w-full rounded-full border border-noir/30 bg-transparent pl-11 pr-4 text-sm placeholder:text-noir/60"
          />
        </div>

        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap gap-2"
        >
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
              className={`h-11 rounded-full border px-5 text-sm transition-colors duration-500 ease-luxe ${
                category === name
                  ? "border-noir bg-noir text-ivory"
                  : "border-noir/30 hover:border-noir"
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="shop-sort" className="text-sm">
            Sort by
          </label>
          <select
            id="shop-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortOption)}
            className="h-11 rounded-full border border-noir/30 bg-transparent px-4 text-sm"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-6 text-sm text-noir/70" role="status">
        {visible.length} {visible.length === 1 ? "product" : "products"}
      </p>

      {visible.length > 0 ? (
        <ul className="mt-6 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((product, index) => (
            <li key={product.id}>
              <ProductCard
                product={product}
                index={index}
                priority={index < 3}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="py-20 text-center">
          <p className="font-display text-2xl">No products match your search</p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 min-h-11 text-sm underline underline-offset-4 hover:text-wine"
          >
            Clear search and filters
          </button>
        </div>
      )}
    </section>
  );
}
