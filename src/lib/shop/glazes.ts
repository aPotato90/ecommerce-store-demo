import type { GlazeId } from "./types";

export type GlazeMaterial = {
  color: string;
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  /** Colour where the glaze breaks thin at the rim. */
  rim: string;
  /** How far below the rim the break reaches, in cm. */
  rimBand: number;
  /** Colour where the glaze pools on the inside floor, if it does. */
  pool?: string;
  /** 0–1: how many iron speckles show through. */
  speckle: number;
};

export type Glaze = {
  id: GlazeId;
  label: string;
  /** Flat colour for small UI chips. */
  swatch: string;
  description: string;
  material: GlazeMaterial;
};

/**
 * The studio's four glazes (fictional). Used by the UI (chips, copy) and by the 3D models and
 * still renders, so a glaze looks the same everywhere.
 */
export const GLAZES: Record<GlazeId, Glaze> = {
  ash: {
    id: "ash",
    label: "Ash",
    swatch: "#d9d4c8",
    description:
      "A satin white made with wood ash from a bakery oven in Ebute Metta. It breaks brown where it runs thin.",
    material: {
      color: "#d9d4c8",
      roughness: 0.55,
      clearcoat: 0.15,
      clearcoatRoughness: 0.4,
      rim: "#efe9dc",
      rimBand: 0.9,
      speckle: 0.55,
    },
  },
  lagoon: {
    id: "lagoon",
    label: "Lagoon",
    swatch: "#2f5c55",
    description:
      "A glossy green celadon that pools darker in the bottom of cups and bowls.",
    material: {
      color: "#2f5c55",
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      rim: "#7da69b",
      rimBand: 0.9,
      pool: "#1a3a35",
      speckle: 0.15,
    },
  },
  iron: {
    id: "iron",
    label: "Iron",
    swatch: "#1c1613",
    description:
      "Near-black with rust where it thins at the rim. High in iron oxide, so no two pieces match.",
    material: {
      color: "#1c1613",
      roughness: 0.24,
      clearcoat: 0.7,
      clearcoatRoughness: 0.08,
      rim: "#7a3d1d",
      rimBand: 0.35,
      speckle: 0.1,
    },
  },
  laterite: {
    id: "laterite",
    label: "Laterite",
    swatch: "#8b4a30",
    description:
      "A matt red-brown coloured with sieved laterite, the red earth under most of Lagos.",
    material: {
      color: "#8b4a30",
      roughness: 0.78,
      clearcoat: 0,
      clearcoatRoughness: 0.5,
      rim: "#a3613f",
      rimBand: 0.9,
      speckle: 0.4,
    },
  },
};

/** The bare clay of the foot ring. */
export const CLAY = { color: "#b8ab95", roughness: 0.95 };
