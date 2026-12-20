export const CATEGORIES = ["home", "kitchen", "desk", "outdoor"] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  home: "Home",
  kitchen: "Kitchen",
  desk: "Desk",
  outdoor: "Outdoor",
};

export const CATEGORY_BLURBS: Record<Category, string> = {
  home: "Soft light, calm textures and pieces that age well.",
  kitchen: "Hard-working tools for slow mornings and long dinners.",
  desk: "A tidier, quieter place to do your best work.",
  outdoor: "Durable gear for trailheads, parks and back gardens.",
};

export type VariantOption = {
  id: string;
  label: string;
  /** Hex colour used for the swatch. */
  swatch?: string;
};

export type ProductVariants = {
  kind: "colour" | "size";
  options: VariantOption[];
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  /** One-line summary for cards and metadata. */
  tagline: string;
  description: string;
  details: string[];
  /** Unit price in kobo (NGN minor unit, ₦1 = 100 kobo). */
  price: number;
  category: Category;
  tags: string[];
  stock: number;
  featured: boolean;
  variants?: ProductVariants;
};
