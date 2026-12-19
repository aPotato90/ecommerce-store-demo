import { Skeleton } from "@/components/ui/skeleton";

/** Same grid, picture ratio and text rhythm as the real product grid, so nothing jumps. */
export function ProductGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div
      className="mt-6 grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4"
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <Skeleton className="aspect-[4/5] w-full bg-surface" />
          <Skeleton className="mt-3 h-5 w-3/4" />
          <Skeleton className="mt-2 h-4 w-1/2" />
          <Skeleton className="mt-3 h-4.5 w-14" />
        </div>
      ))}
    </div>
  );
}
