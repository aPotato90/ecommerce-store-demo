import type { Metadata } from "next";

import { CartView } from "@/components/cart/cart-view";

export const metadata: Metadata = {
  title: "Your cart",
  description: "Review the items in your Kestrel & Co. demo cart.",
};

export default function CartPage() {
  return (
    <div className="wrap pt-8 pb-24 md:pt-14">
      <h1 className="text-head mb-8">Your cart</h1>
      <CartView />
    </div>
  );
}
