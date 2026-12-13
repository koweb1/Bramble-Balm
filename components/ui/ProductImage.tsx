"use client";

import Image from "next/image";
import { useState } from "react";

type Props = {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  compact?: boolean;
  className?: string;
};

// Parent must be `relative` with a fixed size or aspect ratio.
// If the image file is missing, a plum placeholder shows instead.
export default function ProductImage({
  src,
  alt,
  sizes,
  priority = false,
  compact = false,
  className = "",
}: Props) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className="on-dark absolute inset-0 flex items-center justify-center bg-linear-to-b from-plum to-noir"
      >
        <span
          className={`font-display text-gold ${compact ? "text-sm" : "text-4xl"}`}
        >
          B&amp;B
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
