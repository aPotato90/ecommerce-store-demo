import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const KEY = "kestrel-saved";

type FakeStorage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const storage: FakeStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
  return { storage, data };
}

const blockedStorage: FakeStorage = {
  getItem: () => {
    throw new DOMException("blocked", "SecurityError");
  },
  setItem: () => {
    throw new DOMException("blocked", "SecurityError");
  },
  removeItem: () => {
    throw new DOMException("blocked", "SecurityError");
  },
};

async function loadStore(storage: FakeStorage) {
  const handlers: Array<(event: { key: string | null }) => void> = [];
  vi.stubGlobal("window", {
    localStorage: storage,
    addEventListener: (_: string, fn: (event: { key: string | null }) => void) =>
      handlers.push(fn),
    removeEventListener: () => {},
  });
  vi.resetModules();
  const store = await import("./wishlist-store");
  return { store, handlers };
}

const stored = (ids: unknown) => JSON.stringify({ version: 1, ids });
const A = "prd_aster_vase";
const B = "prd_halden_lamp";

describe("wishlist store", () => {
  beforeEach(() => vi.unstubAllGlobals());
  afterEach(() => vi.unstubAllGlobals());

  it("starts empty with nothing stored", async () => {
    const { store } = await loadStore(memoryStorage().storage);
    expect(store.getSavedSnapshot()).toEqual([]);
    expect(store.getServerSavedSnapshot()).toEqual([]);
  });

  it("loads stored ids and drops unknown or duplicate ones", async () => {
    const { storage } = memoryStorage({ [KEY]: stored([A, "nope", A, B]) });
    const { store } = await loadStore(storage);
    expect(store.getSavedSnapshot()).toEqual([A, B]);
  });

  it.each([
    ["invalid JSON", "{not json"],
    ["wrong version", JSON.stringify({ version: 2, ids: [A] })],
    ["wrong shape", JSON.stringify({ version: 1, ids: "x" })],
  ])("discards %s", async (_label, raw) => {
    const mem = memoryStorage({ [KEY]: raw });
    const { store } = await loadStore(mem.storage);
    expect(store.getSavedSnapshot()).toEqual([]);
    expect(mem.data.has(KEY)).toBe(false);
  });

  it("toggles an id on and off and persists it", async () => {
    const mem = memoryStorage();
    const { store } = await loadStore(mem.storage);
    expect(store.toggleSaved(A)).toBe(true);
    expect(store.toggleSaved(B)).toBe(true);
    expect(store.getSavedSnapshot()).toEqual([B, A]);
    expect(JSON.parse(mem.data.get(KEY)!)).toEqual({ version: 1, ids: [B, A] });
    expect(store.toggleSaved(B)).toBe(false);
    expect(store.getSavedSnapshot()).toEqual([A]);
  });

  it("ignores ids that are not in the catalogue", async () => {
    const { store } = await loadStore(memoryStorage().storage);
    store.toggleSaved("prd_made_up");
    expect(store.getSavedSnapshot()).toEqual([]);
  });

  it("notifies subscribers and syncs from other tabs", async () => {
    const mem = memoryStorage();
    const { store, handlers } = await loadStore(mem.storage);
    const listener = vi.fn();
    const unsubscribe = store.subscribeSaved(listener);
    store.toggleSaved(A);
    expect(listener).toHaveBeenCalledTimes(1);

    mem.data.set(KEY, stored([B]));
    handlers.forEach((fn) => fn({ key: KEY }));
    expect(store.getSavedSnapshot()).toEqual([B]);
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
  });

  it("works in memory when storage is blocked", async () => {
    const { store } = await loadStore(blockedStorage);
    expect(store.getSavedSnapshot()).toEqual([]);
    expect(store.toggleSaved(A)).toBe(true);
    expect(store.getSavedSnapshot()).toEqual([A]);
  });

  it("caps the list", async () => {
    const { store } = await loadStore(memoryStorage().storage);
    const many = Array.from({ length: 80 }, () => A);
    expect(store.sanitizeSaved(many)).toEqual([A]);
  });
});
