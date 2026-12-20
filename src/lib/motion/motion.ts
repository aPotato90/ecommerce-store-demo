/** True when the visitor asked the system for less motion (or we can't tell, on the server). */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const EASE_OUT_QUINT = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Gives the visible cart count a small bump. Skipped under reduced motion. */
export function bumpCartCount() {
  if (prefersReducedMotion()) return;
  const target = document.querySelector<HTMLElement>("[data-cart-target]:not([hidden])");
  target?.animate(
    [{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }],
    { duration: 360, easing: EASE_OUT_QUINT },
  );
}

/**
 * Sends a small copy of the product photo from `origin` to the header cart button, then
 * bumps the count. Uses a fixed-position clone and the Web Animations API (transform and
 * opacity only, so it stays on the compositor). Does nothing under reduced motion.
 */
export function flyToBag(origin: Element | null | undefined) {
  if (!origin || prefersReducedMotion()) return;
  const target = Array.from(
    document.querySelectorAll<HTMLElement>("[data-cart-target]"),
  ).find((el) => el.offsetParent !== null);
  if (!target) return;

  const from = origin.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (from.width === 0 || to.width === 0) return;

  const size = Math.min(from.width, from.height, 96);
  const ghost = document.createElement("div");
  ghost.setAttribute("aria-hidden", "true");
  const source = origin.querySelector("img");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${from.left + from.width / 2 - size / 2}px`,
    top: `${from.top + from.height / 2 - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "9999px",
    overflow: "hidden",
    zIndex: "60",
    pointerEvents: "none",
    background: "var(--brand)",
    willChange: "transform, opacity",
  } satisfies Partial<CSSStyleDeclaration>);
  if (source?.currentSrc) {
    const img = document.createElement("img");
    img.src = source.currentSrc;
    img.alt = "";
    Object.assign(img.style, { width: "100%", height: "100%", objectFit: "cover" });
    ghost.append(img);
  }
  document.body.append(ghost);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const end = 20 / size;
  const animation = ghost.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1 },
      {
        transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 60}px) scale(${(1 + end) / 2})`,
        opacity: 1,
        offset: 0.55,
      },
      { transform: `translate(${dx}px, ${dy}px) scale(${end})`, opacity: 0.6 },
    ],
    { duration: 620, easing: EASE_OUT_QUINT },
  );
  const finish = () => {
    ghost.remove();
    bumpCartCount();
  };
  animation.addEventListener("finish", finish, { once: true });
  animation.addEventListener("cancel", () => ghost.remove(), { once: true });
}
