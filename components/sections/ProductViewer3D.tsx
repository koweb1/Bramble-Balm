"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import * as THREE from "three";
import ProductBottle from "@/components/sections/ProductBottles";
import {
  StudioBackdrop,
  StudioLights,
  StudioShadow,
} from "@/components/sections/StudioStage";
import ProductImage from "@/components/ui/ProductImage";
import { useDeviceInfo } from "@/hooks/useDeviceInfo";
import { BOTTLE_SPECS } from "@/utils/bottle-specs";

type Spin = {
  target: number;
  current: number;
  dragging: boolean;
  lastX: number;
};

// Turns slowly by itself, follows the finger or mouse while dragging, then eases back.
function Turntable({ slug, spin }: { slug: string; spin: { current: Spin } }) {
  const group = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const state = spin.current;

    if (!group.current) return;

    if (!state.dragging) state.target += Math.min(delta, 0.05) * 0.28;

    state.current += (state.target - state.current) * 0.12;
    group.current.rotation.y = state.current;
  });

  return (
    <group ref={group}>
      <ProductBottle slug={slug} />
    </group>
  );
}

type Props = {
  slug: string;
  name: string;
  posterSrc: string;
};

// Fills its (relative) parent. The poster image shows first and the 3D fades in over it.
export default function ProductViewer3D({ slug, name, posterSrc }: Props) {
  const device = useDeviceInfo();
  const boxRef = useRef<HTMLDivElement>(null);
  const spin = useRef<Spin>({
    target: 0.5,
    current: 0.5,
    dragging: false,
    lastX: 0,
  });
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);

  const height = BOTTLE_SPECS[slug]?.height ?? 3;
  const distance = (height * 1.36) / 2 / Math.tan(THREE.MathUtils.degToRad(13));

  // Pause the 3D while it is off screen.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    });

    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    spin.current.dragging = true;
    spin.current.lastX = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!spin.current.dragging) return;

    spin.current.target += (event.clientX - spin.current.lastX) * 0.012;
    spin.current.lastX = event.clientX;
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    spin.current.dragging = false;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      spin.current.target -= 0.35;
      event.preventDefault();
    } else if (event.key === "ArrowRight") {
      spin.current.target += 0.35;
      event.preventDefault();
    }
  }

  return (
    <div
      ref={boxRef}
      role="group"
      tabIndex={0}
      aria-label={`Rotating 3D view of ${name}. Drag, or use the left and right arrow keys, to turn the bottle.`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
      className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
    >
      <ProductImage
        src={posterSrc}
        alt=""
        sizes="(min-width: 768px) 50vw, 100vw"
        priority
      />

      <div
        className={`absolute inset-0 transition-opacity duration-1000 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      >
        <Canvas
          aria-hidden="true"
          frameloop={inView ? "always" : "never"}
          dpr={[1, device.tier === "high" ? 2 : 1.25]}
          gl={{
            antialias: device.tier === "high",
            powerPreference: "high-performance",
          }}
          camera={{
            fov: 26,
            near: 0.1,
            far: 60,
            position: [0, height / 2 + 0.05, distance],
          }}
          onCreated={() => {
            requestAnimationFrame(() => setReady(true));
          }}
        >
          <Suspense fallback={null}>
            <StudioBackdrop />
            <StudioLights resolution={256} />
            <StudioShadow />
            <Turntable slug={slug} spin={spin} />
          </Suspense>
        </Canvas>
      </div>
    </div>
  );
}
