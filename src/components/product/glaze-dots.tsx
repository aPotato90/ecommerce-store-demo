import { GLAZES } from "@/lib/shop/glazes";
import type { VariantOption } from "@/lib/shop/types";

export function GlazeDots({ options }: { options: VariantOption[] }) {
  return (
    <p className="mt-2 flex items-center gap-1.5">
      <span className="sr-only">
        Glazes: {options.map((option) => option.label).join(", ")}
      </span>
      {options.map((option) => (
        <span
          key={option.id}
          aria-hidden="true"
          title={option.label}
          className="inline-block h-4.5 w-3.5 ring-1 ring-foreground/25 ring-inset"
          style={{ backgroundColor: GLAZES[option.id].swatch }}
        />
      ))}
    </p>
  );
}
