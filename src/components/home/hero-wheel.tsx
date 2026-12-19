"use client";

import Link from "next/link";
import { useState } from "react";

import { GlazeTiles } from "@/components/product/glaze-tiles";
import { PieceStage, type StagePiece } from "@/components/product/piece-stage";
import { formatShelfPrice } from "@/lib/format";
import type { GlazeId, VariantOption } from "@/lib/shop/types";

export const HERO_STILL = { width: 1200, height: 1500 } as const;

export function heroStillPath(glaze: GlazeId) {
  return `/stills/hero-wheel-${glaze}.jpg`;
}

/** The home page hero: copy and glaze tiles on the left, the carafe on the banding wheel right. */
export function HeroWheel({
  intro,
  piece,
  slug,
  price,
  options,
}: {
  intro: React.ReactNode;
  piece: StagePiece;
  slug: string;
  price: number;
  options: readonly VariantOption[];
}) {
  const [glaze, setGlaze] = useState<GlazeId>(options[0].id);
  const label = options.find((option) => option.id === glaze)?.label ?? glaze;
  return (
    <div className="grid gap-y-10 md:grid-cols-12 md:gap-x-6">
      <div className="flex flex-col md:col-span-5 md:pb-14">
        {intro}
        <GlazeTiles
          legend="Try the glazes on the carafe"
          options={options}
          value={glaze}
          onChange={setGlaze}
          className="mt-12 max-w-sm md:mt-auto md:pt-12"
        />
      </div>
      <figure className="md:col-span-7">
        <PieceStage
          piece={piece}
          glaze={glaze}
          glazeLabel={label}
          mode="wheel"
          still={{ src: heroStillPath(glaze), ...HERO_STILL }}
          alt={`${piece.name} in ${label} glaze, standing on a steel banding wheel`}
          sizes="(min-width: 768px) 56vw, 100vw"
          priority
          hint="Drag to turn the wheel."
        />
        <figcaption className="text-step-small flex justify-between gap-4">
          <Link href={`/shop/${slug}`} className="underline">
            {piece.name}, in {label}
          </Link>
          <span>{formatShelfPrice(price)}</span>
        </figcaption>
      </figure>
    </div>
  );
}
