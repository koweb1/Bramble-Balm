"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import SerumBottle from "@/components/sections/SerumBottle";
import { createLabelTexture } from "@/utils/label-art";
import type { LabelSpec } from "@/utils/label-art";

type Profile = [number, number][];

/* ---------- Helpers ---------- */

function useLathe(points: Profile, smooth = true, segments = 72) {
  const geometry = useMemo(() => {
    const vectors = points.map(([x, y]) => new THREE.Vector2(x, y));
    const profile = smooth
      ? new THREE.SplineCurve(vectors).getPoints(points.length * 8)
      : vectors;

    return new THREE.LatheGeometry(profile, segments);
  }, [points, smooth, segments]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return geometry;
}

function useLabel(spec: LabelSpec) {
  const label = useMemo(() => createLabelTexture(spec), [spec]);

  // Redraw with the real site fonts as soon as they are loaded.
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
        if (!cancelled) label.draw(display, sans);
      })
      .catch(() => {
        // Keep the fallback fonts.
      });

    return () => {
      cancelled = true;
    };
  }, [label]);

  useEffect(() => () => label.texture.dispose(), [label]);

  return label.texture;
}

function Gold() {
  return (
    <meshStandardMaterial
      color="#c9a96a"
      metalness={1}
      roughness={0.2}
      envMapIntensity={1.8}
    />
  );
}

function ClearGlass({
  tint = "#ffffff",
  attenuation = "#f0dbe5",
  distance = 3,
}: {
  tint?: string;
  attenuation?: string;
  distance?: number;
}) {
  return (
    <meshPhysicalMaterial
      color={tint}
      transmission={1}
      thickness={0.6}
      roughness={0.03}
      ior={1.5}
      envMapIntensity={1.5}
      attenuationColor={attenuation}
      attenuationDistance={distance}
      side={THREE.DoubleSide}
    />
  );
}

type LabelWrapProps = {
  texture: THREE.Texture;
  radius: number;
  height: number;
  arc: number;
  y: number;
};

// A label that wraps part of the way around a round bottle.
function LabelWrap({ texture, radius, height, arc, y }: LabelWrapProps) {
  return (
    <mesh position={[0, y, 0]}>
      <cylinderGeometry
        args={[radius, radius, height, 64, 1, true, -arc / 2, arc]}
      />
      <meshStandardMaterial
        map={texture}
        roughness={0.55}
        metalness={0.1}
        envMapIntensity={0.8}
      />
    </mesh>
  );
}

/* ---------- 1. Gentle Gel Cleanser: frosted ivory pump bottle ---------- */

const CLEANSER_BODY: Profile = [
  [0, 0],
  [0.5, 0],
  [0.58, 0.04],
  [0.62, 0.14],
  [0.62, 2.0],
  [0.58, 2.2],
  [0.4, 2.33],
  [0.27, 2.4],
  [0.25, 2.5],
];

const CLEANSER_LABEL: LabelSpec = {
  lines: ["Gentle Gel", "Cleanser"],
  kind: "GEL CLEANSER",
  size: "150 ML",
  theme: "dark",
  aspect: (0.634 * 2.2) / 1.15,
};

function CleanserBottle() {
  const body = useLathe(CLEANSER_BODY);
  const label = useLabel(CLEANSER_LABEL);

  return (
    <group>
      <mesh geometry={body}>
        <meshPhysicalMaterial
          color="#f3e9db"
          roughness={0.4}
          transmission={0.3}
          thickness={1.2}
          clearcoat={0.7}
          clearcoatRoughness={0.25}
          envMapIntensity={1.2}
        />
      </mesh>
      <LabelWrap
        texture={label}
        radius={0.634}
        height={1.15}
        arc={2.2}
        y={1.15}
      />
      <mesh position={[0, 2.55, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.3, 48]} />
        <Gold />
      </mesh>
      <mesh position={[0, 2.85, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.3, 24]} />
        <Gold />
      </mesh>
      <mesh position={[0, 3.08, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.2, 48]} />
        <Gold />
      </mesh>
      <mesh position={[0.34, 3.08, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.07, 0.6, 24]} />
        <Gold />
      </mesh>
    </group>
  );
}

/* ---------- 2. Hydrating Toner: tall slim rose glass ---------- */

const TONER_BODY: Profile = [
  [0, 0],
  [0.36, 0],
  [0.41, 0.06],
  [0.42, 0.14],
  [0.42, 2.75],
  [0.4, 2.85],
  [0.3, 2.95],
  [0.25, 3.0],
  [0.25, 3.12],
];

const TONER_LIQUID: Profile = [
  [0, 0.07],
  [0.34, 0.07],
  [0.39, 0.12],
  [0.39, 2.5],
  [0, 2.52],
];

const TONER_LABEL: LabelSpec = {
  lines: ["Hydrating", "Toner"],
  kind: "TONER",
  size: "200 ML",
  theme: "dark",
  aspect: (0.43 * 1.7) / 1.3,
};

function TonerBottle() {
  const body = useLathe(TONER_BODY);
  const liquid = useLathe(TONER_LIQUID, false, 48);
  const label = useLabel(TONER_LABEL);

  return (
    <group>
      <mesh geometry={liquid}>
        <meshPhysicalMaterial
          color="#e8b6c6"
          emissive="#a85a78"
          emissiveIntensity={0.25}
          roughness={0.12}
          clearcoat={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={body}>
        <ClearGlass tint="#fff4f8" attenuation="#f3cfdc" distance={4} />
      </mesh>
      <LabelWrap
        texture={label}
        radius={0.43}
        height={1.3}
        arc={1.7}
        y={1.35}
      />
      <mesh position={[0, 3.42, 0]}>
        <cylinderGeometry args={[0.29, 0.29, 0.6, 48]} />
        <Gold />
      </mesh>
      <mesh position={[0, 3.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.28, 0.018, 12, 64]} />
        <Gold />
      </mesh>
    </group>
  );
}

/* ---------- 4. Glow Face Oil: amber dropper bottle ---------- */

const OIL_BODY: Profile = [
  [0, 0],
  [0.52, 0],
  [0.58, 0.06],
  [0.6, 0.2],
  [0.6, 1.45],
  [0.54, 1.7],
  [0.34, 1.88],
  [0.26, 1.98],
  [0.26, 2.1],
];

const OIL_LIQUID: Profile = [
  [0, 0.07],
  [0.5, 0.07],
  [0.56, 0.14],
  [0.56, 1.2],
  [0, 1.22],
];

const OIL_BULB: Profile = [
  [0, 0],
  [0.25, 0],
  [0.27, 0.06],
  [0.25, 0.26],
  [0.2, 0.5],
  [0.14, 0.68],
  [0.07, 0.77],
  [0, 0.8],
];

const OIL_LABEL: LabelSpec = {
  lines: ["Glow", "Face Oil"],
  kind: "FACE OIL",
  size: "30 ML",
  theme: "dark",
  aspect: (0.614 * 2.0) / 0.95,
};

function OilBottle() {
  const body = useLathe(OIL_BODY);
  const liquid = useLathe(OIL_LIQUID, false, 48);
  const bulb = useLathe(OIL_BULB, true, 48);
  const label = useLabel(OIL_LABEL);

  return (
    <group>
      <mesh geometry={liquid}>
        <meshPhysicalMaterial
          color="#e0a030"
          emissive="#8a5a10"
          emissiveIntensity={0.35}
          roughness={0.1}
          clearcoat={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={body}>
        <ClearGlass tint="#d08a2a" attenuation="#7a3b08" distance={1.2} />
      </mesh>
      <LabelWrap
        texture={label}
        radius={0.614}
        height={0.95}
        arc={2.0}
        y={0.85}
      />
      <mesh position={[0, 2.27, 0]}>
        <cylinderGeometry args={[0.32, 0.34, 0.34, 48]} />
        <Gold />
      </mesh>
      <mesh geometry={bulb} position={[0, 2.44, 0]} scale={1.1}>
        <meshStandardMaterial color="#2a1226" roughness={0.6} />
      </mesh>
    </group>
  );
}

/* ---------- 5. Daily Moisturiser: squat plum airless pump ---------- */

const MOISTURISER_BODY: Profile = [
  [0, 0],
  [0.78, 0],
  [0.85, 0.06],
  [0.88, 0.18],
  [0.88, 1.4],
  [0.84, 1.5],
  [0.74, 1.56],
  [0.55, 1.6],
];

const MOISTURISER_LABEL: LabelSpec = {
  lines: ["Daily", "Moisturiser"],
  kind: "MOISTURISER",
  size: "50 ML",
  theme: "light",
  aspect: (0.895 * 1.9) / 0.75,
};

function MoisturiserBottle() {
  const body = useLathe(MOISTURISER_BODY);
  const label = useLabel(MOISTURISER_LABEL);

  return (
    <group>
      <mesh geometry={body}>
        <meshPhysicalMaterial
          color="#4a1942"
          roughness={0.28}
          clearcoat={1}
          clearcoatRoughness={0.1}
          envMapIntensity={1.3}
        />
      </mesh>
      <LabelWrap
        texture={label}
        radius={0.895}
        height={0.75}
        arc={1.9}
        y={0.78}
      />
      <mesh position={[0, 1.65, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.56, 0.05, 16, 72]} />
        <Gold />
      </mesh>
      <mesh position={[0, 1.82, 0]}>
        <cylinderGeometry args={[0.44, 0.46, 0.28, 56]} />
        <Gold />
      </mesh>
      <mesh position={[0, 2.13, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.34, 24]} />
        <Gold />
      </mesh>
      <mesh position={[0, 2.38, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.16, 48]} />
        <meshStandardMaterial color="#f1e7d6" roughness={0.45} />
      </mesh>
      <mesh position={[0.34, 2.38, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 0.5, 24]} />
        <Gold />
      </mesh>
    </group>
  );
}

/* ---------- 6. Daily Sunscreen: squeeze tube standing on its cap ---------- */

const TUBE_BODY: Profile = [
  [0, 0.5],
  [0.42, 0.5],
  [0.44, 0.62],
  [0.52, 0.85],
  [0.6, 1.25],
  [0.62, 1.5],
  [0.62, 2.8],
  [0.6, 2.95],
  [0.55, 3.0],
  [0, 3.0],
];

const SUNSCREEN_LABEL: LabelSpec = {
  lines: ["Daily", "Sunscreen"],
  kind: "SUNSCREEN",
  size: "60 ML",
  theme: "dark",
  aspect: 1.0 / 1.4,
};

function SunscreenTube() {
  const body = useLathe(TUBE_BODY, true, 64);
  const label = useLabel(SUNSCREEN_LABEL);

  return (
    <group>
      {/* The tube is the same shape as a round bottle, squashed flat */}
      <mesh geometry={body} scale={[1, 1, 0.4]}>
        <meshPhysicalMaterial
          color="#f1e7d6"
          roughness={0.35}
          clearcoat={0.8}
          clearcoatRoughness={0.2}
          envMapIntensity={1.2}
        />
      </mesh>
      <mesh position={[0, 1.75, 0.262]}>
        <planeGeometry args={[1.0, 1.4]} />
        <meshStandardMaterial map={label} roughness={0.55} metalness={0.1} />
      </mesh>
      {/* Sealed end */}
      <mesh position={[0, 3.12, 0]}>
        <boxGeometry args={[1.2, 0.3, 0.07]} />
        <meshStandardMaterial color="#e8dcc8" roughness={0.5} />
      </mesh>
      {/* Berry wine cap it stands on */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.43, 0.43, 0.5, 56]} />
        <meshPhysicalMaterial
          color="#8e2c55"
          roughness={0.25}
          clearcoat={1}
          envMapIntensity={1.3}
        />
      </mesh>
      <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.43, 0.022, 12, 64]} />
        <Gold />
      </mesh>
    </group>
  );
}

/* ---------- 3. The hero serum is the bottle from the home story ---------- */

function SerumHero() {
  const dropper = useRef<THREE.Group>(null);
  return <SerumBottle tier="high" dropperRef={dropper} />;
}

export default function ProductBottle({ slug }: { slug: string }) {
  switch (slug) {
    case "gentle-gel-cleanser":
      return <CleanserBottle />;
    case "hydrating-toner":
      return <TonerBottle />;
    case "blackberry-dew-serum":
      return <SerumHero />;
    case "glow-face-oil":
      return <OilBottle />;
    case "daily-moisturiser":
      return <MoisturiserBottle />;
    case "daily-sunscreen":
      return <SunscreenTube />;
    default:
      return null;
  }
}
