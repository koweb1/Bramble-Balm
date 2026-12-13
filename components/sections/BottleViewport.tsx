"use client";

import { PerspectiveCamera, View } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import ProductBottle from "@/components/sections/ProductBottles";
import {
  StudioBackdrop,
  StudioLights,
  StudioShadow,
} from "@/components/sections/StudioStage";
import { BOTTLE_SPECS } from "@/utils/bottle-specs";

// Each bottle sways at its own pace so the row never moves in step.
function phaseFor(slug: string): number {
  let hash = 0;

  for (const char of slug) {
    hash = (hash * 31 + char.charCodeAt(0)) % 628;
  }

  return hash / 100;
}

function Sway({ slug }: { slug: string }) {
  const group = useRef<THREE.Group>(null);
  const phase = phaseFor(slug);

  useFrame((state) => {
    if (!group.current) return;

    group.current.rotation.y =
      -0.35 + Math.sin(state.clock.elapsedTime * 0.5 + phase) * 0.55;
  });

  return (
    <group ref={group}>
      <ProductBottle slug={slug} />
    </group>
  );
}

// Fills the image box of a product card with a live 3D bottle.
export default function BottleViewport({ slug }: { slug: string }) {
  const height = BOTTLE_SPECS[slug]?.height ?? 3;
  const distance = (height * 1.36) / 2 / Math.tan(THREE.MathUtils.degToRad(13));

  return (
    <View className="absolute inset-0">
      <StudioBackdrop />
      <PerspectiveCamera
        makeDefault
        fov={26}
        near={0.1}
        far={60}
        position={[0, height / 2 + 0.05, distance]}
      />
      <StudioLights resolution={128} />
      <StudioShadow />
      <Sway slug={slug} />
    </View>
  );
}
