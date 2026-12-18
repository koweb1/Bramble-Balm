"use client";

import dynamic from "next/dynamic";
import { useBottleHost } from "@/components/sections/BottleHost";

const BottleViewport = dynamic(
  () => import("@/components/sections/BottleViewport"),
  { ssr: false },
);

// Sits inside a product card's image box. Renders nothing unless the page
// wrapped its cards in <BottleHost> and the device can handle live 3D.
// On phones only the card the shelf has put in focus shows its bottle.
export default function CardBottle({ slug }: { slug: string }) {
  const { enabled, focusMode, focus } = useBottleHost();

  if (!enabled) return null;
  if (focusMode && focus !== slug) return null;

  return <BottleViewport slug={slug} />;
}
