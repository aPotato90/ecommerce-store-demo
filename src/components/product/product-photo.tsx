import Image from "next/image";

import { PHOTO_SIZES, photosFor, type PhotoRole } from "@/data/product-photos";
import type { Category } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

export const CARD_SIZES = "(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 48vw";

const ROOM_TINT: Record<Category, string> = {
  home: "color-mix(in srgb, var(--room-home) 30%, var(--tile))",
  kitchen: "color-mix(in srgb, var(--room-kitchen) 22%, var(--tile))",
  desk: "color-mix(in srgb, var(--room-desk) 22%, var(--tile))",
  outdoor: "color-mix(in srgb, var(--room-outdoor) 30%, var(--tile))",
};

type PhotoProduct = { slug: string; name: string; category: Category };

/**
 * One product photograph in a 4:5 box. Shows the owner-supplied file from
 * `public/products/` once it is credited in `src/data/product-photos.ts`, and a clearly
 * labelled placeholder until then. The box size never changes, so swapping in a real
 * photo causes no layout shift.
 */
export function ProductPhoto({
  product,
  role = "main",
  sizes = CARD_SIZES,
  priority = false,
  decorative = false,
  className,
  imageClassName,
}: {
  product: PhotoProduct;
  role?: PhotoRole;
  sizes?: string;
  priority?: boolean;
  /** True when a visible name sits next to the photo, so it adds nothing for screen readers. */
  decorative?: boolean;
  className?: string;
  imageClassName?: string;
}) {
  const slot = photosFor(product.slug)?.[role];
  const box = cn("relative aspect-[4/5] w-full overflow-hidden", className);

  if (slot?.credit) {
    const { width, height } = PHOTO_SIZES[role];
    return (
      <div className={cn(box, "tile")} data-photo={role}>
        <Image
          src={slot.src}
          alt={decorative ? "" : slot.alt}
          width={width}
          height={height}
          sizes={sizes}
          preload={priority}
          loading={priority ? "eager" : "lazy"}
          className={cn("size-full object-cover", imageClassName)}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(box, "text-foreground")}
      style={{ background: ROOM_TINT[product.category] }}
      data-photo={role}
      data-placeholder=""
      {...(decorative
        ? { "aria-hidden": true }
        : {
            role: "img",
            "aria-label": `${slot?.alt ?? product.name} (placeholder, photo to come)`,
          })}
    >
      <div className="absolute inset-0 flex flex-col justify-between p-[8%]">
        <span />
        <span className="text-[clamp(1rem,2.4vw,1.75rem)] leading-tight font-medium tracking-[-0.02em] text-balance">
          {product.name}
        </span>
        <span className="text-[clamp(0.75rem,1.4vw,0.8125rem)] font-medium">
          {role === "main"
            ? "Placeholder: photo to come"
            : "Placeholder: in-use photo to come"}
        </span>
      </div>
    </div>
  );
}
