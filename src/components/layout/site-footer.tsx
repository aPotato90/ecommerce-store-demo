import Link from "next/link";

import { mainNav, siteConfig } from "@/lib/site";

const linkClass =
  "rounded-sm text-background/80 underline-offset-4 transition-colors hover:text-background hover:underline";

export function SiteFooter() {
  return (
    <footer className="section-gap mt-auto overflow-hidden bg-foreground text-background">
      <div className="wrap grid gap-10 pt-16 pb-10 md:grid-cols-[1.4fr_1fr_1fr] md:pt-20">
        <p className="text-lead max-w-sm text-background/80">
          Goods for home, kitchen, desk and outdoors. A fictional shop, built as a
          portfolio project.
        </p>
        <nav aria-label="Footer">
          <h2 className="mb-3 text-[0.9375rem] font-medium">Shop</h2>
          <ul className="grid gap-2">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/saved" className={linkClass}>
                Saved
              </Link>
            </li>
            <li>
              <Link href="/orders" className={linkClass}>
                Your orders
              </Link>
            </li>
          </ul>
        </nav>
        <div className="grid content-start gap-2">
          <h2 className="mb-1 text-[0.9375rem] font-medium">About this demo</h2>
          <p className="text-background/80">
            Write to{" "}
            <a href={`mailto:${siteConfig.supportEmail}`} className={linkClass}>
              {siteConfig.supportEmail}
            </a>{" "}
            (not monitored).
          </p>
          <p className="text-background/80">
            Built by{" "}
            <a
              href={siteConfig.portfolioUrl}
              className="rounded-sm font-medium text-background underline underline-offset-4"
              target="_blank"
              rel="noreferrer"
            >
              {siteConfig.author}
              <span className="sr-only"> (portfolio, opens in a new tab)</span>
            </a>
          </p>
          <p>
            <Link href="/credits" className={linkClass}>
              Photo credits
            </Link>
          </p>
        </div>
      </div>
      <div className="wrap">
        <p
          aria-hidden="true"
          className="text-[clamp(3.5rem,15.5vw,15rem)] leading-[0.8] font-medium tracking-[-0.055em] whitespace-nowrap select-none"
        >
          Kestrel &amp; Co.
        </p>
      </div>
      <div className="wrap py-6">
        <p className="text-[0.9375rem] text-background/80">
          <strong className="font-semibold text-background">
            {siteConfig.disclaimer}
          </strong>{" "}
          Brand and products are fictional. &copy; {siteConfig.name}
        </p>
      </div>
    </footer>
  );
}
