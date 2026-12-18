"use client";

import dynamic from "next/dynamic";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode, RefObject } from "react";
import { useDesk } from "@/hooks/useDesk";
import { useDeviceInfo } from "@/hooks/useDeviceInfo";

// The 3D code is only downloaded on pages that use it, and only on capable devices.
const BottleCanvas = dynamic(
  () => import("@/components/sections/BottleCanvas"),
  {
    ssr: false,
  },
);

type HostValue = {
  /** True when the cards below are allowed to show live 3D bottles. */
  enabled: boolean;
  /** On phones only one card shows 3D at a time: the one the page has put in focus. */
  focusMode: boolean;
  focus: string | null;
  setFocus: (slug: string) => void;
};

const BottleHostContext = createContext<HostValue>({
  enabled: false,
  focusMode: false,
  focus: null,
  setFocus: () => {},
});

export function useBottleHost() {
  return useContext(BottleHostContext);
}

/** Lets a swipe shelf tell the host which card is in the middle. */
export function useBottleFocus() {
  return useContext(BottleHostContext).setFocus;
}

export default function BottleHost({ children }: { children: ReactNode }) {
  const device = useDeviceInfo();
  const desk = useDesk();
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [focus, setFocus] = useState<string | null>(null);

  // Wide screens: every card, on strong devices. Phones: one card at a time, on any device.
  const enabled =
    device.ready &&
    device.webgl &&
    !device.reducedMotion &&
    (desk ? device.tier === "high" : true);

  const focusMode = !desk;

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

  const value = useMemo<HostValue>(
    () => ({ enabled, focusMode, focus, setFocus }),
    [enabled, focusMode, focus],
  );

  // On phones the canvas is only created once a card has been put in focus.
  const showCanvas = enabled && (!focusMode || focus !== null);

  return (
    <BottleHostContext.Provider value={value}>
      <div ref={hostRef} className="relative">
        {children}
        {showCanvas && (
          <BottleCanvas
            hostRef={hostRef as unknown as RefObject<HTMLElement>}
            active={inView}
          />
        )}
      </div>
    </BottleHostContext.Provider>
  );
}
