import { z } from "zod";

import { CATEGORIES, GLAZE_IDS } from "./types";

/** Most of any single line a shopper can add, even when stock is higher. */
export const MAX_QUANTITY_PER_LINE = 10;
/** Upper bound on distinct cart lines (matches the order item limit in firestore.rules). */
export const MAX_CART_LINES = 6;

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Expected a kebab-case slug");
const cm = z.number().min(0).max(40);
const point = z.tuple([cm, cm]);
const offset = z.tuple([z.number(), z.number(), z.number()]).optional();

export const variantOptionSchema = z.object({
  id: z.enum(GLAZE_IDS),
  label: z.string().min(1).max(40),
});

const modelPartSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("vessel"),
    outer: z.array(point).min(3).max(24),
    wall: z.number().min(0.2).max(1).optional(),
    floor: z.number().min(0.1).max(2).optional(),
    glazeLine: z.number().min(0).max(1).optional(),
    flat: z.boolean().optional(),
    offset,
  }),
  z.object({
    type: z.literal("handle"),
    x: cm,
    y0: cm,
    y1: cm,
    reach: z.number().min(0.5).max(6),
    radius: z.number().min(0.1).max(1).optional(),
    offset,
  }),
  z.object({
    type: z.literal("spout"),
    from: z.tuple([z.number(), z.number()]),
    to: z.tuple([z.number(), z.number()]),
    radius: z.tuple([z.number().positive(), z.number().positive()]),
  }),
]);

export const productSchema = z.object({
  id: z.string().regex(/^prd_[a-z0-9_]+$/),
  slug,
  name: z.string().min(1).max(80),
  tagline: z.string().min(1).max(120),
  description: z.string().min(1).max(1000),
  making: z.string().min(1).max(600),
  spec: z.object({
    height: z.number().int().positive().max(400),
    diameter: z.number().int().positive().max(400),
    capacity: z.number().int().positive().max(5000).optional(),
    weight: z.number().int().positive().max(5000),
  }),
  care: z.string().min(1).max(200),
  price: z.number().int().positive(),
  category: z.enum(CATEGORIES),
  tags: z.array(z.string().min(1).max(30)).max(8),
  stock: z.number().int().nonnegative(),
  featured: z.boolean(),
  variants: z.object({
    kind: z.literal("glaze"),
    options: z.array(variantOptionSchema).length(3),
  }),
  model: z.object({ parts: z.array(modelPartSchema).min(1).max(6) }),
});

export const catalogueSchema = z.array(productSchema);

/**
 * A cart line as stored in the browser. It only carries identifiers and a quantity:
 * names and prices are always looked up from the catalogue, never trusted from storage.
 */
export const cartItemSchema = z.object({
  productId: z.string().min(1).max(64),
  variantId: z.string().min(1).max(64).nullable(),
  quantity: z.number().int().min(1).max(MAX_QUANTITY_PER_LINE),
});

export const storedCartSchema = z.object({
  version: z.literal(1),
  items: z.array(cartItemSchema).max(MAX_CART_LINES),
});

export type CartItem = z.infer<typeof cartItemSchema>;
export type StoredCart = z.infer<typeof storedCartSchema>;

/** Input to `priceCart`: one line with a server-resolved unit price. */
export const priceLineInputSchema = z.object({
  unitPrice: z.number().int().nonnegative(),
  quantity: z.number().int().min(1).max(MAX_QUANTITY_PER_LINE),
});
