"use client";

import { useRouter } from "next/navigation";
import { SearchIcon, XIcon } from "lucide-react";
import { useDeferredValue, useId, useMemo, useRef, useState } from "react";

import { ProductPhoto } from "@/components/product/product-photo";
import { products } from "@/data/products";
import { formatPrice, pluralize } from "@/lib/format";
import { searchProducts } from "@/lib/shop/filters";
import { CATEGORY_LABELS } from "@/lib/shop/types";
import { cn } from "@/lib/utils";

const LIMIT = 6;

/**
 * Search-as-you-type over the catalogue (an ARIA 1.2 combobox with a listbox popup).
 * Arrow keys move through results, Enter opens the highlighted product or, with nothing
 * highlighted, the full results on /shop. Escape clears and closes.
 */
export function InstantSearch({
  id,
  className,
  inline = false,
  autoFocus = false,
  onNavigate,
}: {
  id: string;
  className?: string;
  /** Results render in the flow (inside the phone search dialog) instead of a popup. */
  inline?: boolean;
  autoFocus?: boolean;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const deferred = useDeferredValue(query);
  const trimmed = deferred.trim();

  const results = useMemo(() => searchProducts(products, trimmed, LIMIT), [trimmed]);
  const open = trimmed.length > 0 && (inline || focused);
  const optionId = (index: number) => `${listId}-option-${index}`;

  function go(href: string) {
    setQuery("");
    setActive(-1);
    inputRef.current?.blur();
    onNavigate?.();
    router.push(href);
  }

  function seeAll() {
    const q = query.trim();
    go(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && results.length > 0) {
      event.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (event.key === "ArrowUp" && results.length > 0) {
      event.preventDefault();
      setActive((i) => (i <= 0 ? results.length - 1 : i - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const picked = open ? results[active] : undefined;
      if (picked) go(`/shop/${picked.slug}`);
      else seeAll();
    } else if (event.key === "Escape") {
      if (query) {
        event.preventDefault();
        event.stopPropagation();
        setQuery("");
        setActive(-1);
      }
    }
  }

  const status = !trimmed
    ? ""
    : results.length === 0
      ? `No products match “${trimmed}”.`
      : `${pluralize(results.length, "product")} found. Use the arrow keys to choose one.`;

  return (
    <div
      role="search"
      aria-label="Site"
      className={cn("relative", className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocused(false);
          setActive(-1);
        }
      }}
    >
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <SearchIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-muted-foreground"
      />
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="search"
        enterKeyHint="search"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        placeholder="Search products"
        autoComplete="off"
        spellCheck={false}
        maxLength={80}
        autoFocus={autoFocus}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(-1);
        }}
        onFocus={() => setFocused(true)}
        onKeyDown={onKeyDown}
        className="h-11 w-full rounded-full bg-card pr-11 pl-11 text-base outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      />
      {query && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setQuery("");
            setActive(-1);
            inputRef.current?.focus();
          }}
          className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <XIcon aria-hidden="true" className="size-4" />
        </button>
      )}

      <div
        className={cn(
          inline
            ? "mt-4"
            : "absolute top-full right-0 z-50 mt-2 w-[min(28rem,calc(100vw-2rem))] origin-top rounded-2xl bg-popover p-2 shadow-[0_18px_48px_-12px_rgb(0_0_0/0.28)] transition-[opacity,transform] duration-200 ease-(--ease-out-quint)",
          !inline && !open && "pointer-events-none invisible -translate-y-1 opacity-0",
        )}
      >
        <ul
          id={listId}
          role="listbox"
          aria-label="Matching products"
          className={cn(!open && "hidden")}
        >
          {open &&
            results.map((product, index) => (
              <li
                key={product.id}
                id={optionId(index)}
                role="option"
                aria-selected={index === active}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => go(`/shop/${product.slug}`)}
                onPointerMove={() => setActive(index)}
                className="flex cursor-pointer items-center gap-3 rounded-xl p-2 aria-selected:bg-secondary"
              >
                <ProductPhoto
                  product={product}
                  decorative
                  sizes="48px"
                  className="w-12 shrink-0 rounded-lg"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{product.name}</span>
                  <span className="block text-[0.9375rem] text-muted-foreground">
                    {CATEGORY_LABELS[product.category]}
                  </span>
                </span>
                <span className="text-[0.9375rem] tabular-nums">
                  {formatPrice(product.price)}
                </span>
              </li>
            ))}
        </ul>
        {open && (
          <div className="flex items-center justify-between gap-3 px-2 pt-2 pb-1 text-[0.9375rem]">
            <p className="text-muted-foreground">
              {results.length === 0
                ? `Nothing matches “${trimmed}”.`
                : "Enter opens a result."}
            </p>
            <button
              type="button"
              onPointerDown={(event) => event.preventDefault()}
              onClick={seeAll}
              className="shrink-0 rounded-full px-3 py-1.5 font-medium underline-offset-4 hover:underline"
            >
              See all results
            </button>
          </div>
        )}
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {open ? status : ""}
      </p>
    </div>
  );
}
