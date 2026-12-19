import type { Metadata } from "next";
import { Suspense } from "react";

import { CallbackView } from "@/components/checkout/callback-view";
import { Skeleton } from "@/components/ui/skeleton";

// Verification and saving happen in the browser after Paystack redirects here, behind the
// on-demand anonymous auth gate, so navigations into this page are not expected to be instant.
export const instant = false;

export const metadata: Metadata = {
  title: "Confirming your payment",
  description: "Verifying your Paystack test-mode payment.",
};

export default function CheckoutCallbackPage() {
  return (
    <div className="wrap max-w-5xl pt-8 pb-24 md:pt-14">
      <h1 className="text-head mb-8">Payment</h1>
      <Suspense
        fallback={
          <div aria-busy="true" className="space-y-3">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-24 w-full" />
          </div>
        }
      >
        <CallbackView />
      </Suspense>
    </div>
  );
}
