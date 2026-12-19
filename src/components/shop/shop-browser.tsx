"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SearchIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";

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
import { GLAZES } from "@/lib/shop/glazes";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  GLAZE_IDS,
  type Category,
  type GlazeId,
} from "@/lib/shop/types";
import { cn } from "@/lib/utils";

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
    listRef.current?.querySelectorAll<HTMLAnchorElement>("li a")[index]?.focus();
  }, [visibleCount]);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const activeFilterCount =
    Number(filters.category !== null) +
    Number(filters.glaze !== null) +
    Number(filters.minPrice !== PRICE_FLOOR || filters.maxPrice !== PRICE_CEILING);

  const hasActiveFilters =
    filters.q !== "" ||
    filters.category !== null ||
    filters.glaze !== null ||
    filters.minPrice !== PRICE_FLOOR ||
    filters.maxPrice !== PRICE_CEILING;

  function clearFilters() {
    clearTimeout(debounce.current ?? undefined);
    navigate({ ...DEFAULT_FILTERS, sort: filters.sort });
  }

  const chip = (active: boolean) =>
    cn(
      "press inline-flex min-h-11 items-center gap-2 px-4 text-base transition-colors duration-150",
      active
        ? "bg-foreground text-background"
        : "bg-secondary text-secondary-foreground hover:bg-foreground/10",
    );

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-1.5">
          <Label htmlFor="shop-search">Search</Label>
          <div className="relative">
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref={searchInput}
              id="shop-search"
              type="search"
              value={draft}
              maxLength={80}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Try “carafe”, “coffee” or “lagoon”"
              autoComplete="off"
              className="pl-9"
            />
          </div>
        </div>
        <div className="flex items-end gap-3">
          <div className="flex flex-1 flex-col gap-1.5 sm:w-56 sm:flex-none">
            <Label htmlFor="shop-sort">Sort by</Label>
            {/* The wrapper keeps Radix's pre-hydration native select out of the
                column gap, which otherwise shifts the grid by 6px on hydrate. */}
            <div className="relative">
              <Select
                value={filters.sort}
                onValueChange={(value) => navigate({ sort: value as SortOption })}
              >
                <SelectTrigger id="shop-sort" className="h-11 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="lg:hidden"
            aria-expanded={filtersOpen}
            aria-controls="shop-filters"
            onClick={() => setFiltersOpen((open) => !open)}
          >
            Filters
            {activeFilterCount > 0 && (
              <span>
                ({activeFilterCount}
                <span className="sr-only"> active</span>)
              </span>
            )}
          </Button>
        </div>
      </div>

      <aside
        id="shop-filters"
        aria-label="Filters"
        className={cn(
          "mt-6 flex-wrap items-end gap-x-10 gap-y-6 lg:flex",
          filtersOpen ? "flex flex-col items-stretch lg:flex-row lg:items-end" : "hidden",
        )}
      >
        <fieldset>
          <legend className="text-step-small mb-2 text-muted-foreground">Category</legend>
          <div className="flex flex-wrap gap-2">
            {[null, ...CATEGORIES].map((category: Category | null) => {
              const active = filters.category === category;
              return (
                <button
                  key={category ?? "all"}
                  type="button"
                  aria-pressed={active}
                  onClick={() => navigate({ category })}
                  className={chip(active)}
                >
                  {category ? CATEGORY_LABELS[category] : "All"}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-step-small mb-2 text-muted-foreground">Glaze</legend>
          <div className="flex flex-wrap gap-2">
            {GLAZE_IDS.map((glaze: GlazeId) => {
              const active = filters.glaze === glaze;
              return (
                <button
                  key={glaze}
                  type="button"
                  aria-pressed={active}
                  onClick={() => navigate({ glaze: active ? null : glaze })}
                  className={chip(active)}
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-4.5 w-3.5 ring-1 ring-current/30 ring-inset"
                    style={{ backgroundColor: GLAZES[glaze].swatch }}
                  />
                  {GLAZES[glaze].label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="w-full max-w-xs lg:w-60">
          <legend className="text-step-small mb-2 text-muted-foreground">Price</legend>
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
            className="py-3"
          />
          <p className="text-step-small flex justify-between text-muted-foreground">
            <span>{priceLabel(price[0])}</span>
            <span>{priceLabel(price[1])}</span>
          </p>
        </fieldset>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex min-h-11 items-center self-start underline lg:self-end"
          >
            Clear filters
          </button>
        )}
      </aside>

      <p
        role="status"
        className="text-step-small mt-8 tone-bar-top pt-5 text-muted-foreground"
      >
        {results.length === 0
          ? "No pieces match your filters."
          : `Showing ${visibleCount} of ${results.length} ${results.length === 1 ? "piece" : "pieces"}${
              filters.category ? ` in ${CATEGORY_LABELS[filters.category]}` : ""
            }${filters.glaze ? ` in ${GLAZES[filters.glaze].label}` : ""}${
              filters.q ? ` for “${filters.q}”` : ""
            }.`}
      </p>

      {results.length === 0 ? (
        <div className="mt-6 flex flex-col items-start gap-4 bg-card px-6 py-14">
          <h2 className="text-lead">Nothing found</h2>
          <p className="max-w-[52ch] text-muted-foreground">
            Try a different search term, widen the price range, or pick another category
            or glaze.
          </p>
          <Button type="button" size="lg" onClick={clearFilters}>
            Clear all filters
          </Button>
        </div>
      ) : (
        <>
          <ul
            ref={listRef}
            aria-label="Products"
            aria-busy={isPending}
            className={cn(
              "mt-6 grid grid-cols-2 gap-x-3 gap-y-12 transition-opacity duration-150 sm:gap-x-6 md:grid-cols-3 xl:grid-cols-4",
              isPending && "opacity-60",
            )}
          >
            {visible.map((product, index) => (
              <li key={product.id} className="flex">
                <ProductCard
                  product={product}
                  headingLevel="h2"
                  glaze={filters.glaze}
                  priority={index < 2}
                  sizes="(min-width: 1280px) 23vw, (min-width: 768px) 31vw, 48vw"
                />
              </li>
            ))}
          </ul>
          {visibleCount < results.length && (
            <div className="mt-14 flex justify-center">
              <Button
                type="button"
                variant="secondary"
                size="xl"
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
