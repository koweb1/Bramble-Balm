"use client";

import { useSyncExternalStore } from "react";
import { DESK_QUERY } from "@/utils/layout";

function subscribe(listener: () => void) {
  const query = window.matchMedia(DESK_QUERY);

  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

function getSnapshot() {
  return window.matchMedia(DESK_QUERY).matches;
}

/** True for the wide layout. The server assumes wide, and the browser corrects it straight after load. */
export function useDesk(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => true);
}
