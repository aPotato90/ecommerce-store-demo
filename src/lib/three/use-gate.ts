"use client";

import { useEffect, useState } from "react";

import { evaluateGate, readGateInput, type Gate } from "./capability";

/**
 * The 3D gate for this visitor, or null until it is known (always null on the server and in
 * the first client render, so the photo is what paints first). Re-evaluates when reduced
 * motion is switched on or off mid-visit.
 */
export function useGate(): Gate | null {
  const [gate, setGate] = useState<Gate | null>(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setGate(evaluateGate(readGateInput()));
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);
  return gate;
}

/** Resolves after the window `load` event and then an idle period (or a 2 s cap). */
export function afterLoadAndIdle(signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const idle = () => {
      if (signal.aborted) return;
      if ("requestIdleCallback" in window) {
        const id = window.requestIdleCallback(() => resolve(), { timeout: 2000 });
        signal.addEventListener("abort", () => window.cancelIdleCallback(id));
      } else {
        const id = setTimeout(resolve, 300);
        signal.addEventListener("abort", () => clearTimeout(id));
      }
    };
    if (document.readyState === "complete") idle();
    else {
      window.addEventListener("load", idle, { once: true });
      signal.addEventListener("abort", () => window.removeEventListener("load", idle));
    }
  });
}
