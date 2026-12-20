# ecommerce-store-demo

**Kestrel & Co.** is a portfolio demo of a modern online shop built by
[Emmanuel Kelvin](https://example.com). It's meant to look and behave like a real store, but the
brand and the products are made up, and payments run through
**Paystack test mode only**. Prices are in Nigerian naira (NGN).

> **Demo disclaimer.** This is not a real business. Nothing is for sale, nothing ships and no
> real payment is ever taken. Use only Paystack test cards. Contact addresses use `example.com`.

| Checkout                                                      | Order detail                                                         |
| ------------------------------------------------------------- | -------------------------------------------------------------------- |
| ![Checkout page in light mode](docs/screenshots/checkout.png) | ![Order detail page in dark mode](docs/screenshots/order-detail.png) |

## Features

- **Storefront ("Specimen shelf" design).** A pale, quiet shop with one cobalt accent, pill
  buttons and square product tiles; each room (home, kitchen, desk, outdoor) gets its own colour
  field on the home page. `/shop` has category chips, a collapsible price range, sorting, search
  and "load more", all kept in the URL. Product pages have variants, a quantity picker, a photo
  gallery and "Goes well with". There are no star ratings or reviews.
- **Interactions.** Instant search in the header (an ARIA combobox: arrow keys, Enter, Escape),
  quick view from any tile, hover swap to the in-use photo (swipe on touch), a cart drawer with
  a fly-to-cart animation and count bump, saved items (a wishlist kept in this browser, at
  `/saved`), toasts with undo, a brief "Added" state on the add button, a full-screen gallery
  with tap-to-zoom, a sticky add-to-cart bar on phones and animated (FLIP) filtering and sorting.
  Every animation uses transform/opacity only and is skipped under `prefers-reduced-motion`.
- **Cart.** Saved to `localStorage` and validated with Zod on load, so tampered data can't break
  the app. It still works when storage is blocked. You get a cart drawer and a full `/cart` page
  with stock limits, a free-shipping progress bar, undo after removing an item and
  screen-reader announcements.
- **Pricing on the server's terms.** `priceCart` is a pure, tested function: line totals, free
  shipping from ₦75,000 (otherwise a flat ₦3,500) and 7.5% VAT, all in integer **kobo**
  (₦1 = 100 kobo). VAT is rounded half up to the nearest kobo using integer maths only. The
  cart only stores product ids and quantities. Prices always come from the catalogue.
- **Paystack checkout (test mode).** `/checkout` collects (fake) contact and delivery details,
  the server re-prices the cart from its own catalogue and starts a Paystack transaction in
  NGN. After payment, Paystack redirects to `/checkout/callback`, where the server verifies
  the transaction and the order is saved. `/orders` and `/orders/[id]` show the order history,
  with **Cancel order** and a demo-only **Advance status** button
  (paid → processing → shipped → delivered).
- **Firebase.** Anonymous auth only starts when a visitor needs it (checkout or orders), never
  on first page view. Orders live at `users/{uid}/orders/{paystackReference}`, protected by
  deny-by-default security rules with field validation and an explicit status lifecycle. The
  rules are covered by emulator tests.
- **Product photos.** Real stock photos from Unsplash or Pexels, downloaded by hand, stored in
  `public/products/` and credited at `/credits` (see [Product photos](#product-photos)). Nothing
  is hotlinked. Until a photo is added the site shows a clearly labelled placeholder of the
  same size, so adding photos causes no layout shift.
- **Quality.** Semantic HTML, keyboard support, visible focus, WCAG AA contrast, light and dark
  themes with no flash on load, `prefers-reduced-motion` support and a mobile-first layout
  checked at 320, 375, 768 and 1280 px. Axe-core audits (WCAG 2.2 AA) and CLS checks are part
  of the browser QA script.

## Tech stack

| Area        | Tools                                                                  |
| ----------- | ---------------------------------------------------------------------- |
| Framework   | Next.js 16 (App Router, Cache Components), React 19, TypeScript strict |
| UI          | Tailwind CSS v4, shadcn/ui (Radix), lucide-react, sonner               |
| Data & auth | Firebase client SDK: Auth (anonymous) + Firestore                      |
| Payments    | Paystack REST API from the server, **test mode only**, NGN (kobo)      |
| Validation  | Zod, React Hook Form                                                   |
| Testing     | Vitest, Firebase rules-unit-testing + emulator, Playwright + axe-core  |
| Tooling     | ESLint, Prettier (with the Tailwind plugin), npm                       |

## Getting started

Requirements: **Node.js 20.9+** (22 recommended) and npm. The Firestore emulator used by
`npm run test:rules` and `npm run emulators` also needs **Java 11+**.

```bash
git clone https://github.com/apotato90/ecommerce-store-demo.git
cd ecommerce-store-demo
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev                  # http://localhost:3000
```

The storefront and cart work without any keys. Firebase is only needed for guest sessions and
order history. Paystack is only needed for checkout.

### 1. Create a Firebase project

1. In the [Firebase console](https://console.firebase.google.com/), create a project (Google
   Analytics is optional).
2. **Build → Authentication → Get started → Sign-in method**: enable **Anonymous**.
3. **Build → Firestore Database → Create database**: pick a location and start in
   **production mode**.
4. **Firestore → Rules**: paste the contents of [`firestore.rules`](./firestore.rules) and
   publish. The rules are deliberately not deployed from this repo.
5. **Project settings → General → Your apps**: add a **Web app** and copy its config values into
   the `NEXT_PUBLIC_FIREBASE_*` variables in `.env.local`.
6. **Authentication → Settings → Authorized domains**: add your deployment's domain.

### 2. Get Paystack test keys

1. Create a free [Paystack](https://dashboard.paystack.com/#/signup) account. You don't need to
   activate your business for test mode.
2. Make sure the dashboard is in **Test mode**.
3. **Settings → API Keys & Webhooks**: copy the **Test Secret Key** (`sk_test_…`) into
   `PAYSTACK_SECRET_KEY` and the **Test Public Key** (`pk_test_…`) into
   `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` in `.env.local`. Never use live keys with this project:
   the server refuses any secret key that doesn't start with `sk_test_` and shows a "test mode
   only" error instead.
4. Set **`NEXT_PUBLIC_SITE_URL`** to the address you open the store on (for example
   `http://localhost:3000` locally, or your deployment's `https://` URL). The checkout sends
   Paystack a `callback_url` of `${NEXT_PUBLIC_SITE_URL}/checkout/callback`, so if this is
   wrong, Paystack sends shoppers back to the wrong place. `NEXT_PUBLIC_*` values are built
   into the app, so rebuild after changing it.

The secret key is only read by server code (`src/lib/paystack/server.ts`, which imports
`server-only`). The browser never talks to the Paystack API directly: it is redirected to
Paystack's hosted test checkout page. `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` isn't needed for that
redirect flow; it's kept for reference and for a future inline (popup) checkout.

### Environment variables

| Variable                                   | Visibility      | Purpose                                                |
| ------------------------------------------ | --------------- | ------------------------------------------------------ |
| `NEXT_PUBLIC_FIREBASE_API_KEY`             | public          | Firebase web config                                    |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`         | public          | Firebase web config                                    |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID`          | public          | Firebase web config                                    |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`      | public          | Firebase web config                                    |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | public          | Firebase web config                                    |
| `NEXT_PUBLIC_FIREBASE_APP_ID`              | public          | Firebase web config                                    |
| `NEXT_PUBLIC_FIREBASE_USE_EMULATORS`       | public          | `true` to use the local Auth + Firestore emulators     |
| `NEXT_PUBLIC_SITE_URL`                     | public          | Site URL (metadata and the Paystack callback URL)      |
| `NEXT_PUBLIC_PORTFOLIO_URL`                | public          | Portfolio link in the footer                           |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`          | public          | Paystack test public key (`pk_test_…`)                 |
| `PAYSTACK_SECRET_KEY`                      | **server only** | Paystack test secret key. Never expose, log or commit. |

Firebase web config values are not secrets: they identify the project, and access is enforced
by `firestore.rules`. Only `.env.example` is committed. Every other `.env*` file is git-ignored.

### Running against the Firebase emulators

No Firebase project is needed for local development:

```bash
npm run emulators                                   # Auth :9099 + Firestore :8080 (project demo-kestrel)
NEXT_PUBLIC_FIREBASE_USE_EMULATORS=true npm run dev # in a second terminal
```

## How to try the checkout

1. Set up Firebase (or the emulators) and your Paystack **test** keys as above, then
   `npm run dev`.
2. Add a few products to the cart and click **Checkout**.
3. Fill in the form with **fake** details: an `example.com` email, a made-up name, a
   Nigerian-format mobile number such as `0803 000 0000`, and any address. Then click
   **Pay with Paystack (test mode)**.
4. On Paystack's test checkout page, pay with one of Paystack's **test cards** (see below).
   You can also cancel there, or press the browser's **Back** button, to see what happens
   when you return without paying:
   - **Cancel** sends you to `/checkout/callback`. The checkout asks Paystack to do this
     through `metadata.cancel_action`. The server still verifies the reference with Paystack
     and shows **Payment not completed** with **Try again**. No order is saved.
   - **Back** returns you to `/checkout` with a usable button. Your cart and form details are
     still there, even if the browser restores the page from its back/forward cache with the
     "Redirecting…" state frozen. The page also resets itself if the redirect hasn't left
     after 15 seconds, and then shows "Couldn't open Paystack. Please try again."
5. Paystack sends you back to `/checkout/callback`. The server verifies the payment and the
   order is saved, then `/orders/[id]` opens. Try **Advance status** and **Cancel order**.
   Refreshing the callback page shows "already saved" instead of creating a duplicate.

### Paystack test cards

Only Paystack test cards work in test mode, and no real money moves. Paystack publishes the
current test cards (successful payment, PIN/OTP flows and declined cards) with their CVV, PIN
and OTP values on its official
[Test Payments](https://paystack.com/docs/payments/test-payments/) page. Use the details from
that page. They aren't copied here because Paystack's docs couldn't be reached to verify them
when this was written, and a wrong number is worse than a link. Never enter a real card.

### What the server checks

- `initializeCheckout` (a Server Action) receives **only** product ids, variants, quantities
  and the customer fields. It re-prices everything from `src/data/products.ts`, enforces stock
  and the 6-line cap, and creates the Paystack transaction. It sends the amount in kobo,
  currency `NGN`, an unguessable reference (`kc-` + 128 random bits) and the cart lines as
  metadata.
- `verifyCheckout` calls Paystack's verify endpoint and accepts the payment **only** if the
  status is `success`, the currency is `NGN` and the amount equals the total re-computed on the
  server from the metadata cart lines.

### Honest limitation (sandbox only)

After the server verifies a payment, the **visitor's browser** saves the order to Firestore
(signed in anonymously), using the Paystack reference as the document id so it can only be
saved once. The security rules validate every field and only allow the demo status changes.
Even so, this is **not tamper-proof**: a determined visitor could write a self-consistent fake
order into their own history. That's acceptable for a sandbox portfolio demo where no money
moves, but not for a real shop.

## Product photos

Each product needs two photos. Find them on [Unsplash](https://unsplash.com) or
[Pexels](https://www.pexels.com), check each one's licence allows free commercial use (skip
"Unsplash+" images), download it and save it in `public/products/` with the exact file name
below. Never hotlink.

**House style, so the grid looks like one shop**

- **Main** (`<slug>-main.jpg`): the product alone on a plain, light, seamless background
  (white, pale grey or light stone), soft daylight from one side, the whole product in frame
  and centred with some space around it.
- **In use** (`<slug>-alt.jpg`): the same kind of product in a room or outdoors, natural light,
  the product clearly the subject.
- **Never:** brand names, logos or labels, recognisable products (laptops, phones, branded
  keyboards), text overlays, recognisable faces.

**Crop and size.** Both are **4:5 portrait** JPEGs. Main: **2000 × 2500 px** (big enough for
the 2× zoom). In use: **1600 × 2000 px**. Export at about 80% quality (aim for under 400 KB);
`next/image` makes the smaller sizes. Keep the product inside the middle 80% so the tile and
zoom crops never cut it off.

**Then credit it** in `PHOTO_CREDITS` in `src/data/product-photos.ts`:

```ts
"aster-ceramic-vase-main": {
  photographer: "Jane Doe",
  source: "Unsplash",
  url: "https://unsplash.com/photos/…", // the photo's page, not the image file
},
```

The photo appears as soon as its credit exists, and `/credits` lists it. `npm test` fails if a
credited file is missing or if a file in `public/products/` has no credit. If a photo you find
doesn't quite match a product (a different colour, say), change the product's name, tagline or
variants in `src/data/products.ts` and the alt text in `src/data/product-photos.ts` to match it.

| File                                   | Photo  | Search for                                             | What to look for                                                                               |
| -------------------------------------- | ------ | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `aster-ceramic-vase-main.jpg`          | Main   | matte ceramic bud vase white background                | A small round-bellied vase with a narrow neck, sand or beige glaze, one stem in it.            |
| `aster-ceramic-vase-alt.jpg`           | In use | ceramic vase single flower windowsill                  | A bud vase on a windowsill or shelf, soft morning light.                                       |
| `washed-linen-throw-main.jpg`          | Main   | folded linen blanket neutral background                | A neatly folded oatmeal or natural linen throw, crumpled texture visible.                      |
| `washed-linen-throw-alt.jpg`           | In use | linen throw blanket on sofa                            | A linen throw draped over a sofa arm or the foot of a bed.                                     |
| `ember-soy-candle-main.jpg`            | Main   | amber glass candle jar white background                | A candle in an amber glass tumbler, lit or unlit, no printed label or a blank one.             |
| `ember-soy-candle-alt.jpg`             | In use | candle burning on table cosy evening                   | The same kind of candle burning on a table in a warm, dim room.                                |
| `halden-table-lamp-main.jpg`           | Main   | mushroom table lamp white background                   | A dome-shaped mushroom lamp in cream or off-white, switched off or softly lit.                 |
| `halden-table-lamp-alt.jpg`            | In use | mushroom lamp bedside table                            | The lamp lit on a bedside table or sideboard in a calm room.                                   |
| `slow-morning-pour-over-set-main.jpg`  | Main   | pour over coffee dripper glass carafe white background | A glass carafe with a pour-over dripper on top, no brand marks.                                |
| `slow-morning-pour-over-set-alt.jpg`   | In use | pour over coffee brewing kettle                        | Hot water being poured into a dripper, kitchen counter, morning light.                         |
| `speckled-stoneware-mug-pair-main.jpg` | Main   | two speckled ceramic mugs white background             | Two matching cream mugs with dark speckles, side by side.                                      |
| `speckled-stoneware-mug-pair-alt.jpg`  | In use | speckled ceramic mug coffee morning table              | One or two speckled mugs in use on a table, coffee or tea in them.                             |
| `end-grain-oak-board-main.jpg`         | Main   | end grain wooden cutting board                         | A thick end-grain board with the checkerboard grain visible, light wood.                       |
| `end-grain-oak-board-alt.jpg`          | In use | wooden cutting board bread kitchen counter             | The board in use with bread or vegetables on a kitchen counter.                                |
| `copper-stovetop-kettle-main.jpg`      | Main   | copper kettle white background                         | A round copper stovetop kettle with a dark handle, no brand stamp.                             |
| `copper-stovetop-kettle-alt.jpg`       | In use | copper kettle on gas stove                             | The kettle on a hob, maybe with steam, in a lived-in kitchen.                                  |
| `field-notebook-trio-main.jpg`         | Main   | kraft paper notebooks stack                            | Three plain pocket notebooks with kraft or coloured covers, no printing.                       |
| `field-notebook-trio-alt.jpg`          | In use | open notebook pen wooden desk                          | A pocket notebook open on a desk with a pen, dot-grid pages if possible.                       |
| `walnut-monitor-riser-main.jpg`        | Main   | wooden monitor stand desk shelf                        | A dark walnut desk shelf or monitor stand, ideally empty, plain wall behind.                   |
| `walnut-monitor-riser-alt.jpg`         | In use | minimal wooden desk setup monitor stand                | A tidy desk with a wooden monitor stand in use. Avoid any visible logos on screens or laptops. |
| `merino-felt-desk-mat-main.jpg`        | Main   | grey felt desk mat                                     | A plain grey felt desk pad seen from above, nothing printed on it.                             |
| `merino-felt-desk-mat-alt.jpg`         | In use | felt desk pad workspace keyboard notebook              | The desk mat in use under a keyboard or notebook. Avoid branded keyboards and laptops.         |
| `meridian-desk-clock-main.jpg`         | Main   | wooden desk clock white background                     | A small analogue clock with a wooden body and a light face, no brand name on the dial.         |
| `meridian-desk-clock-alt.jpg`          | In use | analog clock on desk shelf                             | The clock on a desk or shelf next to books or a plant.                                         |
| `trail-insulated-bottle-main.jpg`      | Main   | insulated steel water bottle white background          | A plain insulated bottle in pale blue or a muted colour, no logo.                              |
| `trail-insulated-bottle-alt.jpg`       | In use | water bottle hiking trail backpack                     | The bottle outdoors: on a rock, in a backpack pocket or held on a trail. No faces.             |
| `waxed-canvas-daypack-main.jpg`        | Main   | olive canvas backpack white background                 | A plain waxed-canvas rucksack in olive with leather or brass details, no logo patch.           |
| `waxed-canvas-daypack-alt.jpg`         | In use | canvas backpack outdoors city                          | The pack worn or set down outdoors; if a person is in shot, no recognisable face.              |
| `harbor-rechargeable-lantern-main.jpg` | Main   | camping lantern white background                       | A compact lantern in sand or neutral colour with a carry handle, no brand marks.               |
| `harbor-rechargeable-lantern-alt.jpg`  | In use | lantern camping night tent                             | The lantern lit at a campsite or on a table at dusk.                                           |
| `folding-camp-stool-main.jpg`          | Main   | folding camping stool                                  | A small folding stool with a canvas seat and wooden or dark legs, plain background.            |
| `folding-camp-stool-alt.jpg`           | In use | camp stool campsite outdoors                           | The stool set up outdoors by a tent, a fire or a lake.                                         |

## Production notes

A real store would not let the browser write orders. Instead it would:

- Receive Paystack **webhooks** (`charge.success`) on a server endpoint and verify the
  `x-paystack-signature` header: an HMAC SHA-512 of the raw request body with your secret key.
  Reject anything that doesn't match.
- Verify the transaction server-side (status, currency, amount against the stored order), then
  write the order with the Firebase **Admin SDK** from the server, keyed by the reference so
  retries are idempotent.
- Make orders read-only for customers in the security rules and move status changes
  (fulfilment, cancellations and refunds) to trusted server code.

The webhook isn't built in this demo.

## Scripts

| Command                     | What it does                                                       |
| --------------------------- | ------------------------------------------------------------------ |
| `npm run dev`               | Start the dev server                                               |
| `npm run build`             | Production build                                                   |
| `npm start`                 | Serve the production build                                         |
| `npm run lint`              | ESLint                                                             |
| `npm run typecheck`         | Generate route types and run `tsc`                                 |
| `npm run format`            | Format with Prettier (`format:check` to verify)                    |
| `npm test`                  | Unit tests (pricing, catalogue, filters, cart, checkout, Paystack) |
| `npm run test:rules`        | Firestore security rules tests on the emulator (needs Java)        |
| `npm run emulators`         | Start the Auth + Firestore emulators                               |
| `npm run test:e2e`          | Browser QA + axe-core audit against a running server (see below)   |
| `npm run test:e2e:checkout` | Checkout/orders browser tests with emulators and a mock Paystack   |

`test:e2e` drives Chromium through the main flows (search, filters, URL state, add to cart,
persistence, undo, stock limits, mobile menu, blocked storage) and runs axe-core on every main
page at 375, 768 and 1280 px in both themes:

```bash
npx playwright install chromium   # first time only
npm run build && npm start        # in one terminal
npm run test:e2e                  # in another (BASE_URL defaults to http://localhost:3000)
```

`test:e2e:checkout` tests checkout and orders against the Firebase emulators and a **local
mock of Paystack** (`scripts/mock-paystack.mjs`), so it never calls the real Paystack API or
attempts a real payment. It covers form validation, success, abandoned, failed, tampered
amount, wrong currency, gateway errors with retry, duplicate callbacks, cancel and advance
status. It also covers returning from Paystack without paying: a real **Back** navigation
that Chromium restores from the back/forward cache (Playwright disables that cache by
default, so this check launches Chromium without `--disable-back-forward-cache`), a
simulated `pageshow` restore, the tab becoming visible again, the 15-second timeout,
**Cancel** on the Paystack page, and a return while the payment is still open. It also runs
axe-core on the new pages at 375, 768 and 1280 px in both themes:

```bash
NEXT_PUBLIC_FIREBASE_USE_EMULATORS=true NEXT_PUBLIC_SITE_URL=http://localhost:3100 npm run build
npm run test:e2e:checkout          # starts the emulators, the mock and `next start` on :3100
```

The app only accepts the `PAYSTACK_API_BASE_URL` override the tests use if it points at
`http://127.0.0.1` or `http://localhost`.

## Project structure

```
src/
  app/                 Routes: /, /shop, /shop/[slug], /cart, /checkout,
                       /checkout/callback, /orders, /orders/[id], not-found
  app/checkout/actions.ts  Server Actions: initializeCheckout, verifyCheckout
  components/
    cart/              Cart provider, drawer, line items, summary
    product/           ProductPhoto (photo or placeholder), tiles, quick view, gallery, buy box
    saved/             Saved items (wishlist) provider, heart button, /saved view
    layout/            Header, footer, demo banner, theme toggle, mobile menu
    shop/              URL-driven product browser
    checkout/          Checkout form, callback states, test-mode notice
    auth/ orders/      On-demand anonymous auth, order history and detail
    ui/                shadcn/ui components
  data/products.ts     Fictional catalogue (server-side source of truth)
  data/product-photos.ts  Photo slots, search brief and credits for each product
  lib/
    shop/              Types, Zod schemas, priceCart, filters, catalogue helpers
    cart/              localStorage cart store
    wishlist/          localStorage saved-items store
    motion/            Fly-to-cart and reduced-motion helpers
    checkout/          Zod schemas, server-side repricing, verification logic, references
    paystack/          Server-only Paystack REST client (test keys only)
    orders/            Status lifecycle helpers
    firebase/          Client init, auth helpers, order model
  proxy.ts             Real 404 status for unknown product slugs
firestore.rules        Security rules (paste into the Firebase console)
tests/rules/           Emulator tests for the rules
scripts/e2e.mjs        Playwright + axe-core browser QA
scripts/e2e-checkout.mjs   Checkout/orders browser tests (emulators + mock Paystack)
scripts/mock-paystack.mjs  Local mock of the Paystack endpoints, for tests only
```

## Notes

- **Order size.** Carts and orders are capped at 6 different products (up to 10 of each).
  Firestore rules can't loop, so each order line is checked one by one, and one rule evaluation
  is limited to 1000 expressions. The tests include a worst-case 6-line order to guard this
  limit.
- **Order statuses.** The rules allow exactly paid → processing → shipped → delivered, plus
  paid or processing → cancelled. Nothing else on an order can change after it's saved.
- **No indexing.** The site sets `noindex` so the demo doesn't show up next to real shops.

---

Demo store. No real orders. Paystack test mode. Built by Emmanuel Kelvin.
