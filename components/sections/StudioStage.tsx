"use client";

import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

let backdrop: THREE.CanvasTexture | null = null;
let shadow: THREE.CanvasTexture | null = null;

// One shared plum glow for every bottle scene, matching the card colour.
function getBackdrop(): THREE.CanvasTexture {
  if (backdrop) return backdrop;

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 320;

  const ctx = canvas.getContext("2d");

  if (ctx) {
    const gradient = ctx.createRadialGradient(128, 145, 10, 128, 160, 215);
    gradient.addColorStop(0, "#6a2a62");
    gradient.addColorStop(0.55, "#3a1334");
    gradient.addColorStop(1, "#1c0b19");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 320);
  }

  backdrop = new THREE.CanvasTexture(canvas);
  backdrop.colorSpace = THREE.SRGBColorSpace;
  return backdrop;
}

// A soft dark blob that stands in for a contact shadow.
function getShadowTexture(): THREE.CanvasTexture {
  if (shadow) return shadow;

  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;

  const ctx = canvas.getContext("2d");

  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    gradient.addColorStop(0, "rgba(0,0,0,0.6)");
    gradient.addColorStop(0.35, "rgba(0,0,0,0.35)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  }

  shadow = new THREE.CanvasTexture(canvas);
  return shadow;
}

export function StudioBackdrop() {
  return <primitive object={getBackdrop()} attach="background" />;
}

export function StudioShadow({ radius = 1.5 }: { radius?: number }) {
  return (
    <mesh
      position={[0, 0.004, 0]}
      rotation={[-Math.PI / 2, 0, 0]}
      renderOrder={-1}
    >
      <planeGeometry args={[radius * 2, radius * 2]} />
      <meshBasicMaterial
        map={getShadowTexture()}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

// Soft studio light: warm key light, gold side panel, berry rim.
export function StudioLights({ resolution = 128 }: { resolution?: number }) {
  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight position={[3, 5, 5]} intensity={1.1} color="#ffe9c9" />
      <pointLight
        position={[-4, 2, -3]}
        intensity={30}
        color="#8e2c55"
        distance={14}
        decay={2}
      />

      <Environment resolution={resolution} frames={1}>
        <color attach="background" args={["#12060f"]} />
        <Lightformer
          form="rect"
          intensity={3}
          color="#fff0dc"
          position={[-4.5, 1.5, 2]}
          rotation={[0, Math.PI * 0.4, 0]}
          scale={[1.4, 7, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#e6c98a"
          position={[4.5, 1.5, 1]}
          rotation={[0, -Math.PI * 0.4, 0]}
          scale={[1, 7, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#ffffff"
          position={[0, 6, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 4, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.2}
          color="#8e2c55"
          position={[0, 1, -6]}
          scale={6}
        />
      </Environment>
    </>
  );
}
