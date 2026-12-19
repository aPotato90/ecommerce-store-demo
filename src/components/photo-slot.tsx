import "server-only";

import { existsSync } from "node:fs";
import path from "node:path";

import Image from "next/image";

import type { StudioPhoto } from "@/data/photos";
import { cn } from "@/lib/utils";

export function photoIsPresent(photo: StudioPhoto): boolean {
  return existsSync(path.join(process.cwd(), "public", photo.src));
}

/**
 * A studio photograph, or, until the owner adds the file, a clearly labelled placeholder
 * that says exactly what goes here. Placeholders are part of the demo, not broken images.
 */
export function PhotoSlot({
  photo,
  sizes,
  className,
  priority = false,
}: {
  photo: StudioPhoto;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  const style = { aspectRatio: `${photo.width} / ${photo.height}` };
  if (photoIsPresent(photo)) {
    return (
      <figure className={cn("relative", className)}>
        <Image
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          sizes={sizes}
          preload={priority}
          className="h-auto w-full bg-surface object-cover"
          style={style}
        />
        {photo.credit && (
          <figcaption className="text-step-small mt-2 text-muted-foreground">
            Photo: {photo.credit.photographer} on {photo.credit.source}
          </figcaption>
        )}
      </figure>
    );
  }
  return (
    <figure
      className={cn(
        "relative min-h-56 w-full min-w-0 bg-surface text-surface-ink",
        className,
      )}
      style={style}
      aria-label={`Photo placeholder: ${photo.alt}`}
    >
      <figcaption className="text-step-small absolute inset-0 flex flex-col justify-end gap-1 p-4 sm:p-6">
        <span className="font-semibold">Photo placeholder</span>
        <span>
          {photo.src.replace("/photos/", "public/photos/")}, {photo.width}×{photo.height}{" "}
          px ({photo.ratio})
        </span>
        <span className="max-w-md text-surface-ink/80">{photo.brief}</span>
      </figcaption>
    </figure>
  );
}
