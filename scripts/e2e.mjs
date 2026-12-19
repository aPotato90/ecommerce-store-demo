// Browser QA for the storefront: functional flows, layout overflow, console errors and an
// axe-core accessibility audit at 375 / 768 / 1280 px in light and dark themes.
//
// Usage: build and start the app (npm run build && npm start), then
//   BASE_URL=http://localhost:3000 npm run test:e2e
// Set CHROMIUM_PATH to use a pre-installed Chromium instead of `npx playwright install`.

import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const WIDTHS = [320, 375, 768, 1280];
const THEMES = ["light", "dark"];
const PAGES = [
  "/",
  "/shop",
  "/shop/carafe-1-litre",
  "/shop/dinner-plate-27",
  "/cart",
  "/orders",
];
const AXE_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

// Pieces whose name, tagline, tags or glazes mention "coffee" (see filters.test.ts).
const COFFEE_RESULTS = 6;

const failures = [];
let passed = 0;

async function check(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  } catch (error) {
    failures.push({ name, error });
    console.log(
      `  ✗ ${name}\n    ${String(error?.message ?? error)
        .split("\n")
        .slice(0, 6)
        .join("\n    ")}`,
    );
  }
}

async function launch() {
  try {
    return await chromium.launch({
      ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
      // Software WebGL, so the 3D tests run on machines without a GPU.
      args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
    });
  } catch (error) {
    console.error(
      "Could not launch Chromium. Run `npx playwright install chromium` or set CHROMIUM_PATH.",
    );
    throw error;
  }
}

/** Opens a context that records console errors and uncaught exceptions. */
async function openPage(
  browser,
  { width, theme, initScript, reducedMotion = "reduce", ...options },
) {
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    colorScheme: theme,
    reducedMotion,
    ...options,
  });
  if (initScript) await context.addInitScript(initScript);
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return { context, page, errors };
}

// Pages stay mounted (hidden) after client navigations, so always target visible elements.
const visible = (locator) => locator.filter({ visible: true });

async function cartCount(page) {
  const label = await page
    .getByRole("button", { name: /^Cart, \d+ items?$/ })
    .getAttribute("aria-label");
  return Number(label?.match(/(\d+) item/)?.[1] ?? 0);
}

async function noHorizontalOverflow(page) {
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  if (scrollWidth > innerWidth)
    throw new Error(`Horizontal overflow: ${scrollWidth}px > ${innerWidth}px`);
}

async function auditMatrix(browser) {
  for (const width of WIDTHS) {
    for (const theme of THEMES) {
      console.log(`\n${width}px · ${theme}`);
      const { context, page, errors } = await openPage(browser, { width, theme });
      for (const path of PAGES) {
        await check(
          `${path}: renders, ${theme} theme applied, no overflow, no a11y violations`,
          async () => {
            errors.length = 0;
            const response = await page.goto(BASE_URL + path, {
              waitUntil: "networkidle",
            });
            if (!response?.ok()) throw new Error(`HTTP ${response?.status()}`);
            const isDark = await page.evaluate(() =>
              document.documentElement.classList.contains("dark"),
            );
            if (isDark !== (theme === "dark")) throw new Error(`Expected ${theme} theme`);
            await expect(
              page.getByText("Demo store. No real orders. Paystack test mode."),
            ).toBeVisible();
            await expect(page.getByText(/Kestrel & Co\. is fictional/)).toBeVisible();
            await noHorizontalOverflow(page);
            const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
            if (results.violations.length > 0) {
              throw new Error(
                results.violations
                  .map(
                    (v) =>
                      `${v.id} (${v.impact}): ${v.help} → ${v.nodes
                        .map((n) => n.target.join(" "))
                        .slice(0, 3)
                        .join(", ")}`,
                  )
                  .join("\n"),
              );
            }
            if (errors.length > 0)
              throw new Error(`Console errors:\n${errors.join("\n")}`);
          },
        );
      }
      await context.close();
    }
  }
}

async function functionalFlows(browser) {
  console.log("\nShop: search, filters, sort and URL state (1280px)");
  {
    const { context, page, errors } = await openPage(browser, {
      width: 1280,
      theme: "light",
    });
    await page.goto(`${BASE_URL}/shop`, { waitUntil: "networkidle" });

    await check("search updates the URL and results", async () => {
      await page.getByLabel("Search", { exact: true }).fill("coffee");
      await page.waitForURL(/q=coffee/);
      await expect(
        page.getByRole("status").filter({ hasText: "for “coffee”" }),
      ).toBeVisible();
      await expect(
        visible(page.getByRole("list", { name: "Products" }).getByRole("listitem")),
      ).toHaveCount(COFFEE_RESULTS);
    });

    await check("category filter is reflected in the URL and aria-pressed", async () => {
      await page.getByRole("button", { name: "Cups", exact: true }).click();
      await page.waitForURL(/category=cups/);
      await expect(
        page.getByRole("button", { name: "Cups", exact: true }),
      ).toHaveAttribute("aria-pressed", "true");
      expect(new URL(page.url()).searchParams.get("q")).toBe("coffee");
    });

    await check("sort select updates the URL and order", async () => {
      await page.goto(`${BASE_URL}/shop`, { waitUntil: "networkidle" });
      await page.getByRole("combobox", { name: "Sort by" }).click();
      await page.getByRole("option", { name: "Price: low to high" }).click();
      await page.waitForURL(/sort=price-asc/);
      const prices = await visible(
        page.getByRole("list", { name: "Products" }).locator("article"),
      ).evaluateAll((cards) =>
        cards.map((c) => Number(c.textContent.match(/₦([\d,]+)/)[1].replaceAll(",", ""))),
      );
      if (prices.join() !== [...prices].sort((a, b) => a - b).join())
        throw new Error(`Not sorted: ${prices}`);
    });

    await check("deep link restores filters from the URL", async () => {
      await page.goto(`${BASE_URL}/shop?category=vases&sort=price-desc&max=100000`, {
        waitUntil: "networkidle",
      });
      await expect(
        page.getByRole("status").filter({ hasText: "in Vases & jars" }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Vases & jars", exact: true }),
      ).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByRole("combobox", { name: "Sort by" })).toHaveText(
        /Price: high to low/,
      );
      await expect(page.getByRole("slider", { name: "Maximum price" })).toHaveAttribute(
        "aria-valuenow",
        "100000",
      );
    });

    await check("load more reveals the next page and moves focus", async () => {
      await page.goto(`${BASE_URL}/shop`, { waitUntil: "networkidle" });
      const items = visible(
        page.getByRole("list", { name: "Products" }).getByRole("listitem"),
      );
      await expect(items).toHaveCount(12);
      await page.getByRole("button", { name: /Load more/ }).click();
      await page.waitForURL(/page=2/);
      await expect(items).toHaveCount(16);
      const focused = await page.evaluate(
        () => document.activeElement?.closest("li") !== null,
      );
      if (!focused) throw new Error("Focus did not move to the new results");
    });

    await check("empty state offers a reset", async () => {
      await page.goto(`${BASE_URL}/shop?q=zzzz`, { waitUntil: "networkidle" });
      await expect(page.getByRole("heading", { name: "Nothing found" })).toBeVisible();
      await page.getByRole("button", { name: "Clear all filters" }).click();
      await page.waitForURL(`${BASE_URL}/shop`);
      await expect(
        visible(page.getByRole("list", { name: "Products" }).getByRole("listitem")),
      ).toHaveCount(12);
    });

    await check("glaze filter is shareable and shows pieces in that glaze", async () => {
      await page.goto(`${BASE_URL}/shop?category=vases`, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Laterite", exact: true }).click();
      await page.waitForURL(/glaze=laterite/);
      await expect(
        page.getByRole("button", { name: "Laterite", exact: true }),
      ).toHaveAttribute("aria-pressed", "true");
      const items = visible(
        page.getByRole("list", { name: "Products" }).getByRole("listitem"),
      );
      await expect(items).toHaveCount(2);
      const stills = await items
        .locator("img")
        .evaluateAll((imgs) => imgs.map((img) => img.currentSrc || img.src));
      if (!stills.every((src) => decodeURIComponent(src).includes("-laterite")))
        throw new Error(`Cards should show the Laterite still: ${stills}`);
      await page.getByRole("button", { name: "Laterite", exact: true }).click();
      await page.waitForURL((url) => !url.search.includes("glaze="));
    });

    await check("header Search link focuses the shop search field", async () => {
      await page.goto(BASE_URL, { waitUntil: "networkidle" });
      await page.getByRole("banner").getByRole("link", { name: "Search" }).click();
      await page.waitForURL(/\/shop#shop-search/);
      await expect(page.getByLabel("Search", { exact: true })).toBeFocused();
    });

    await check("no console errors during shop flows", async () => {
      if (errors.length) throw new Error(errors.join("\n"));
    });
    await context.close();
  }

  console.log("\nCart: add, persist, update, remove + undo, stock limits (375px dark)");
  {
    const { context, page, errors } = await openPage(browser, {
      width: 375,
      theme: "dark",
    });
    await page.goto(`${BASE_URL}/shop/tumbler-240`, { waitUntil: "networkidle" });

    await check("add to cart with a variant and quantity updates the badge", async () => {
      await page.getByText("Lagoon", { exact: true }).click();
      await expect(page.getByRole("img", { name: /in Lagoon glaze/ })).toBeVisible();
      await page
        .getByRole("button", { name: "Increase quantity of Tumbler, 240 ml" })
        .click();
      await page.getByRole("button", { name: "Add to cart" }).click();
      await expect(page.getByText(/Added 2 × Tumbler, 240 ml \(Lagoon\)/)).toBeVisible();
      await expect.poll(() => cartCount(page)).toBe(2);
      await expect(
        page
          .locator(".sr-only[role=status]")
          .filter({ hasText: "Cart updated: 2 items." }),
      ).toHaveCount(1);
    });

    await check("cart persists after reload", async () => {
      await page.reload({ waitUntil: "networkidle" });
      await expect.poll(() => cartCount(page)).toBe(2);
    });

    await check("cart drawer opens with the line and totals", async () => {
      await page.getByRole("button", { name: /^Cart, / }).click();
      const drawer = page.getByRole("dialog", { name: "Your cart" });
      await expect(drawer.getByRole("link", { name: "Tumbler, 240 ml" })).toBeVisible();
      await expect(drawer.getByText("Glaze: Lagoon")).toBeVisible();
      await expect(drawer.getByText("₦37,000.00").first()).toBeVisible();
      await expect(drawer.getByRole("link", { name: "Checkout" })).toHaveAttribute(
        "href",
        "/checkout",
      );
      await drawer.getByRole("link", { name: "View cart" }).click();
      await page.waitForURL(/\/cart$/);
      await expect(drawer).toBeHidden();
    });

    await check(
      "/cart totals use priceCart (₦3,500 shipping under ₦75,000, 7.5% VAT)",
      async () => {
        const summary = page.getByRole("region", { name: "Order summary" });
        await expect(summary.getByText("₦3,500.00")).toBeVisible();
        await expect(summary.getByText("₦2,775.00")).toBeVisible(); // 7.5% of ₦37,000
        await expect(summary.getByText("₦43,275.00")).toBeVisible();
        await expect(summary.getByRole("link", { name: "Checkout" })).toHaveAttribute(
          "href",
          "/checkout",
        );
        await expect(summary.getByText(/Paystack in test mode/)).toBeVisible();
      },
    );

    await check("quantity can be changed on /cart", async () => {
      await page
        .getByRole("button", { name: "Decrease quantity of Tumbler, 240 ml" })
        .click();
      await expect.poll(() => cartCount(page)).toBe(1);
      await expect(
        page.getByText("Add ₦56,500.00 more for free shipping."),
      ).toBeVisible();
    });

    await check("remove shows an undo toast that restores the line", async () => {
      await page.getByRole("button", { name: "Remove Tumbler, 240 ml" }).click();
      await expect(
        page.getByRole("heading", { name: "Your cart is empty" }),
      ).toBeVisible();
      await page.getByRole("button", { name: "Undo" }).click();
      await expect(page.getByRole("link", { name: "Tumbler, 240 ml" })).toBeVisible();
      await expect.poll(() => cartCount(page)).toBe(1);
    });

    await check("stock limits are respected", async () => {
      await page.goto(`${BASE_URL}/shop/serving-bowl-28`, { waitUntil: "networkidle" });
      const increase = page.getByRole("button", {
        name: "Increase quantity of Serving bowl, 28 cm",
      });
      await increase.click();
      await increase.click();
      await expect(increase).toBeDisabled();
      await page.getByRole("button", { name: "Add to cart" }).click();
      await expect.poll(() => cartCount(page)).toBe(4);
      await page.getByRole("button", { name: "Add to cart" }).click();
      await expect(page.getByText(/already have the maximum of 3/)).toBeVisible();
      await expect.poll(() => cartCount(page)).toBe(4);
    });

    await check("sold-out products cannot be added", async () => {
      await page.goto(`${BASE_URL}/shop/side-plate-20`, {
        waitUntil: "networkidle",
      });
      await expect(page.getByRole("button", { name: "Sold out" })).toBeDisabled();
    });

    await check("mobile menu opens, navigates and closes", async () => {
      await page.getByRole("button", { name: "Menu", exact: true }).click();
      const menu = page.getByRole("dialog", { name: "Kestrel & Co." });
      await menu.getByRole("link", { name: "Cups" }).click();
      await page.waitForURL(/category=cups/);
      await expect(menu).toBeHidden();
      await noHorizontalOverflow(page);
    });

    await check("no console errors during cart flows", async () => {
      if (errors.length) throw new Error(errors.join("\n"));
    });
    await context.close();
  }

  console.log("\nResilience, theming and keyboard");
  await check("tampered cart data is discarded without errors", async () => {
    const { context, page, errors } = await openPage(browser, {
      width: 768,
      theme: "light",
      initScript: () => {
        if (!sessionStorage.getItem("seeded")) {
          sessionStorage.setItem("seeded", "1");
          localStorage.setItem(
            "kestrel-cart",
            '{"version":1,"items":[{"productId":"x","quantity":-5}]}',
          );
        }
      },
    });
    await page.goto(`${BASE_URL}/cart`, { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
    if (errors.length) throw new Error(errors.join("\n"));
    await context.close();
  });

  await check("store works when localStorage is blocked", async () => {
    const { context, page, errors } = await openPage(browser, {
      width: 768,
      theme: "light",
      initScript: () => {
        Object.defineProperty(window, "localStorage", {
          get() {
            throw new DOMException("Blocked", "SecurityError");
          },
        });
      },
    });
    await page.goto(`${BASE_URL}/shop/mug-350`, {
      waitUntil: "networkidle",
    });
    await page.getByRole("button", { name: "Add to cart" }).click();
    await expect.poll(() => cartCount(page)).toBe(1);
    if (errors.length) throw new Error(errors.join("\n"));
    await context.close();
  });

  await check(
    "saved theme is applied before first paint and toggle persists",
    async () => {
      const { context, page } = await openPage(browser, { width: 1280, theme: "light" });
      await page.goto(BASE_URL, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Change colour theme" }).click();
      await page.getByRole("menuitemradio", { name: "Dark" }).click();
      expect(
        await page.evaluate(() => document.documentElement.classList.contains("dark")),
      ).toBe(true);
      // Check the class straight after the HTML is parsed, before hydration.
      await page.goto(BASE_URL, { waitUntil: "commit" });
      await page.waitForFunction(() => document.body !== null);
      expect(
        await page.evaluate(() => document.documentElement.classList.contains("dark")),
      ).toBe(true);
      await context.close();
    },
  );

  await check("mobile filters toggle at 768px", async () => {
    const { context, page } = await openPage(browser, { width: 768, theme: "dark" });
    await page.goto(`${BASE_URL}/shop`, { waitUntil: "networkidle" });
    const toggle = page.getByRole("button", { name: /^Filters/ });
    await expect(page.getByRole("complementary", { name: "Filters" })).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("button", { name: "Pouring", exact: true }).click();
    await page.waitForURL(/category=pouring/);
    await expect(toggle).toContainText("1 active");
    await noHorizontalOverflow(page);
    await context.close();
  });

  await check(
    "keyboard: first Tab reaches the skip link, which moves focus to main",
    async () => {
      const { context, page } = await openPage(browser, { width: 1280, theme: "light" });
      await page.goto(BASE_URL, { waitUntil: "networkidle" });
      await page.keyboard.press("Tab");
      await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
      await page.keyboard.press("Enter");
      expect(await page.evaluate(() => document.activeElement?.id)).toBe("main");
      await context.close();
    },
  );

  await check("unknown product slugs return a 404 with the not-found page", async () => {
    const { context, page } = await openPage(browser, { width: 1280, theme: "light" });
    const response = await page.goto(`${BASE_URL}/shop/not-a-real-product`);
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { name: /couldn't find that page/ }),
    ).toBeVisible();
    await context.close();
  });

  await check("product pages have unique titles and descriptions", async () => {
    const { context, page } = await openPage(browser, { width: 1280, theme: "light" });
    await page.goto(`${BASE_URL}/shop/teapot-700`);
    await expect(page).toHaveTitle("Teapot, 700 ml | Kestrel & Co.");
    const description = await page
      .locator('meta[name="description"]')
      .getAttribute("content");
    if (!description?.includes("A round teapot for three or four cups."))
      throw new Error(`Bad description: ${description}`);
    await context.close();
  });
}

const metrics = {};

/** Sum of layout-shift scores (without recent input) since navigation. */
const CLS_SCRIPT = () => {
  window.__cls = 0;
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (!entry.hadRecentInput) window.__cls += entry.value;
    }
  }).observe({ type: "layout-shift", buffered: true });
};

const stage = (page) => page.locator("[data-viewer]").first();
const threeLoaded = (page) => page.evaluate(() => window.__THREE__ !== undefined);
const canvasShot = (page) => page.locator("[data-viewer] canvas").first().screenshot();

async function threeDimensional(browser) {
  console.log("\n3D viewer: gate, interaction, fallbacks and teardown");

  await check(
    "desktop: the still paints first, then 3D loads after load + idle",
    async () => {
      const { context, page, errors } = await openPage(browser, {
        width: 1280,
        theme: "light",
        reducedMotion: "no-preference",
        initScript: CLS_SCRIPT,
      });
      await page.goto(`${BASE_URL}/shop/carafe-1-litre`, { waitUntil: "commit" });
      await page.waitForFunction(() => document.querySelector("[data-viewer] img"));
      await expect(page.locator("[data-viewer] canvas")).toHaveCount(0);
      await expect(stage(page)).toHaveAttribute("data-gate", "auto");
      await expect(stage(page)).toHaveAttribute("data-viewer", "ready", {
        timeout: 20_000,
      });
      await expect(
        page.getByRole("img", { name: /Carafe, 1 litre in Lagoon/ }),
      ).toHaveCount(
        2, // the still and the canvas
      );
      await page.waitForTimeout(500);
      metrics.clsProductDesktop3d = await page.evaluate(() => window.__cls);
      if (metrics.clsProductDesktop3d > 0) {
        throw new Error(`CLS ${metrics.clsProductDesktop3d}`);
      }
      if (errors.length) throw new Error(errors.join("\n"));
      await context.close();
    },
  );

  await check(
    "forced 3D: drag, glaze swap, keyboard, reset and an axe pass",
    async () => {
      const { context, page, errors } = await openPage(browser, {
        width: 1280,
        theme: "dark",
        reducedMotion: "no-preference",
      });
      await page.goto(`${BASE_URL}/shop/mug-350?3d=1`, { waitUntil: "load" });
      await expect(stage(page)).toHaveAttribute("data-viewer", "ready", {
        timeout: 20_000,
      });
      await page.waitForTimeout(300);
      const before = await canvasShot(page);

      const box = await page.locator("[data-viewer] canvas").boundingBox();
      const y = box.y + box.height / 2;
      await page.mouse.move(box.x + box.width * 0.3, y);
      await page.mouse.down();
      // Measure frames while dragging (software WebGL here, so this is a floor, not a target).
      await page.evaluate(() => {
        window.__frames = 0;
        const tick = () => {
          window.__frames += 1;
          if (!window.__stopFrames) requestAnimationFrame(tick);
        };
        window.__stopFrames = false;
        requestAnimationFrame(tick);
      });
      const start = Date.now();
      for (let i = 0; i <= 60; i += 1) {
        await page.mouse.move(box.x + box.width * (0.3 + i * 0.006), y, { steps: 1 });
        await page.waitForTimeout(16);
      }
      const frames = await page.evaluate(() => {
        window.__stopFrames = true;
        return window.__frames;
      });
      metrics.fpsWhileDraggingSoftwareGl = Math.round(
        (frames * 1000) / (Date.now() - start),
      );
      await page.mouse.up();
      await page.waitForTimeout(1200);
      const dragged = await canvasShot(page);
      if (before.equals(dragged)) throw new Error("Dragging did not turn the piece");

      await page.getByText("Lagoon", { exact: true }).click();
      const viewer = page.getByRole("group", { name: "Mug, 350 ml in Lagoon, 3D view" });
      await expect(viewer).toBeVisible();
      await page.waitForTimeout(200);
      const glazed = await canvasShot(page);
      if (glazed.equals(dragged)) throw new Error("Glaze swap did not repaint");

      await viewer.focus();
      await page.keyboard.press("ArrowLeft");
      await page.waitForTimeout(700);
      const turned = await canvasShot(page);
      if (turned.equals(glazed)) throw new Error("Arrow key did not turn the piece");

      await page.getByRole("button", { name: "Reset view" }).click();
      await page.waitForTimeout(700);
      await noHorizontalOverflow(page);
      const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      if (results.violations.length) {
        throw new Error(results.violations.map((v) => `${v.id}: ${v.help}`).join("\n"));
      }
      if (errors.length) throw new Error(errors.join("\n"));
      await context.close();
    },
  );

  await check("home: the banding wheel spins when dragged", async () => {
    const { context, page } = await openPage(browser, {
      width: 1280,
      theme: "light",
      reducedMotion: "no-preference",
      initScript: CLS_SCRIPT,
    });
    await page.goto(`${BASE_URL}/`, { waitUntil: "load" });
    await expect(stage(page)).toHaveAttribute("data-viewer", "ready", {
      timeout: 20_000,
    });
    await page.waitForTimeout(300);
    const before = await canvasShot(page);
    const box = await page.locator("[data-viewer] canvas").boundingBox();
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.6);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.6, {
      steps: 8,
    });
    await page.mouse.up();
    await page.waitForTimeout(400);
    if (before.equals(await canvasShot(page))) throw new Error("The wheel did not turn");
    metrics.clsHomeDesktop3d = await page.evaluate(() => window.__cls);
    if (metrics.clsHomeDesktop3d > 0) throw new Error(`CLS ${metrics.clsHomeDesktop3d}`);
    await context.close();
  });

  await check(
    "leaving the page disposes the viewer (Activity keeps it mounted)",
    async () => {
      const { context, page } = await openPage(browser, {
        width: 1280,
        theme: "light",
        reducedMotion: "no-preference",
      });
      await page.goto(`${BASE_URL}/shop/carafe-1-litre`, { waitUntil: "load" });
      await expect(stage(page)).toHaveAttribute("data-viewer", "ready", {
        timeout: 20_000,
      });
      await page
        .getByRole("navigation", { name: "Breadcrumb" })
        .getByRole("link", { name: "All stoneware" })
        .click();
      await page.waitForURL(/\/shop$/);
      await expect(page.locator("canvas")).toHaveCount(0);
      await page.goBack();
      await expect(stage(page)).toHaveAttribute("data-viewer", "ready", {
        timeout: 20_000,
      });
      await expect(page.locator("canvas")).toHaveCount(1);
      await context.close();
    },
  );

  await check("phone: no 3D download until 'Rotate in 3D' is tapped", async () => {
    const { context, page, errors } = await openPage(browser, {
      width: 390,
      theme: "light",
      reducedMotion: "no-preference",
      hasTouch: true,
      isMobile: true,
      initScript: CLS_SCRIPT,
    });
    await page.goto(`${BASE_URL}/shop/teapot-700`, { waitUntil: "load" });
    await expect(stage(page)).toHaveAttribute("data-gate", "tap");
    await page.waitForTimeout(2500);
    if (await threeLoaded(page)) throw new Error("three.js loaded before the tap");
    metrics.clsProductPhone = await page.evaluate(() => window.__cls);
    if (metrics.clsProductPhone > 0) throw new Error(`CLS ${metrics.clsProductPhone}`);
    await page.getByRole("button", { name: "Rotate in 3D" }).tap();
    await expect(stage(page)).toHaveAttribute("data-viewer", "ready", {
      timeout: 20_000,
    });
    await expect(page.getByRole("button", { name: "Rotate in 3D" })).toHaveCount(0);
    await noHorizontalOverflow(page);
    if (errors.length) throw new Error(errors.join("\n"));
    await context.close();
  });

  const offCases = [
    ["reduced motion", { reducedMotion: "reduce" }, "/shop/carafe-1-litre"],
    [
      "Save-Data",
      {
        initScript: () =>
          Object.defineProperty(navigator, "connection", { value: { saveData: true } }),
      },
      "/shop/carafe-1-litre",
    ],
    [
      "no WebGL",
      {
        initScript: () => {
          const original = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
            return String(type).startsWith("webgl")
              ? null
              : original.call(this, type, ...rest);
          };
        },
      },
      "/",
    ],
    ["?3d=0", {}, "/shop/carafe-1-litre?3d=0"],
  ];
  for (const [name, options, path] of offCases) {
    await check(`${name}: photo only, no button, three.js never loads`, async () => {
      const { context, page, errors } = await openPage(browser, {
        width: 1280,
        theme: "light",
        reducedMotion: "no-preference",
        ...options,
      });
      await page.goto(BASE_URL + path, { waitUntil: "load" });
      await expect(stage(page)).toHaveAttribute("data-gate", "off");
      await page.waitForTimeout(2500);
      await expect(page.locator("[data-viewer] canvas")).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Rotate in 3D" })).toHaveCount(0);
      if (await threeLoaded(page)) throw new Error("three.js loaded");
      if (errors.length) throw new Error(errors.join("\n"));
      await context.close();
    });
  }

  await check("turning reduced motion on mid-visit tears 3D down", async () => {
    const { context, page } = await openPage(browser, {
      width: 1280,
      theme: "light",
      reducedMotion: "no-preference",
    });
    await page.goto(`${BASE_URL}/shop/carafe-1-litre`, { waitUntil: "load" });
    await expect(stage(page)).toHaveAttribute("data-viewer", "ready", {
      timeout: 20_000,
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(stage(page)).toHaveAttribute("data-gate", "off");
    await expect(page.locator("canvas")).toHaveCount(0);
    await context.close();
  });

  for (const width of [320, 375]) {
    await check(`home at ${width}px: CLS 0 with the tap gate`, async () => {
      const { context, page } = await openPage(browser, {
        width,
        theme: "dark",
        reducedMotion: "no-preference",
        hasTouch: true,
        isMobile: true,
        initScript: CLS_SCRIPT,
      });
      await page.goto(BASE_URL, { waitUntil: "load" });
      await page.waitForTimeout(1500);
      const cls = await page.evaluate(() => window.__cls);
      metrics[`clsHome${width}`] = cls;
      if (cls > 0) throw new Error(`CLS ${cls}`);
      await noHorizontalOverflow(page);
      await context.close();
    });
  }
}

const browser = await launch();
try {
  await threeDimensional(browser);
  await functionalFlows(browser);
  await auditMatrix(browser);
} finally {
  await browser.close();
}

console.log("\nMetrics:", JSON.stringify(metrics));
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length > 0) process.exit(1);
