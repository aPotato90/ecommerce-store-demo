"use client";

import { HeartIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

import { useSaved } from "./saved-provider";

/** Heart toggle. Its pressed state is only shown once saved items have loaded. */
export function SaveButton({
  product,
  className,
  size = "icon",
  variant = "secondary",
}: {
  product: Pick<Product, "id" | "name">;
  className?: string;
  size?: "icon" | "icon-sm" | "icon-lg";
  variant?: "secondary" | "outline" | "ghost";
}) {
  const { isSaved, toggle, hydrated } = useSaved();
  const saved = hydrated && isSaved(product.id);
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      aria-pressed={saved}
      aria-label={`Save ${product.name}`}
      onClick={() => toggle(product)}
      className={cn("group/save relative z-10", className)}
      data-saved={saved || undefined}
    >
      <HeartIcon
        aria-hidden="true"
        className={cn(
          "transition-[transform,fill,color] duration-200 ease-(--ease-out-quint) group-active/save:scale-90",
          saved && "fill-brand text-brand",
        )}
      />
    </Button>
  );
}
