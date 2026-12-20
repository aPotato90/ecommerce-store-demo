"use client";

import { ChevronLeftIcon, ChevronRightIcon, ZoomInIcon, ZoomOutIcon } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { PhotoRole } from "@/data/product-photos";
import type { Product } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

import { ProductPhoto } from "./product-photo";

const ROLES: PhotoRole[] = ["main", "alt"];
const ROLE_LABEL: Record<PhotoRole, string> = {
  main: "product photo",
  alt: "in-use photo",
};

/**
 * Product photos: stacked on wide screens, a swipeable strip on phones. Any photo opens a
 * full-screen viewer with tap-to-zoom.
 */
export function ProductGallery({
  product,
  photoRef,
}: {
  product: Pick<Product, "slug" | "name" | "category">;
  /** The main photo box, used as the fly-to-cart origin. */
  photoRef?: React.Ref<HTMLDivElement>;
}) {
  const [viewer, setViewer] = useState<number | null>(null);
  const [current, setCurrent] = useState(0);
  const strip = useRef<HTMLDivElement>(null);

  return (
    <div className="relative">
      <div
        ref={strip}
        className="-mx-[clamp(1rem,3vw,2.5rem)] no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto px-[clamp(1rem,3vw,2.5rem)] md:mx-0 md:grid md:gap-3 md:overflow-visible md:px-0"
        onScroll={(event) => {
          const el = event.currentTarget;
          setCurrent(Math.round(el.scrollLeft / Math.max(1, el.clientWidth - 32)));
        }}
      >
        {ROLES.map((role, index) => (
          <div
            key={role}
            ref={index === 0 ? photoRef : undefined}
            className="relative w-[88%] shrink-0 snap-center md:w-full"
          >
            <ProductPhoto
              product={product}
              role={role}
              priority={index === 0}
              sizes="(min-width: 768px) 50vw, 88vw"
            />
            <button
              type="button"
              onClick={() => setViewer(index)}
              className="absolute inset-0 cursor-zoom-in focus-visible:outline-offset-[-4px]"
            >
              <span className="sr-only">
                Open {ROLE_LABEL[role]} {index + 1} of {ROLES.length} full screen
              </span>
            </button>
          </div>
        ))}
      </div>
      <p aria-hidden="true" className="mt-3 flex justify-center gap-1.5 md:hidden">
        {ROLES.map((role, index) => (
          <span
            key={role}
            className={cn(
              "h-1.5 rounded-full bg-foreground transition-[width,opacity] duration-200",
              index === current ? "w-5 opacity-100" : "w-1.5 opacity-30",
            )}
          />
        ))}
      </p>

      <PhotoViewer product={product} index={viewer} onIndexChange={setViewer} />
    </div>
  );
}

function PhotoViewer({
  product,
  index,
  onIndexChange,
}: {
  product: Pick<Product, "slug" | "name" | "category">;
  index: number | null;
  onIndexChange: (index: number | null) => void;
}) {
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const open = index !== null;
  const role = ROLES[index ?? 0];

  function show(next: number) {
    setZoomed(false);
    onIndexChange((next + ROLES.length) % ROLES.length);
  }

  function pointAt(event: React.MouseEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${Math.min(100, Math.max(0, x))}% ${Math.min(100, Math.max(0, y))}%`);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setZoomed(false);
          onIndexChange(null);
        }
      }}
    >
      <DialogContent
        className="flex h-dvh max-h-dvh w-full max-w-none flex-col rounded-none bg-background p-0"
        closeClassName="top-4 right-4"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") show((index ?? 0) + 1);
          if (event.key === "ArrowLeft") show((index ?? 0) - 1);
        }}
      >
        <div className="flex items-center gap-3 px-4 py-4 pr-20">
          <DialogTitle className="truncate text-lg">{product.name}</DialogTitle>
          <DialogDescription className="sr-only">
            Photo {(index ?? 0) + 1} of {ROLES.length}. Use the arrow keys to switch
            photos and the zoom button, or tap the photo, to zoom.
          </DialogDescription>
        </div>
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <div
            className={cn(
              "mx-auto h-full max-w-full touch-pinch-zoom",
              zoomed ? "cursor-zoom-out" : "cursor-zoom-in",
            )}
            style={{ aspectRatio: "4 / 5" }}
            onClick={(event) => {
              pointAt(event);
              setZoomed((z) => !z);
            }}
            onPointerMove={(event) => {
              if (zoomed && event.pointerType === "mouse") pointAt(event);
            }}
            data-zoomed={zoomed || undefined}
          >
            <div
              className="size-full transition-transform duration-300 ease-(--ease-out-quint) motion-reduce:transition-none"
              style={{ transform: zoomed ? "scale(2)" : "none", transformOrigin: origin }}
            >
              <ProductPhoto
                product={product}
                role={role}
                sizes="100vw"
                className="h-full"
              />
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center gap-2 p-4">
          <Button variant="secondary" size="icon" onClick={() => show((index ?? 0) - 1)}>
            <ChevronLeftIcon aria-hidden="true" />
            <span className="sr-only">Previous photo</span>
          </Button>
          <Button variant="secondary" onClick={() => setZoomed((z) => !z)}>
            {zoomed ? (
              <ZoomOutIcon aria-hidden="true" />
            ) : (
              <ZoomInIcon aria-hidden="true" />
            )}
            {zoomed ? "Zoom out" : "Zoom in"}
          </Button>
          <Button variant="secondary" size="icon" onClick={() => show((index ?? 0) + 1)}>
            <ChevronRightIcon aria-hidden="true" />
            <span className="sr-only">Next photo</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
