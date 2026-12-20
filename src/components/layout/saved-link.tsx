"use client";

import Link from "next/link";
import { HeartIcon } from "lucide-react";

import { useSaved } from "@/components/saved/saved-provider";
import { Button } from "@/components/ui/button";
import { pluralize } from "@/lib/format";
import { cn } from "@/lib/utils";

export function SavedLink({ className }: { className?: string }) {
  const { ids, hydrated } = useSaved();
  const count = hydrated ? ids.length : 0;
  return (
    <Button asChild variant="ghost" size="icon" className={cn("relative", className)}>
      <Link href="/saved" aria-label={`Saved items, ${pluralize(count, "item")}`}>
        <HeartIcon aria-hidden="true" />
        {count > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-0.5 right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-foreground px-1 text-[0.6875rem] leading-none font-semibold text-background tabular-nums"
          >
            {count}
          </span>
        )}
      </Link>
    </Button>
  );
}
