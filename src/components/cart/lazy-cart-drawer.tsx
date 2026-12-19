"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import { useCart } from "./cart-provider";

export const loadCartDrawer = () => import("./cart-drawer");

const CartDrawer = dynamic(() => loadCartDrawer().then((mod) => mod.CartDrawer), {
  ssr: false,
});

/**
 * The drawer (and the Radix dialog code behind it) is only downloaded the first time the cart
 * opens, so it costs nothing on first load. The cart button prefetches it on hover or focus.
 */
export function LazyCartDrawer() {
  const { isOpen } = useCart();
  const [mounted, setMounted] = useState(false);
  if (isOpen && !mounted) setMounted(true);
  return mounted ? <CartDrawer /> : null;
}
