import type { Product } from "./types";

/** Millimetres as a short centimetre figure: 85 -> "8.5 cm", 270 -> "27 cm". */
export function formatCm(mm: number): string {
  const cm = Math.round(mm) / 10;
  return `${Number.isInteger(cm) ? cm.toFixed(0) : cm.toFixed(1)} cm`;
}

export function formatWeight(grams: number): string {
  return grams >= 1000 ? `${(Math.round(grams / 100) / 10).toString()} kg` : `${grams} g`;
}

export function formatCapacity(ml: number): string {
  if (ml < 1000) return `${ml} ml`;
  const litres = Math.round(ml / 100) / 10;
  return `${litres} ${litres === 1 ? "litre" : "litres"}`;
}

/** The size that matters for the piece: across for plates and bowls, tall for the rest. */
export function sizeLine(product: Product): string {
  const { height, diameter } = product.spec;
  return product.category === "bowls"
    ? `${formatCm(diameter)} across`
    : `${formatCm(height)} tall`;
}

/** The one-line facts under a product picture, e.g. "24 cm tall, 820 g" or "Only 2 left". */
export function cardMeta(product: Product): string {
  if (product.stock === 0) return "Sold out until the next firing";
  if (product.stock <= 3) return `Only ${product.stock} left`;
  return `${sizeLine(product)}, ${formatWeight(product.spec.weight)}`;
}

export function stockLine(product: Product): string {
  if (product.stock === 0) return "Sold out. It comes back after the next firing.";
  if (product.stock <= 3) return `Only ${product.stock} left from this firing.`;
  return `In stock: ${product.stock} from this firing.`;
}
