import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="wrap pt-16 pb-32 md:pt-24">
      <h1 className="text-head max-w-[14ch]">We couldn&apos;t find that page</h1>
      <p className="mt-6 max-w-[52ch] text-muted-foreground">
        The piece or page you&apos;re looking for doesn&apos;t exist in this demo shop. It
        may have been renamed, or the link might be mistyped.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="xl">
          <Link href="/shop">Browse the shop</Link>
        </Button>
        <Button asChild size="xl" variant="secondary">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}
