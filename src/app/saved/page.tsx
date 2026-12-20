import type { Metadata } from "next";

import { SavedView } from "@/components/saved/saved-view";

export const metadata: Metadata = {
  title: "Saved",
  description: "Products you saved in this browser.",
};

export default function SavedPage() {
  return (
    <div className="wrap pt-8 md:pt-12">
      <header className="mb-8 grid gap-3">
        <h1 className="text-title">Saved</h1>
        <p className="text-lead max-w-xl text-muted-foreground">
          Saved items stay in this browser only. No account needed.
        </p>
      </header>
      <SavedView />
    </div>
  );
}
