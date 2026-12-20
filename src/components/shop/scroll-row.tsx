"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { prefersReducedMotion } from "@/lib/motion/motion";

/** A horizontal, snap-scrolling list with previous/next buttons for mouse and keyboard users. */
export function ScrollRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const list = useRef<HTMLUListElement>(null);
  const scroll = (direction: 1 | -1) => {
    const el = list.current;
    if (!el) return;
    el.scrollBy({
      left: direction * el.clientWidth * 0.8,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };
  return (
    <div>
      <div className="wrap mb-4 hidden justify-end gap-2 md:flex">
        <Button variant="secondary" size="icon" onClick={() => scroll(-1)}>
          <ArrowLeftIcon aria-hidden="true" />
          <span className="sr-only">Scroll {label} back</span>
        </Button>
        <Button variant="secondary" size="icon" onClick={() => scroll(1)}>
          <ArrowRightIcon aria-hidden="true" />
          <span className="sr-only">Scroll {label} forward</span>
        </Button>
      </div>
      <ul
        ref={list}
        aria-label={label}
        className="no-scrollbar flex snap-x snap-mandatory scroll-px-[clamp(1rem,3vw,2.5rem)] gap-3 overflow-x-auto px-[clamp(1rem,3vw,2.5rem)] md:gap-4"
      >
        {children}
      </ul>
    </div>
  );
}
