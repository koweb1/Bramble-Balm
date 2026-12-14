"use client";

import { useEffect, useMemo } from "react";
import type { RefObject } from "react";
import * as THREE from "three";
import type { Tier } from "@/hooks/useDeviceInfo";
import { createFoilTexture } from "@/utils/foil-art";

// The dropper sits on the top of the gold collar.
export const DROPPER_BASE_Y = 2.8;
export const PIPETTE_LENGTH = 1.45;

type Profile = [number, number][];

// Profiles (radius, height) that are spun around the vertical axis.
const OUTER: Profile = [
  [0, 0],
  [0.4, 0],
  [0.49, 0.02],
  [0.53, 0.07],
  [0.545, 0.16],
  [0.545, 1.62],
  [0.52, 1.76],
  [0.45, 1.88],
  [0.36, 1.98],
  [0.3, 2.06],
  [0.28, 2.16],
  [0.28, 2.34],
  [0.3, 2.37],
];

// The glass has a thick base: the serum starts 0.2 above the bottom.
const LIQUID: Profile = [
  [0, 0.2],
  [0.38, 0.2],
  [0.46, 0.24],
  [0.485, 0.3],
  [0.485, 1.32],
  [0.47, 1.36],
  [0.3, 1.375],
  [0, 1.38],
];

// A soft rubber bulb with a rounded top.
const BULB: Profile = [
  [0, 0],
  [0.255, 0],
  [0.27, 0.03],
  [0.27, 0.07],
  [0.235, 0.14],
  [0.225, 0.4],
  [0.235, 0.62],
  [0.23, 0.82],
  [0.19, 0.97],
  [0.12, 1.05],
  [0.05, 1.08],
  [0, 1.085],
];

const LABEL_RADIUS = 0.556;
const LABEL_ARC = 2.6;
const LABEL_HEIGHT = 1.0;
const LABEL_ASPECT = (LABEL_RADIUS * LABEL_ARC) / LABEL_HEIGHT;

function useLathe(points: Profile, segments: number, smooth: boolean) {
  const geometry = useMemo(() => {
    const vectors = points.map(([x, y]) => new THREE.Vector2(x, y));
    const profile = smooth
      ? new THREE.SplineCurve(vectors).getPoints(points.length * 8)
      : vectors;

    return new THREE.LatheGeometry(profile, segments);
  }, [points, segments, smooth]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return geometry;
}

// A cylinder with fine vertical ribs, like a knurled gold collar.
function useRibbed(radius: number, height: number, ribs: number) {
  const geometry = useMemo(() => {
    const cylinder = new THREE.CylinderGeometry(
      radius,
      radius,
      height,
      ribs * 4,
      1,
      false,
    );
    const position = cylinder.attributes.position;
    const vertex = new THREE.Vector3();

    for (let i = 0; i < position.count; i++) {
      vertex.fromBufferAttribute(position, i);
      const angle = Math.atan2(vertex.z, vertex.x);
      const bump = 1 + 0.03 * Math.cos(angle * ribs);
      position.setXYZ(i, vertex.x * bump, vertex.y, vertex.z * bump);
    }

    cylinder.computeVertexNormals();
    return cylinder;
  }, [radius, height, ribs]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return geometry;
}

// The foil label is drawn on a canvas using the site fonts (Bodoni Moda and Jost).
function useFoil() {
  const foil = useMemo(() => createFoilTexture(LABEL_ASPECT), []);

  useEffect(() => {
    const root = getComputedStyle(document.documentElement);
    const display = root.getPropertyValue("--font-bodoni").trim();
    const sans = root.getPropertyValue("--font-jost").trim();
    let cancelled = false;

    if (!display || !sans) return;

    Promise.all([
      document.fonts.load(`italic 100px ${display}`),
      document.fonts.load(`500 30px ${sans}`),
    ])
      .then(() => {
        if (!cancelled) foil.draw(display, sans);
      })
      .catch(() => {
        // Keep the fallback fonts.
      });

    return () => {
      cancelled = true;
    };
  }, [foil]);

  useEffect(() => () => foil.texture.dispose(), [foil]);

  return foil.texture;
}

function Gold() {
  return (
    <meshStandardMaterial
      color="#c9a96a"
      metalness={1}
      roughness={0.24}
      envMapIntensity={2}
    />
  );
}

type Props = {
  tier: Tier;
  dropperRef: RefObject<THREE.Group | null>;
};

export default function SerumBottle({ tier, dropperRef }: Props) {
  const outer = useLathe(OUTER, 80, true);
  const liquid = useLathe(LIQUID, 64, false);
  const bulb = useLathe(BULB, 64, true);
  const ribbed = useRibbed(0.335, 0.44, 40);
  const foil = useFoil();
  const high = tier === "high";

  return (
    <group>
      {/* Serum inside the glass. It glows a little, as if lit from behind. */}
      <mesh geometry={liquid}>
        <meshPhysicalMaterial
          color="#8e2c55"
          emissive="#5a1236"
          emissiveIntensity={0.9}
          roughness={0.1}
          clearcoat={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Thick glass. Light phones get a simpler see-through material. */}
      <mesh geometry={outer}>
        {high ? (
          <meshPhysicalMaterial
            transmission={1}
            thickness={0.7}
            roughness={0.02}
            ior={1.5}
            envMapIntensity={1.7}
            attenuationColor="#f0d9e6"
            attenuationDistance={5}
            side={THREE.DoubleSide}
          />
        ) : (
          <meshPhysicalMaterial
            transparent
            opacity={0.22}
            roughness={0.04}
            envMapIntensity={2}
            clearcoat={1}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        )}
      </mesh>

      {/* Gold foil label, printed straight onto the glass */}
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry
          args={[
            LABEL_RADIUS,
            LABEL_RADIUS,
            LABEL_HEIGHT,
            96,
            1,
            true,
            -LABEL_ARC / 2,
            LABEL_ARC,
          ]}
        />
        <meshStandardMaterial
          map={foil}
          transparent
          alphaTest={0.02}
          metalness={0.85}
          roughness={0.3}
          envMapIntensity={1.7}
          depthWrite={false}
        />
      </mesh>

      {/* Champagne gold collar: base ring, ribbed band, top lip */}
      <mesh position={[0, 2.25, 0]}>
        <cylinderGeometry args={[0.37, 0.38, 0.1, 64]} />
        <Gold />
      </mesh>
      <mesh geometry={ribbed} position={[0, 2.52, 0]}>
        <Gold />
      </mesh>
      <mesh position={[0, 2.77, 0]}>
        <cylinderGeometry args={[0.32, 0.34, 0.06, 64]} />
        <Gold />
      </mesh>

      {/* Dropper: a separate part that lifts out */}
      <group ref={dropperRef} position={[0, DROPPER_BASE_Y, 0]}>
        <mesh geometry={bulb}>
          <meshPhysicalMaterial
            color="#1a0d19"
            roughness={0.5}
            sheen={1}
            sheenRoughness={0.5}
            sheenColor="#6a2d5c"
            clearcoat={0.15}
          />
        </mesh>
        <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.275, 0.018, 12, 64]} />
          <Gold />
        </mesh>
        <mesh position={[0, -PIPETTE_LENGTH / 2, 0]}>
          <cylinderGeometry
            args={[0.075, 0.035, PIPETTE_LENGTH, 24, 1, true]}
          />
          <meshPhysicalMaterial
            transparent
            color="#f3e6ee"
            opacity={0.15}
            roughness={0.03}
            envMapIntensity={0.9}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, -PIPETTE_LENGTH + 0.42, 0]}>
          <cylinderGeometry args={[0.05, 0.026, 0.8, 16]} />
          <meshStandardMaterial
            color="#8e2c55"
            emissive="#5a1236"
            emissiveIntensity={0.8}
            roughness={0.15}
          />
        </mesh>
      </group>
    </group>
  );
}
