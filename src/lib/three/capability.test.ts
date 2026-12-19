import { describe, expect, it } from "vitest";

import { evaluateGate, type GateInput } from "./capability";

const desktop: GateInput = {
  webgl: true,
  reducedMotion: false,
  saveData: false,
  finePointer: true,
  wideScreen: true,
  deviceMemory: 8,
  override: null,
};

describe("evaluateGate", () => {
  it("auto-loads on a capable desktop", () => {
    expect(evaluateGate(desktop)).toEqual({ mode: "auto", reason: "capable" });
    expect(evaluateGate({ ...desktop, deviceMemory: undefined }).mode).toBe("auto");
  });

  it("offers a tap-to-load button on phones, tablets and small-memory devices", () => {
    expect(evaluateGate({ ...desktop, finePointer: false })).toEqual({
      mode: "tap",
      reason: "touch-or-small-screen",
    });
    expect(evaluateGate({ ...desktop, wideScreen: false }).mode).toBe("tap");
    expect(evaluateGate({ ...desktop, deviceMemory: 2 })).toEqual({
      mode: "tap",
      reason: "low-memory",
    });
  });

  it("never loads 3D without WebGL, with reduced motion or with Save-Data", () => {
    expect(evaluateGate({ ...desktop, webgl: false })).toEqual({
      mode: "off",
      reason: "no-webgl",
    });
    expect(evaluateGate({ ...desktop, reducedMotion: true })).toEqual({
      mode: "off",
      reason: "reduced-motion",
    });
    expect(evaluateGate({ ...desktop, saveData: true })).toEqual({
      mode: "off",
      reason: "save-data",
    });
    // Also on phones: no button either.
    const phone = { ...desktop, finePointer: false, wideScreen: false };
    expect(evaluateGate({ ...phone, saveData: true }).mode).toBe("off");
    expect(evaluateGate({ ...phone, reducedMotion: true }).mode).toBe("off");
    expect(evaluateGate({ ...phone, webgl: false }).mode).toBe("off");
  });

  it("honours the ?3d= override, but still needs WebGL to force it on", () => {
    expect(evaluateGate({ ...desktop, override: "0" }).mode).toBe("off");
    const phone = { ...desktop, finePointer: false, reducedMotion: true, saveData: true };
    expect(evaluateGate({ ...phone, override: "1" })).toEqual({
      mode: "auto",
      reason: "forced-on",
    });
    expect(evaluateGate({ ...phone, webgl: false, override: "1" }).mode).toBe("off");
    expect(evaluateGate({ ...desktop, override: "yes" }).mode).toBe("auto");
  });
});
