"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

const loadSheet = () => import("./mobile-nav-sheet");

const MobileNavSheet = dynamic(() => loadSheet().then((mod) => mod.MobileNavSheet), {
  ssr: false,
});

/** The menu sheet's code is fetched on first use (prefetched on hover or focus). */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onPointerEnter={loadSheet}
        onFocus={loadSheet}
        onClick={() => {
          setMounted(true);
          setOpen(true);
        }}
        className="press inline-flex min-h-11 items-center px-2 font-medium hover:underline lg:hidden"
      >
        Menu
      </button>
      {mounted && <MobileNavSheet open={open} onOpenChange={setOpen} />}
    </>
  );
}
