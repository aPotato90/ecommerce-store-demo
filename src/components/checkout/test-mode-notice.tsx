import { cn } from "@/lib/utils";

/** Prominent reminder that payments are Paystack test-mode only. */
export function TestModeNotice({ className }: { className?: string }) {
  return (
    <aside aria-label="Test mode" className={cn("bg-card p-5", className)}>
      <p className="font-semibold">Test mode: no real money</p>
      <p className="mt-1 text-muted-foreground">
        You&apos;ll be sent to Paystack&apos;s test checkout. Pay with a{" "}
        <a
          href="https://paystack.com/docs/payments/test-payments/"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-foreground underline"
        >
          Paystack test card
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        , never a real one. Nothing is charged and nothing ships.
      </p>
    </aside>
  );
}
