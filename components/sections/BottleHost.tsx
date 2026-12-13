"use client";

import dynamic from "next/dynamic";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { useDeviceInfo } from "@/hooks/useDeviceInfo";

// The 3D code is only downloaded on pages that use it, and only on capable devices.
const BottleCanvas = dynamic(
  () => import("@/components/sections/BottleCanvas"),
  {
    ssr: false,
  },
);

const BottleHostContext = createContext(false);

/** True when the cards below are allowed to show live 3D bottles. */
export function useBottleHost() {
  return useContext(BottleHostContext);
}

export default function BottleHost({ children }: { children: ReactNode }) {
  const device = useDeviceInfo();
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  const enabled =
    device.ready &&
    device.webgl &&
    !device.reducedMotion &&
    device.tier === "high";

  // Pause the 3D whenever the cards are scrolled out of view.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    });

    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return (
    <BottleHostContext.Provider value={enabled}>
      <div ref={hostRef} className="relative">
        {children}
        {enabled && (
          <BottleCanvas
            hostRef={hostRef as unknown as RefObject<HTMLElement>}
            active={inView}
          />
        )}
      </div>
    </BottleHostContext.Provider>
  );
}
