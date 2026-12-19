import Link from "next/link";

import { photoIsPresent } from "@/components/photo-slot";
import { STUDIO_PHOTO_LIST } from "@/data/photos";
import { mainNav, siteConfig } from "@/lib/site";

const linkClass =
  "inline-flex min-h-11 items-center text-surface-muted transition-colors duration-150 hover:text-surface-ink hover:underline";

export function SiteFooter() {
  const credited = STUDIO_PHOTO_LIST.filter(
    (photo) => photo.credit && photoIsPresent(photo),
  );
  return (
    <footer className="mt-auto bg-surface pt-16 text-surface-ink [--ring:var(--surface-ink)]">
      <div className="wrap grid gap-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="text-lead max-w-sm">
            A fictional stoneware studio, made up for a portfolio project. Small firings,
            four glazes, sixteen pieces.
          </p>
        </div>
        <nav aria-label="Footer" className="md:col-span-4">
          <h2 className="font-semibold">Shop</h2>
          <ul className="mt-2 grid grid-cols-2 gap-x-6">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/orders" className={linkClass}>
                Your orders
              </Link>
            </li>
            <li>
              <Link href="/cart" className={linkClass}>
                Cart
              </Link>
            </li>
          </ul>
        </nav>
        <div className="md:col-span-3">
          <h2 className="font-semibold">About this demo</h2>
          <p className="mt-3 text-surface-muted">
            Built by{" "}
            <a
              href={siteConfig.portfolioUrl}
              className="font-medium text-surface-ink underline"
              target="_blank"
              rel="noreferrer"
            >
              {siteConfig.author}
              <span className="sr-only"> (portfolio, opens in a new tab)</span>
            </a>
            . Mail to{" "}
            <a href={`mailto:${siteConfig.supportEmail}`} className="underline">
              {siteConfig.supportEmail}
            </a>{" "}
            is not read.
          </p>
          <p className="mt-3 text-surface-muted">
            Product pictures are rendered in code.{" "}
            {credited.length > 0 ? (
              <>
                Studio photos by{" "}
                {credited.map((photo, index) => (
                  <span key={photo.id}>
                    {index > 0 && (index === credited.length - 1 ? " and " : ", ")}
                    <a href={photo.credit!.url} className="underline">
                      {photo.credit!.photographer}
                    </a>{" "}
                    on {photo.credit!.source}
                  </span>
                ))}
                .
              </>
            ) : (
              "Studio photos are placeholders for now."
            )}
          </p>
        </div>
      </div>
      <div className="wrap mt-16 pb-6">
        <p className="text-step-small">
          <strong className="font-semibold">{siteConfig.disclaimer}</strong>{" "}
          <span className="text-surface-muted">
            Brand, pieces, people and story are fictional.
          </span>
        </p>
        <p
          aria-hidden="true"
          className="mt-6 text-[clamp(2.75rem,13.2vw,15rem)] leading-[0.8] font-semibold tracking-[-0.06em] whitespace-nowrap"
        >
          Kestrel &amp; Co.
        </p>
      </div>
    </footer>
  );
}
