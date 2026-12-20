"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  getSavedSnapshot,
  getServerSavedSnapshot,
  setSaved,
  subscribeSaved,
  toggleSaved,
} from "@/lib/wishlist/wishlist-store";
import type { Product } from "@/lib/shop/types";

type SavedContextValue = {
  ids: string[];
  hydrated: boolean;
  isSaved: (productId: string) => boolean;
  toggle: (product: Pick<Product, "id" | "name">) => void;
};

const SavedContext = createContext<SavedContextValue | null>(null);
const noopSubscribe = () => () => {};

/** Saved products ("wishlist"), kept in this browser only. */
export function SavedProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const ids = useSyncExternalStore(
    subscribeSaved,
    getSavedSnapshot,
    getServerSavedSnapshot,
  );
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const toggle = useCallback(
    (product: Pick<Product, "id" | "name">) => {
      const before = getSavedSnapshot();
      const nowSaved = toggleSaved(product.id);
      if (nowSaved) {
        toast.success(`Saved ${product.name}.`, {
          description: "Saved items stay in this browser.",
          action: { label: "View saved", onClick: () => router.push("/saved") },
        });
      } else {
        toast(`Removed ${product.name} from saved.`, {
          action: { label: "Undo", onClick: () => setSaved(() => before) },
        });
      }
    },
    [router],
  );

  const value = useMemo<SavedContextValue>(
    () => ({ ids, hydrated, isSaved: (id) => ids.includes(id), toggle }),
    [ids, hydrated, toggle],
  );

  return <SavedContext value={value}>{children}</SavedContext>;
}

export function useSaved(): SavedContextValue {
  const context = useContext(SavedContext);
  if (!context) throw new Error("useSaved must be used inside <SavedProvider>");
  return context;
}
