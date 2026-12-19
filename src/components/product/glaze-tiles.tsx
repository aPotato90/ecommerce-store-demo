"use client";

import Image from "next/image";
import { useId } from "react";

import { tilePath } from "@/lib/shop/stills";
import type { GlazeId, VariantOption } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

/**
 * Glaze choice as the studio's own test tiles. Native radios underneath, so arrow keys,
 * labels and form semantics come for free.
 */
export function GlazeTiles({
  legend,
  options,
  value,
  onChange,
  className,
  legendClassName,
}: {
  legend: React.ReactNode;
  options: readonly VariantOption[];
  value: GlazeId;
  onChange: (glaze: GlazeId) => void;
  className?: string;
  legendClassName?: string;
}) {
  const name = useId();
  return (
    <fieldset className={className}>
      <legend className={cn("text-step-small", legendClassName)}>{legend}</legend>
      <div className="mt-3 grid grid-cols-4 gap-3">
        {options.map((option) => {
          const checked = option.id === value;
          return (
            <label key={option.id} className="group relative block cursor-pointer">
              <input
                type="radio"
                name={name}
                value={option.id}
                checked={checked}
                onChange={() => onChange(option.id)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "block bg-surface outline-offset-3 transition-[outline-color] duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[6px] peer-focus-visible:outline-ring",
                  checked
                    ? "outline-3 outline-foreground"
                    : "outline-3 outline-transparent group-hover:outline-foreground/30",
                )}
              >
                <Image
                  src={tilePath(option.id)}
                  alt=""
                  width={320}
                  height={400}
                  sizes="120px"
                  className="h-auto w-full"
                />
              </span>
              <span
                className={cn(
                  "text-step-small mt-2 block",
                  checked ? "font-semibold" : "text-muted-foreground",
                )}
              >
                {option.label}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
