import { z } from "zod";

import { products } from "@/data/products";

/**
 * Saved products, kept only in this browser (localStorage). It stores product ids, nothing
 * else; anything unknown or malformed is dropped on read. If storage is blocked the list
 * still works in memory for the visit.
 */
export const WISHLIST_STORAGE_KEY = "kestrel-saved";
export const MAX_SAVED = 50;

const storedSchema = z.object({
  version: z.literal(1),
  ids: z.array(z.string().min(1).max(64)).max(MAX_SAVED),
});

const EMPTY: string[] = [];
const knownIds = new Set(products.map((p) => p.id));

let ids: string[] | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

/** Keeps known ids only, without duplicates, newest first, capped. */
export function sanitizeSaved(input: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of input) {
    if (!knownIds.has(id) || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (out.length === MAX_SAVED) break;
  }
  return out;
}

function readStorage(): string[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
  } catch {
    return [];
  }
  if (!raw) return [];
  try {
    const parsed = storedSchema.safeParse(JSON.parse(raw));
    if (parsed.success) return sanitizeSaved(parsed.data.ids);
  } catch {
    // Invalid JSON: fall through.
  }
  try {
    window.localStorage.removeItem(WISHLIST_STORAGE_KEY);
  } catch {
    // Storage unavailable.
  }
  return [];
}

function writeStorage(next: string[]) {
  try {
    window.localStorage.setItem(
      WISHLIST_STORAGE_KEY,
      JSON.stringify({ version: 1, ids: next }),
    );
  } catch {
    // Blocked or full: keep the list in memory for this visit.
  }
}

export function getSavedSnapshot(): string[] {
  if (ids === null) ids = readStorage();
  return ids;
}

export function getServerSavedSnapshot(): string[] {
  return EMPTY;
}

function onStorage(event: StorageEvent) {
  if (event.key === WISHLIST_STORAGE_KEY || event.key === null) {
    ids = readStorage();
    emit();
  }
}

export function subscribeSaved(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function setSaved(updater: (current: string[]) => string[]) {
  const next = sanitizeSaved(updater(getSavedSnapshot()));
  ids = next;
  writeStorage(next);
  emit();
}

/** Adds the id at the front, or removes it if already saved. Returns true if now saved. */
export function toggleSaved(id: string): boolean {
  const wasSaved = getSavedSnapshot().includes(id);
  setSaved((current) => (wasSaved ? current.filter((x) => x !== id) : [id, ...current]));
  return !wasSaved;
}
