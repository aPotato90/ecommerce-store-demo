import type { Metadata } from "next";

import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Pay for your Kestrel & Co. demo order with Paystack in test mode.",
};

export default function CheckoutPage() {
  return (
    <div className="wrap pt-8 pb-24 md:pt-14">
      <h1 className="text-head mb-8">Checkout</h1>
      <CheckoutView />
    </div>
  );
}
