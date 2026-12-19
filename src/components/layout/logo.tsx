import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({
  onClick,
  className,
}: {
  onClick?: () => void;
  className?: string;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className={cn(
        "-mx-1 inline-flex min-h-11 items-center px-1 text-lg font-semibold tracking-[-0.03em] whitespace-nowrap",
        className,
      )}
    >
      Kestrel &amp; Co.
    </Link>
  );
}
