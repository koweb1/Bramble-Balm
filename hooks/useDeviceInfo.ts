"use client";

import { useSyncExternalStore } from "react";

export type Tier = "high" | "low";

export type DeviceInfo = {
  /** False on the server and during hydration. */
  ready: boolean;
  reducedMotion: boolean;
  webgl: boolean;
  tier: Tier;
};

const serverInfo: DeviceInfo = {
  ready: false,
  reducedMotion: false,
  webgl: false,
  tier: "low",
};

let cached: DeviceInfo | null = null;

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") ||
      canvas.getContext("webgl")) as WebGLRenderingContext | null;

    if (!gl) return false;

    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function detect(): DeviceInfo {
  const navigatorWithMemory = navigator as Navigator & {
    deviceMemory?: number;
  };
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = navigatorWithMemory.deviceMemory ?? 4;
  const smallScreen = window.matchMedia("(max-width: 767px)").matches;
  const weak = cores <= 4 || memory <= 3 || (smallScreen && cores <= 6);

  return {
    ready: true,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches,
    webgl: hasWebGL(),
    tier: weak ? "low" : "high",
  };
}

function getSnapshot(): DeviceInfo {
  if (!cached) cached = detect();
  return cached;
}

function getServerSnapshot(): DeviceInfo {
  return serverInfo;
}

function subscribe() {
  return () => {};
}

export function useDeviceInfo(): DeviceInfo {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
