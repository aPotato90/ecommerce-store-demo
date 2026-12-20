"use client";

import { SearchIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { InstantSearch } from "./instant-search";

/** Below the lg breakpoint the header search opens as a full-width panel. */
export function MobileSearch() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Search products"
        >
          <SearchIcon aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent
        className="top-0 max-h-dvh w-full max-w-none translate-y-0 rounded-t-none rounded-b-3xl p-4 pt-5 sm:p-6 data-open:slide-in-from-top-4"
        closeClassName="top-5 right-4 sm:right-6"
      >
        <DialogTitle className="mb-4 pr-12 text-xl">Search</DialogTitle>
        <InstantSearch
          id="mobile-search"
          inline
          autoFocus
          onNavigate={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
