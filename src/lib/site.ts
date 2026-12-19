export const siteConfig = {
  name: "Kestrel & Co.",
  shortName: "Kestrel",
  description:
    "Kestrel & Co. is a fictional stoneware studio: a portfolio demo of a full-stack Next.js shop with interactive 3D pieces and Paystack test-mode checkout in Nigerian naira.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  portfolioUrl: process.env.NEXT_PUBLIC_PORTFOLIO_URL || "https://example.com",
  author: "Emmanuel Kelvin",
  supportEmail: "hello@example.com",
  disclaimer: "Demo store. No real orders. Paystack test mode.",
};

export const mainNav = [
  { href: "/shop", label: "Shop all" },
  { href: "/shop?category=cups", label: "Cups" },
  { href: "/shop?category=bowls", label: "Bowls & plates" },
  { href: "/shop?category=pouring", label: "Pouring" },
  { href: "/shop?category=vases", label: "Vases & jars" },
] as const;
