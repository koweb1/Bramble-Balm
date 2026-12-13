"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import ProductImage from "@/components/ui/ProductImage";
import { useDeviceInfo } from "@/hooks/useDeviceInfo";
import type { ProductImages } from "@/types/product";

const ProductViewer3D = dynamic(
  () => import("@/components/sections/ProductViewer3D"),
  { ssr: false },
);

const views = [
  { key: "front", label: "Front view" },
  { key: "angled", label: "Angled view" },
  { key: "texture", label: "Texture close-up" },
] as const;

type ViewKey = (typeof views)[number]["key"];
type Selection = "3d" | ViewKey;

type Props = {
  slug: string;
  name: string;
  images: ProductImages;
};

function thumbClass(isActive: boolean) {
  return `relative h-20 w-16 shrink-0 overflow-hidden bg-plum transition-opacity duration-500 ease-luxe ${
    isActive
      ? "ring-2 ring-noir ring-offset-2 ring-offset-ivory"
      : "opacity-70 hover:opacity-100"
  }`;
}

export default function ProductGallery({ slug, name, images }: Props) {
  const device = useDeviceInfo();
  const [choice, setChoice] = useState<Selection>("3d");

  // Phones without WebGL, and people who prefer reduced motion, get the images.
  const can3d = device.ready && device.webgl && !device.reducedMotion;
  const active: Selection = choice === "3d" && !can3d ? "front" : choice;

  const activeView = views.find((view) => view.key === active);

  return (
    <div>
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-plum">
        {active === "3d" ? (
          <ProductViewer3D slug={slug} name={name} posterSrc={images.front} />
        ) : (
          <ProductImage
            key={active}
            src={images[active]}
            alt={`${images.alt}, ${activeView?.label.toLowerCase() ?? ""}`}
            sizes="(min-width: 768px) 50vw, 100vw"
            priority
          />
        )}
      </div>

      {active === "3d" && (
        <p className="mt-3 text-xs text-noir/70">
          Drag to turn the bottle, or use the arrow keys.
        </p>
      )}

      <div className="mt-4 flex gap-3">
        {can3d && (
          <button
            type="button"
            onClick={() => setChoice("3d")}
            aria-label="Show the rotating 3D view"
            aria-pressed={active === "3d"}
            className={`on-dark flex items-center justify-center bg-linear-to-b from-plum to-noir font-display text-lg text-gold ${thumbClass(
              active === "3d",
            )}`}
          >
            3D
          </button>
        )}

        {views.map((view) => (
          <button
            key={view.key}
            type="button"
            onClick={() => setChoice(view.key)}
            aria-label={`Show ${view.label.toLowerCase()}`}
            aria-pressed={active === view.key}
            className={thumbClass(active === view.key)}
          >
            <ProductImage src={images[view.key]} alt="" sizes="64px" compact />
          </button>
        ))}
      </div>
    </div>
  );
}
