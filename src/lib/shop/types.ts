export const CATEGORIES = ["cups", "bowls", "pouring", "vases"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  cups: "Cups",
  bowls: "Bowls & plates",
  pouring: "Pouring",
  vases: "Vases & jars",
};

export const GLAZE_IDS = ["ash", "lagoon", "iron", "laterite"] as const;
export type GlazeId = (typeof GLAZE_IDS)[number];

export type VariantOption = {
  id: GlazeId;
  label: string;
};

export type ProductVariants = {
  /** Every piece comes in three of the four glazes; the first is the default. */
  kind: "glaze";
  options: VariantOption[];
};

/** [radius, height] in centimetres, from the foot to the rim. */
export type Profile = [number, number][];

/** A thrown form: a lathe profile with a wall, a floor and a bare foot ring. */
export type VesselPart = {
  type: "vessel";
  outer: Profile;
  /** Wall thickness in cm. */
  wall?: number;
  /** Height of the inside floor in cm. */
  floor?: number;
  /** Below this height (cm) the clay is left bare, as on a real waxed foot. */
  glazeLine?: number;
  /** Plates and saucers: map the speckle across the face instead of around it. */
  flat?: boolean;
  /** Offset of this part in the piece, in cm (e.g. a lid on its jar). */
  offset?: [number, number, number];
};

/** A pulled handle joined to the body between two heights. */
export type HandlePart = {
  type: "handle";
  /** Distance from the axis where the handle joins, in cm. */
  x: number;
  y0: number;
  y1: number;
  /** How far the handle reaches out from the body, in cm. */
  reach: number;
  radius?: number;
  offset?: [number, number, number];
};

/** A spout: a tapered tube from the body wall up and out. */
export type SpoutPart = {
  type: "spout";
  from: [number, number];
  to: [number, number];
  radius: [number, number];
};

export type ModelPart = VesselPart | HandlePart | SpoutPart;

export type ModelSpec = {
  parts: ModelPart[];
};

export type ProductSpec = {
  /** Millimetres. */
  height: number;
  /** Widest diameter, in millimetres. */
  diameter: number;
  /** Millilitres, for pieces that hold something. */
  capacity?: number;
  /** Grams. */
  weight: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  /** One-line summary for cards and metadata. */
  tagline: string;
  description: string;
  /** How the piece is made or used: one short paragraph for the product page. */
  making: string;
  spec: ProductSpec;
  care: string;
  /** Unit price in kobo (NGN minor unit, ₦1 = 100 kobo). */
  price: number;
  category: Category;
  tags: string[];
  stock: number;
  featured: boolean;
  variants: ProductVariants;
  model: ModelSpec;
};
