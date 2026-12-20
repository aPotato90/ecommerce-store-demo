import type { Metadata } from "next";
import Link from "next/link";

import { creditedPhotos } from "@/data/product-photos";
import { products } from "@/data/products";

export const metadata: Metadata = {
  title: "Photo credits",
  description: "Who took the product photos used in this demo store.",
};

export default function CreditsPage() {
  const names = new Map(products.map((product) => [product.slug, product.name]));
  const credits = creditedPhotos();

  return (
    <div className="wrap pt-8 md:pt-12">
      <header className="mb-10 grid max-w-2xl gap-3">
        <h1 className="text-title">Photo credits</h1>
        <p className="text-lead text-muted-foreground">
          Product photos come from Unsplash and Pexels under their free licences, are
          stored with the site rather than hotlinked, and show stand-in products: Kestrel
          &amp; Co. and its catalogue are fictional.
        </p>
      </header>
      {credits.length === 0 ? (
        <p className="max-w-2xl rounded-2xl bg-card p-6 text-muted-foreground">
          No photos have been added yet, so every product shows a labelled placeholder.
        </p>
      ) : (
        <ul className="grid max-w-3xl gap-3">
          {credits.map(({ slug, role, credit }) => (
            <li key={`${slug}-${role}`} className="rounded-2xl bg-card p-5">
              <p className="font-medium">
                <Link href={`/shop/${slug}`} className="rounded-sm hover:underline">
                  {names.get(slug) ?? slug}
                </Link>
                <span className="text-muted-foreground">
                  {role === "main" ? ", product photo" : ", in-use photo"}
                </span>
              </p>
              <p className="text-muted-foreground">
                Photo by {credit!.photographer} on{" "}
                <a
                  href={credit!.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-sm text-foreground underline underline-offset-4"
                >
                  {credit!.source}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
