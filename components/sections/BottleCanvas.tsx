"use client";

import { View } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import type { RefObject } from "react";

type Props = {
  /** The element that contains the cards. */
  hostRef: RefObject<HTMLElement>;
  /** False pauses rendering, for example when the cards are off screen. */
  active: boolean;
};

// One shared WebGL canvas for every bottle card on the page. It sits above the
// page content but below the navbar, and each card's <View> draws into its own box.
export default function BottleCanvas({ hostRef, active }: Props) {
  return (
    <Canvas
      aria-hidden="true"
      eventSource={hostRef}
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      <View.Port />
    </Canvas>
  );
}
