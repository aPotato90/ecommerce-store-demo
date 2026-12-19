import Image from "next/image";
import Link from "next/link";

import { HeroWheel } from "@/components/home/hero-wheel";
import { PhotoSlot } from "@/components/photo-slot";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { STUDIO_PHOTOS } from "@/data/photos";
import { STUDIO } from "@/data/studio";
import { getFeaturedProducts, getProductBySlug } from "@/lib/shop/catalogue";
import { GLAZES } from "@/lib/shop/glazes";
import { tilePath, usesFlatFraming } from "@/lib/shop/stills";
import { GLAZE_IDS } from "@/lib/shop/types";

const { firing } = STUDIO;

const steps = [
  {
    when: "Week 1",
    what: "Thrown on the wheel from iron-flecked stoneware, then left under plastic overnight.",
  },
  {
    when: "Week 2",
    what: "Trimmed when leather-hard. Handles and spouts are pulled and joined by hand.",
  },
  {
    when: "Weeks 3–4",
    what: "Dried slowly, then bisque fired to 950 °C so the glaze has something to grip.",
  },
  {
    when: "Week 5",
    what: "Dipped in glaze. The foot ring is waxed first so it stays bare clay.",
  },
  {
    when: "Week 6",
    what: `Glaze fired to ${firing.temperature} °C over eleven hours, then two days of cooling before the kiln opens.`,
  },
];

const care = [
  {
    title: "Use",
    body: "Dishwasher and microwave safe. Not for the hob or under the grill. The bare foot ring can scratch a polished table, so every piece ships with felt dots.",
  },
  {
    title: "Delivery",
    body: "Lagos in 2–4 days, the rest of Nigeria in 5–8 days. Free over ₦75,000, otherwise ₦3,500. All of this is demo copy: nothing ships.",
  },
  {
    title: "Returns",
    body: "Unused pieces can come back within 30 days. Breakages in transit are replaced from the same firing while stock lasts.",
  },
];

export default function HomePage() {
  const featured = getFeaturedProducts().slice(0, 4);
  const carafe = getProductBySlug("carafe-1-litre");
  if (!carafe) throw new Error("The carafe is missing from the catalogue.");

  return (
    <>
      <section aria-labelledby="hero-heading" className="wrap pt-8 md:pt-14">
        <HeroWheel
          slug={carafe.slug}
          price={carafe.price}
          options={carafe.variants.options}
          piece={{
            name: carafe.name,
            model: carafe.model,
            flat: usesFlatFraming(carafe),
          }}
          intro={
            <>
              <h1 id="hero-heading" className="text-display max-w-[11ch]">
                Stoneware fired in Lagos
              </h1>
              <p className="text-lead mt-8 max-w-[34ch]">
                Cups, bowls, carafes and vases thrown in small batches in{" "}
                {STUDIO.place.split(",")[0]} and fired to {firing.temperature}&nbsp;°C.
                Firing {firing.number} is in the shop now.
              </p>
              <div className="mt-9">
                <Button asChild size="xl">
                  <Link href="/shop">Shop firing {firing.number}</Link>
                </Button>
              </div>
            </>
          }
        />
      </section>

      <section aria-labelledby="kiln-heading" className="wrap section-gap">
        <div className="grid gap-y-4 md:grid-cols-12 md:items-end md:gap-x-6">
          <h2 id="kiln-heading" className="text-head md:col-span-6">
            Out of the kiln this week
          </h2>
          <p className="max-w-[62ch] md:col-span-5 md:col-start-8">
            Firing {firing.number} came out on {firing.opened}: {firing.pieces} pieces,{" "}
            {firing.cracked} cracked, the rest checked, photographed and priced. When a
            piece sells out it is gone until the next firing in {firing.next}.
          </p>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
          {featured.map((product) => (
            <li key={product.id} className="flex">
              <ProductCard product={product} sizes="(min-width: 1024px) 23vw, 48vw" />
            </li>
          ))}
        </ul>
        <p className="mt-10">
          <Link href="/shop" className="inline-flex min-h-11 items-center underline">
            See all sixteen pieces
          </Link>
        </p>
      </section>

      <section
        aria-labelledby="made-heading"
        className="mt-[clamp(4.5rem,3rem+7vw,13rem)] bg-field py-[clamp(4rem,3rem+5vw,9rem)] text-field-ink [--muted-foreground:var(--field-muted)] [--ring:var(--field-ink)]"
      >
        <div className="wrap grid gap-y-10 md:grid-cols-12 md:gap-x-6">
          <div className="md:col-span-5">
            <h2 id="made-heading" className="text-head max-w-[10ch]">
              Six weeks from clay to shelf
            </h2>
            <PhotoSlot
              photo={STUDIO_PHOTOS.wheel}
              sizes="(min-width: 768px) 40vw, 100vw"
              className="mt-12"
            />
          </div>
          <ol className="md:col-span-6 md:col-start-7">
            {steps.map((step, index) => (
              <li
                key={step.when}
                className={
                  "grid grid-cols-[6.5rem_1fr] gap-x-6 py-5 sm:grid-cols-[9rem_1fr]" +
                  (index > 0 ? " tone-bar-top [--bar:#2b302e]" : "")
                }
              >
                <span className="font-medium">{step.when}</span>
                <span className="text-field-muted">{step.what}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="glazes-heading" className="wrap section-gap">
        <div className="grid gap-y-4 md:grid-cols-12 md:items-end md:gap-x-6">
          <h2 id="glazes-heading" className="text-head md:col-span-6">
            Four glazes, mixed here
          </h2>
          <p className="max-w-[62ch] md:col-span-5 md:col-start-8">
            Every piece comes in three of these four. The tiles are the ones that hang
            over the glaze buckets in the studio.
          </p>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {GLAZE_IDS.map((id) => (
            <li key={id}>
              <Image
                src={tilePath(id)}
                alt=""
                width={320}
                height={400}
                sizes="(min-width: 1024px) 23vw, 48vw"
                className="h-auto w-full bg-surface"
              />
              <h3 className="text-lead mt-4">{GLAZES[id].label}</h3>
              <p className="mt-2 text-muted-foreground">{GLAZES[id].description}</p>
              <Link
                href={`/shop?glaze=${id}`}
                className="mt-1 inline-flex min-h-11 items-center underline"
              >
                Pieces in {GLAZES[id].label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="opening-heading" className="wrap section-gap">
        <div className="grid gap-y-8 md:grid-cols-12 md:items-end md:gap-x-6">
          <PhotoSlot
            photo={STUDIO_PHOTOS.kiln}
            sizes="(min-width: 768px) 56vw, 100vw"
            className="md:col-span-7"
          />
          <div className="md:col-span-4 md:col-start-9">
            <h2 id="opening-heading" className="text-lead font-medium">
              When the kiln opens
            </h2>
            <p className="mt-3 text-muted-foreground">
              Each piece is checked for cracks, crawled glaze and a level foot before it
              is photographed. Seconds go to the studio kitchen, not the shop.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="care-heading" className="wrap section-gap">
        <PhotoSlot photo={STUDIO_PHOTOS.shelves} sizes="100vw" className="mb-16" />
        <h2 id="care-heading" className="text-head">
          Care and delivery
        </h2>
        <dl className="mt-8">
          {care.map((row, index) => (
            <div
              key={row.title}
              className={
                "grid gap-y-2 py-7 md:grid-cols-12 md:gap-x-6" +
                (index > 0 ? " tone-bar-top" : "")
              }
            >
              <dt className="text-lead md:col-span-4">{row.title}</dt>
              <dd className="max-w-[62ch] md:col-span-7 md:col-start-5">{row.body}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="section-gap" aria-hidden="true" />
    </>
  );
}
