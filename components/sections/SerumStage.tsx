"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import SerumBottle, {
  DROPPER_BASE_Y,
  PIPETTE_LENGTH,
} from "@/components/sections/SerumBottle";
import { StudioShadow } from "@/components/sections/StudioStage";
import type { Tier } from "@/hooks/useDeviceInfo";
import type { Anchor, StoryRig } from "@/utils/story-rig";

// The bottle stands on this surface, and the drop lands on it.
const FLOOR_Y = 0;
// How far the dropper lifts out of the bottle.
const LIFT_TRAVEL = 1.7;

// A candle never burns evenly: several waves of different speeds.
function flicker(t: number): number {
  return (
    1 +
    0.09 * Math.sin(t * 11.3) +
    0.06 * Math.sin(t * 17.9 + 1.7) +
    0.05 * Math.sin(t * 5.1 + 0.4) +
    0.03 * Math.sin(t * 29)
  );
}

/* ---------- Ripple: rings drawn in a shader on a flat disc ---------- */

const rippleVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const rippleFragment = `
  uniform float uProgress;
  uniform vec3 uWine;
  uniform vec3 uGold;
  varying vec2 vUv;
  void main() {
    float d = distance(vUv, vec2(0.5)) * 2.0;
    float front = uProgress * 1.05;
    float ring1 = smoothstep(0.05, 0.0, abs(d - front));
    float ring2 = smoothstep(0.04, 0.0, abs(d - front * 0.72)) * 0.7;
    float ring3 = smoothstep(0.035, 0.0, abs(d - front * 0.46)) * 0.5;
    float edge = 1.0 - smoothstep(0.55, 1.0, d);
    float life = 1.0 - smoothstep(0.8, 1.0, uProgress);
    float core = smoothstep(0.1, 0.0, d) * (1.0 - uProgress);
    float alpha = (ring1 + ring2 + ring3) * edge * life + core;
    vec3 color = mix(uWine, uGold, clamp(ring1 + core, 0.0, 1.0));
    gl_FragColor = vec4(color, alpha);
  }
`;

/* ---------- Out-of-focus candle flames in the background ---------- */

type BokehItem = {
  x: number;
  y: number;
  z: number;
  size: number;
  color: string;
  base: number;
  speed: number;
  phase: number;
  glow: boolean;
};

function useBokeh(count: number): BokehItem[] {
  return useMemo(() => {
    const colors = ["#ffb35c", "#e6c98a", "#ffcf8a", "#d9885a", "#c2417a"];
    let seed = 11;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const items: BokehItem[] = [
      // A big soft glow behind the bottle: the candle's light spilling into the room.
      {
        x: 3.6,
        y: 2.8,
        z: -2.5,
        size: 9,
        color: "#ff9d4d",
        base: 0.16,
        speed: 0.7,
        phase: 1,
        glow: true,
      },
    ];

    for (let i = 0; i < count; i++) {
      items.push({
        x: (random() - 0.5) * 20,
        y: 0.2 + random() * 6,
        z: -3 - random() * 7,
        size: 0.5 + random() * 1.5,
        color: colors[Math.floor(random() * colors.length)],
        base: 0.12 + random() * 0.22,
        speed: 0.6 + random() * 1.2,
        phase: random() * 10,
        glow: false,
      });
    }

    return items;
  }, [count]);
}

function makeDiscTexture(rim: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;

  const ctx = canvas.getContext("2d");

  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);

    if (rim) {
      // Bokeh: a soft disc with a brighter edge.
      gradient.addColorStop(0, "rgba(255,255,255,0.35)");
      gradient.addColorStop(0.7, "rgba(255,255,255,0.45)");
      gradient.addColorStop(0.88, "rgba(255,255,255,0.85)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
    } else {
      gradient.addColorStop(0, "rgba(255,255,255,0.9)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Bokeh({ tier, rig }: { tier: Tier; rig: StoryRig }) {
  const group = useRef<THREE.Group>(null);
  const items = useBokeh(tier === "high" ? 14 : 7);
  const discTexture = useMemo(() => makeDiscTexture(true), []);
  const glowTexture = useMemo(() => makeDiscTexture(false), []);

  useFrame((state) => {
    const holder = group.current;
    if (!holder) return;

    const t = state.clock.elapsedTime;
    // On a tall screen the flames are gathered closer to the middle, so some are always in view.
    const spread = rig.compact ? 0.4 : 1;

    holder.children.forEach((child, index) => {
      const item = items[index];
      if (!item) return;

      const material = (child as THREE.Sprite).material as THREE.SpriteMaterial;
      material.opacity = item.base * flicker(t * item.speed + item.phase);
      child.position.x = item.x * spread;
      child.position.y = item.y + Math.sin(t * 0.15 + item.phase) * 0.15;
    });
  });

  return (
    <group ref={group}>
      {items.map((item, index) => (
        <sprite
          key={index}
          position={[item.x, item.y, item.z]}
          scale={[item.size, item.size, 1]}
        >
          <spriteMaterial
            map={item.glow ? glowTexture : discTexture}
            color={item.color}
            transparent
            opacity={item.base}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
    </group>
  );
}

/* ---------- The scene ---------- */

function setAnchor(
  slot: Anchor,
  object: THREE.Object3D,
  scratch: THREE.Vector3,
  camera: THREE.Camera,
  x: number,
  y: number,
  z: number,
) {
  scratch.set(x, y, z);
  object.localToWorld(scratch);
  scratch.project(camera);
  slot.x = THREE.MathUtils.clamp(scratch.x * 0.5 + 0.5, 0, 1);
  slot.y = THREE.MathUtils.clamp(-scratch.y * 0.5 + 0.5, 0, 1);
}

function StoryScene({ rig, tier }: { rig: StoryRig; tier: Tier }) {
  const group = useRef<THREE.Group>(null);
  const dropper = useRef<THREE.Group>(null);
  const drop = useRef<THREE.Mesh>(null);
  const ripple = useRef<THREE.Mesh>(null);
  const sweep = useRef<THREE.PointLight>(null);
  const candle = useRef<THREE.PointLight>(null);
  const rim = useRef<THREE.PointLight>(null);

  const scratch = useMemo(() => new THREE.Vector3(), []);
  const rippleUniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uWine: { value: new THREE.Color("#c2417a") },
      uGold: { value: new THREE.Color("#ecd29a") },
    }),
    [],
  );

  // Every frame, read the values the scroll timeline wrote and apply them.
  // The timeline decides the camera for each layout, so nothing here depends on the screen shape.
  useFrame((state) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const t = state.clock.elapsedTime;

    // Camera
    cam.position.set(0, rig.camY, rig.camZ);
    cam.fov = rig.fov;
    cam.lookAt(0, rig.lookY, 0);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();

    // Bottle: floats and turns very slightly, and settles when the camera is close.
    const calm = THREE.MathUtils.clamp((rig.camZ - 3.5) / 5, 0.1, 1);
    const bob = Math.sin(t * 0.9) * 0.05 * calm;
    const bottle = group.current;
    const pipette = dropper.current;

    if (bottle) {
      bottle.position.set(rig.bottleX, bob, 0);
      bottle.rotation.y = rig.bottleRotY + Math.sin(t * 0.45) * 0.045 * calm;
    }

    // Dropper: lifts straight up, then swings to the side.
    const swing = THREE.MathUtils.smoothstep(rig.lift, 0.78, 1);

    if (pipette) {
      pipette.position.set(
        (rig.compact ? 0.75 : 1.1) * swing,
        DROPPER_BASE_Y + rig.lift * LIFT_TRAVEL,
        0,
      );
      pipette.rotation.z = -0.14 * swing;
    }

    if (bottle) bottle.updateMatrixWorld(true);

    // Where the tip of the pipette is in the world.
    let tipX = 0;
    let tipY = DROPPER_BASE_Y - PIPETTE_LENGTH;
    let tipZ = 0;

    if (pipette) {
      scratch.set(0, -PIPETTE_LENGTH, 0);
      pipette.localToWorld(scratch);
      tipX = scratch.x;
      tipY = scratch.y;
      tipZ = scratch.z;
    }

    // The drop: forms at the tip, stretches a little as it falls.
    const blob = drop.current;

    if (blob) {
      const visible = rig.dropGrow > 0.01 && rig.dropFall < 0.995;
      blob.visible = visible;

      if (visible) {
        const size = rig.dropGrow * 0.085;
        const startY = tipY - 0.05;
        const endY = FLOOR_Y + size * 1.2;

        blob.position.set(tipX, startY - rig.dropFall * (startY - endY), tipZ);
        blob.scale.set(size, size * (1.25 + 0.8 * rig.dropFall), size);
      }
    }

    // The ripple rings on the surface under the drop.
    const rings = ripple.current;

    if (rings) {
      rings.visible = rig.ripple > 0.001;
      rings.position.set(tipX, FLOOR_Y + 0.005, tipZ);
      rippleUniforms.uProgress.value = rig.ripple;
    }

    // Tell the page where the drop lands on screen, for the ivory wash.
    scratch.set(tipX, FLOOR_Y, tipZ).project(cam);
    rig.impactX = THREE.MathUtils.clamp(scratch.x * 0.5 + 0.5, 0.05, 0.95);
    rig.impactY = THREE.MathUtils.clamp(-scratch.y * 0.5 + 0.5, 0.05, 0.98);

    // Where three points on the bottle are on screen, for the ingredient callouts.
    if (bottle && pipette) {
      setAnchor(rig.anchors[0], bottle, scratch, cam, 0.3, 0.85, 0.38);
      setAnchor(rig.anchors[1], bottle, scratch, cam, 0.3, 1.84, 0.33);
      setAnchor(rig.anchors[2], pipette, scratch, cam, 0, -0.7, 0);
    }

    // Candlelight: a warm light that wavers, plus a warm rim from behind.
    if (candle.current) {
      candle.current.intensity = 110 * flicker(t);
      candle.current.position.set(
        3.4 + Math.sin(t * 0.7) * 0.25,
        2.6 + Math.sin(t * 1.3) * 0.15,
        3.6,
      );
    }

    if (rim.current) rim.current.intensity = 50 * flicker(t * 0.8 + 2);

    // Opening: a warm gold light sweeps across the glass and catches it.
    if (sweep.current) {
      sweep.current.position.set(
        THREE.MathUtils.lerp(-4.5, 4.5, rig.sweep),
        2.4,
        3.2,
      );
      sweep.current.intensity = Math.sin(Math.PI * rig.sweep) * 190;
    }
  });

  return (
    <>
      <ambientLight intensity={0.14} />
      <directionalLight position={[3, 4, 5]} intensity={0.6} color="#ffe3bd" />
      <pointLight ref={candle} color="#ffb060" distance={16} decay={2} />
      <pointLight
        ref={rim}
        position={[-4, 3, -3]}
        color="#ff9a55"
        distance={14}
        decay={2}
      />
      <pointLight
        ref={sweep}
        color="#f3d79b"
        distance={14}
        decay={2}
        intensity={0}
      />

      {/* Soft warm studio reflections made from light panels, so no file is downloaded */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#0e0510"]} />
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#ffe2b8"
          position={[-4.5, 1.8, 2]}
          rotation={[0, Math.PI * 0.4, 0]}
          scale={[1.2, 7, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#ffc27a"
          position={[4.5, 1.5, 1]}
          rotation={[0, -Math.PI * 0.4, 0]}
          scale={[1, 7, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#fff3e0"
          position={[0, 6, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="ring"
          intensity={0.9}
          color="#ffb070"
          position={[0, 1.5, -6]}
          scale={6}
        />
      </Environment>

      <Bokeh tier={tier} rig={rig} />

      <group ref={group}>
        <SerumBottle tier={tier} dropperRef={dropper} />
        <StudioShadow radius={1.6} />
      </group>

      <mesh ref={drop} visible={false}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshStandardMaterial
          color="#a63566"
          emissive="#8e2c55"
          emissiveIntensity={0.8}
          roughness={0.1}
        />
      </mesh>

      <mesh ref={ripple} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <circleGeometry args={[6, 96]} />
        <shaderMaterial
          vertexShader={rippleVertex}
          fragmentShader={rippleFragment}
          uniforms={rippleUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </>
  );
}

type Props = {
  rig: StoryRig;
  tier: Tier;
  /** False pauses rendering, for example when the story is off screen. */
  active: boolean;
  onReady: () => void;
};

export default function SerumStage({ rig, tier, active, onReady }: Props) {
  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={tier === "high" ? [1, 1.75] : [1, 1.5]}
      camera={{ fov: 30, position: [0, 2.1, 9.8], near: 0.1, far: 60 }}
      gl={{
        antialias: tier === "high",
        alpha: true,
        powerPreference: "high-performance",
      }}
      onCreated={() => {
        requestAnimationFrame(onReady);
      }}
    >
      <Suspense fallback={null}>
        <StoryScene rig={rig} tier={tier} />
      </Suspense>
    </Canvas>
  );
}
