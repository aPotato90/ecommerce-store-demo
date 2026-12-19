/**
 * Decides whether a visitor gets the live 3D viewer, and how.
 *
 * - "auto": desktop-class devices (fine pointer, wide screen, enough memory) load 3D on their
 *   own, after the page has loaded and the browser is idle.
 * - "tap": phones, tablets and small-memory devices see the photo and a "Rotate in 3D" button;
 *   nothing 3D is downloaded unless they tap it.
 * - "off": no WebGL, reduced motion or Save-Data. Photos only, no button.
 *
 * `?3d=1` forces "auto" (if WebGL exists) and `?3d=0` forces "off", for testing.
 */
export type GateMode = "auto" | "tap" | "off";

export type GateReason =
  | "forced-on"
  | "forced-off"
  | "no-webgl"
  | "reduced-motion"
  | "save-data"
  | "capable"
  | "touch-or-small-screen"
  | "low-memory";

export type GateInput = {
  webgl: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  finePointer: boolean;
  wideScreen: boolean;
  /** navigator.deviceMemory in GB, where the browser reports it. */
  deviceMemory?: number;
  /** The `3d` search parameter, if present. */
  override?: string | null;
};

export type Gate = { mode: GateMode; reason: GateReason };

export const MIN_AUTO_MEMORY_GB = 4;
export const WIDE_SCREEN_QUERY = "(min-width: 1024px)";

export function evaluateGate(input: GateInput): Gate {
  if (input.override === "0") return { mode: "off", reason: "forced-off" };
  if (!input.webgl) return { mode: "off", reason: "no-webgl" };
  if (input.override === "1") return { mode: "auto", reason: "forced-on" };
  if (input.reducedMotion) return { mode: "off", reason: "reduced-motion" };
  if (input.saveData) return { mode: "off", reason: "save-data" };
  if (!input.finePointer || !input.wideScreen) {
    return { mode: "tap", reason: "touch-or-small-screen" };
  }
  if (input.deviceMemory !== undefined && input.deviceMemory < MIN_AUTO_MEMORY_GB) {
    return { mode: "tap", reason: "low-memory" };
  }
  return { mode: "auto", reason: "capable" };
}

type NavigatorHints = Navigator & {
  connection?: { saveData?: boolean };
  deviceMemory?: number;
};

let webglSupport: boolean | undefined;

function hasWebGL(): boolean {
  if (webglSupport !== undefined) return webglSupport;
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    webglSupport = Boolean(context);
    (context as WebGLRenderingContext | null)
      ?.getExtension("WEBGL_lose_context")
      ?.loseContext();
  } catch {
    webglSupport = false;
  }
  return webglSupport;
}

/** Reads the gate inputs from the browser. Client only. */
export function readGateInput(): GateInput {
  const nav = navigator as NavigatorHints;
  return {
    webgl: hasWebGL(),
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    saveData: nav.connection?.saveData === true,
    finePointer: matchMedia("(pointer: fine)").matches,
    wideScreen: matchMedia(WIDE_SCREEN_QUERY).matches,
    deviceMemory: typeof nav.deviceMemory === "number" ? nav.deviceMemory : undefined,
    override: new URLSearchParams(location.search).get("3d"),
  };
}
