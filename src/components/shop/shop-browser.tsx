"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowUpDownIcon,
  ChevronDownIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";

import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { products } from "@/data/products";
import {
  DEFAULT_FILTERS,
  filterProducts,
  PAGE_SIZE,
  parseShopParams,
  PRICE_CEILING,
  PRICE_FLOOR,
  PRICE_STEP,
  SORT_OPTIONS,
  toShopSearchParams,
  type ShopFilters,
  type SortOption,
} from "@/lib/shop/filters";
import { CATEGORIES, CATEGORY_LABELS, type Category } from "@/lib/shop/types";
import { prefersReducedMotion } from "@/lib/motion/motion";
import { cn } from "@/lib/utils";

const EASE_OUT_QUINT = "cubic-bezier(0.22, 1, 0.36, 1)";

const SEARCH_DEBOUNCE_MS = 300;

const nairaFormat = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});
const formatNaira = (naira: number) => nairaFormat.format(naira);

function priceLabel(naira: number) {
  const label = formatNaira(naira);
  return naira >= PRICE_CEILING ? `${label}+` : label;
}

export function ShopBrowser() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  // The URL is the single source of truth for filters.
  const filters = useMemo(() => parseShopParams(searchParams), [searchParams]);
  const results = useMemo(() => filterProducts(products, filters), [filters]);
  const visibleCount = Math.min(results.length, filters.page * PAGE_SIZE);
  const visible = results.slice(0, visibleCount);

  function navigate(next: Partial<ShopFilters>) {
    const merged = { ...filters, page: 1, ...next };
    const query = toShopSearchParams(merged).toString();
    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    });
  }

  // Search input: local draft, debounced into the URL. Resets when the URL changes elsewhere
  // (for example a search from the header).
  const [draft, setDraft] = useState(filters.q);
  const [syncedQ, setSyncedQ] = useState(filters.q);
  if (syncedQ !== filters.q) {
    setSyncedQ(filters.q);
    setDraft(filters.q);
  }
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => clearTimeout(debounce.current ?? undefined), []);
  function onSearchChange(value: string) {
    setDraft(value);
    clearTimeout(debounce.current ?? undefined);
    debounce.current = setTimeout(
      () => navigate({ q: value.trim() }),
      SEARCH_DEBOUNCE_MS,
    );
  }

  // Price slider: local while dragging, committed to the URL on release.
  const [price, setPrice] = useState<[number, number]>([
    filters.minPrice,
    filters.maxPrice,
  ]);
  const [syncedPrice, setSyncedPrice] = useState(
    `${filters.minPrice}-${filters.maxPrice}`,
  );
  if (syncedPrice !== `${filters.minPrice}-${filters.maxPrice}`) {
    setSyncedPrice(`${filters.minPrice}-${filters.maxPrice}`);
    setPrice([filters.minPrice, filters.maxPrice]);
  }

  // Focus the "#shop-search" field when arriving from the header search icon.
  const searchInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (window.location.hash === "#shop-search") searchInput.current?.focus();
  }, []);

  // After "Load more", move focus to the first newly revealed product.
  const listRef = useRef<HTMLUListElement>(null);
  const focusFromIndex = useRef<number | null>(null);
  useEffect(() => {
    const index = focusFromIndex.current;
    if (index === null) return;
    focusFromIndex.current = null;
    listRef.current
      ?.querySelectorAll<HTMLElement>("li")
      [index]?.querySelector<HTMLAnchorElement>("h2 a")
      ?.focus();
  }, [visibleCount]);

  const [priceOpen, setPriceOpen] = useState(false);
  const priceActive =
    filters.minPrice !== PRICE_FLOOR || filters.maxPrice !== PRICE_CEILING;

  const hasActiveFilters = filters.q !== "" || filters.category !== null || priceActive;

  function clearFilters() {
    clearTimeout(debounce.current ?? undefined);
    navigate({ ...DEFAULT_FILTERS, sort: filters.sort });
  }

  // Animate the grid when filters or sort change: items slide from where they were (FLIP),
  // new ones fade up. Positions use offsetLeft/offsetTop, which ignore running transforms.
  const visibleKey = visible.map((product) => product.id).join(",");
  const positions = useRef(new Map<string, { x: number; y: number }>());
  useLayoutEffect(() => {
    const list = listRef.current;
    const previous = positions.current;
    const next = new Map<string, { x: number; y: number }>();
    if (!list) {
      positions.current = next;
      return;
    }
    const animate = previous.size > 0 && !prefersReducedMotion();
    let entering = 0;
    for (const el of Array.from(list.children) as HTMLElement[]) {
      const id = el.dataset.id;
      if (!id) continue;
      const position = { x: el.offsetLeft, y: el.offsetTop };
      next.set(id, position);
      if (!animate) continue;
      const before = previous.get(id);
      if (before) {
        const dx = before.x - position.x;
        const dy = before.y - position.y;
        if (dx || dy) {
          el.animate(
            [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }],
            { duration: 480, easing: EASE_OUT_QUINT },
          );
        }
      } else {
        el.animate(
          [
            { opacity: 0, transform: "translateY(16px)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 420,
            easing: EASE_OUT_QUINT,
            delay: Math.min(entering++ * 35, 280),
            fill: "backwards",
          },
        );
      }
    }
    positions.current = next;
  }, [visibleKey]);

  const chip =
    "inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-[0.9375rem] font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.97]";

  return (
    <div className="grid gap-6">
      <div className="grid gap-3">
        <div
          role="group"
          aria-label="Category"
          className="-mx-[clamp(1rem,3vw,2.5rem)] no-scrollbar flex gap-2 overflow-x-auto px-[clamp(1rem,3vw,2.5rem)] py-1"
        >
          {[null, ...CATEGORIES].map((category: Category | null) => {
            const active = filters.category === category;
            return (
              <button
                key={category ?? "all"}
                type="button"
                aria-pressed={active}
                onClick={() => navigate({ category })}
                className={cn(
                  chip,
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-muted",
                )}
              >
                {category ? CATEGORY_LABELS[category] : "All"}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="search"
            aria-label="Shop"
            className="relative min-w-0 flex-[1_1_16rem]"
          >
            <Label htmlFor="shop-search" className="sr-only">
              Search the shop
            </Label>
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref={searchInput}
              id="shop-search"
              type="search"
              value={draft}
              maxLength={80}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search: linen, coffee, camping"
              autoComplete="off"
              className="pl-11"
            />
          </div>
          <button
            type="button"
            aria-expanded={priceOpen}
            aria-controls="price-panel"
            onClick={() => setPriceOpen((open) => !open)}
            className={cn(
              chip,
              priceActive
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-muted",
            )}
          >
            <SlidersHorizontalIcon aria-hidden="true" className="size-4.5" />
            Price
            {priceActive && (
              <span className="tabular-nums">
                {priceLabel(filters.minPrice)} to {priceLabel(filters.maxPrice)}
              </span>
            )}
            <ChevronDownIcon
              aria-hidden="true"
              className={cn(
                "size-4 transition-transform duration-200",
                priceOpen && "rotate-180",
              )}
            />
          </button>
          <div className="relative">
            <Label htmlFor="shop-sort" className="sr-only">
              Sort by
            </Label>
            <Select
              value={filters.sort}
              onValueChange={(value) => navigate({ sort: value as SortOption })}
            >
              <SelectTrigger
                id="shop-sort"
                aria-label="Sort by"
                className="h-11 gap-2 rounded-full border-0 bg-secondary px-5 text-[0.9375rem] font-medium data-[size=default]:h-11"
              >
                <ArrowUpDownIcon aria-hidden="true" className="size-4.5" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div
          id="price-panel"
          inert={!priceOpen}
          className={cn(
            "grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-(--ease-out-quint)",
            priceOpen
              ? "visible grid-rows-[1fr] opacity-100"
              : "invisible grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="overflow-hidden">
            <fieldset className="mt-1 grid max-w-md gap-4 rounded-2xl bg-card p-5">
              <legend className="sr-only">Price range</legend>
              <p aria-hidden="true" className="font-medium">
                Price range
              </p>
              <Slider
                min={PRICE_FLOOR}
                max={PRICE_CEILING}
                step={PRICE_STEP}
                minStepsBetweenThumbs={1}
                value={price}
                onValueChange={(value) => setPrice([value[0], value[1]])}
                onValueCommit={(value) =>
                  navigate({ minPrice: value[0], maxPrice: value[1] })
                }
                thumbLabels={["Minimum price", "Maximum price"]}
                thumbValueText={(value) => priceLabel(value)}
                className="py-2"
              />
              <p className="flex justify-between text-[0.9375rem] text-muted-foreground tabular-nums">
                <span>{priceLabel(price[0])}</span>
                <span>{priceLabel(price[1])}</span>
              </p>
            </fieldset>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p role="status" className="text-[0.9375rem] text-muted-foreground">
          {results.length === 0
            ? "No products match your filters."
            : `Showing ${visibleCount} of ${results.length} ${results.length === 1 ? "product" : "products"}${
                filters.category ? ` in ${CATEGORY_LABELS[filters.category]}` : ""
              }${filters.q ? ` for “${filters.q}”` : ""}.`}
        </p>
        {hasActiveFilters && results.length > 0 && (
          <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
            <XIcon aria-hidden="true" /> Clear filters
          </Button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="grid justify-items-center gap-4 rounded-2xl bg-card px-6 py-16 text-center">
          <h2 className="text-2xl">Nothing found</h2>
          <p className="max-w-sm text-muted-foreground">
            Try another word, widen the price range or pick a different room.
          </p>
          <Button type="button" onClick={clearFilters}>
            Clear all filters
          </Button>
        </div>
      ) : (
        <>
          <ul
            ref={listRef}
            aria-label="Products"
            aria-busy={isPending}
            className="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-4 xl:grid-cols-4"
          >
            {visible.map((product, index) => (
              <li key={product.id} data-id={product.id} className="flex">
                <ProductCard product={product} headingLevel="h2" priority={index < 2} />
              </li>
            ))}
          </ul>
          {visibleCount < results.length && (
            <div className="flex justify-center pt-4">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => {
                  focusFromIndex.current = visibleCount;
                  navigate({ page: filters.page + 1 });
                }}
              >
                Load more ({results.length - visibleCount} more)
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
