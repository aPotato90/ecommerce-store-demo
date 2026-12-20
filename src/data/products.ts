import type { Product } from "@/lib/shop/types";

/**
 * The server-side source of truth for the (entirely fictional) Kestrel & Co. catalogue.
 * Prices are integers in kobo (₦1 = 100 kobo), e.g. 1_850_000 = ₦18,500. Product photos
 * live in `src/data/product-photos.ts`.
 */
export const products: Product[] = [
  // --- Home -------------------------------------------------------------------------
  {
    id: "prd_aster_vase",
    slug: "aster-ceramic-vase",
    name: "Aster Ceramic Vase",
    tagline: "A hand-thrown bud vase with a soft matte glaze.",
    description:
      "The Aster vase is wheel-thrown in small batches and finished in a chalky matte glaze that catches low evening light. Its narrow neck holds a single stem upright, and the weighted base keeps it steady on a windowsill or a crowded shelf.",
    details: [
      "Glazed stoneware, watertight interior",
      "24 cm tall, 11 cm at the widest point",
      "Each piece varies slightly in tone",
    ],
    price: 1_850_000,
    category: "home",
    tags: ["ceramic", "decor", "handmade"],
    stock: 18,
    featured: true,
    variants: {
      kind: "colour",
      options: [
        { id: "sand", label: "Sand", swatch: "#d8c3a5" },
        { id: "sage", label: "Sage", swatch: "#9cae94" },
        { id: "charcoal", label: "Charcoal", swatch: "#4a4a4f" },
      ],
    },
  },
  {
    id: "prd_linen_throw",
    slug: "washed-linen-throw",
    name: "Washed Linen Throw",
    tagline: "Stone-washed linen that gets softer every wash.",
    description:
      "A generous throw woven from heavyweight linen and stone-washed for a lived-in drape from day one. Fringed ends, a relaxed hand and enough size to cover a three-seater or the foot of a queen bed.",
    details: ["100% linen, 380 gsm", "130 × 180 cm", "Machine wash cool, tumble dry low"],
    price: 4_500_000,
    category: "home",
    tags: ["linen", "textiles", "bedroom"],
    stock: 12,
    featured: false,
    variants: {
      kind: "colour",
      options: [
        { id: "oat", label: "Oat", swatch: "#d9cdb8" },
        { id: "clay", label: "Clay", swatch: "#c07a5a" },
        { id: "slate", label: "Slate", swatch: "#5f6b78" },
      ],
    },
  },
  {
    id: "prd_ember_candle",
    slug: "ember-soy-candle",
    name: "Ember Soy Candle",
    tagline: "Cedar, smoked vanilla and a little orange peel.",
    description:
      "Poured into a reusable amber glass tumbler, Ember is a slow-burning soy blend with a cotton wick. The scent opens with bright citrus and settles into warm cedar and vanilla, like the end of a long autumn walk.",
    details: [
      "Soy wax blend, cotton wick",
      "Burn time: 25 / 45 / 70 hours",
      "Trim the wick to 5 mm before each burn",
    ],
    price: 950_000,
    category: "home",
    tags: ["candle", "fragrance", "gift"],
    stock: 40,
    featured: true,
    variants: {
      kind: "size",
      options: [
        { id: "small", label: "Small (180 g)" },
        { id: "medium", label: "Medium (300 g)" },
        { id: "large", label: "Large (480 g)" },
      ],
    },
  },
  {
    id: "prd_halden_lamp",
    slug: "halden-table-lamp",
    name: "Halden Table Lamp",
    tagline: "A dimmable mushroom lamp with a warm, even glow.",
    description:
      "Halden pairs a powder-coated steel base with an opal glass shade that diffuses light without glare. A touch dimmer on the cable lets you go from reading light to candle-low in a single sweep.",
    details: [
      "Steel and opal glass",
      "E14 bulb, 2700 K LED included",
      "38 cm tall, 2 m fabric cable",
    ],
    price: 6_800_000,
    category: "home",
    tags: ["lighting", "lamp", "bedroom"],
    stock: 3,
    featured: true,
    variants: {
      kind: "colour",
      options: [
        { id: "cream", label: "Cream", swatch: "#ece3d0" },
        { id: "terracotta", label: "Terracotta", swatch: "#c1653f" },
        { id: "forest", label: "Forest", swatch: "#3f5b48" },
      ],
    },
  },

  // --- Kitchen ----------------------------------------------------------------------
  {
    id: "prd_pourover_set",
    slug: "slow-morning-pour-over-set",
    name: "Slow Morning Pour-Over Set",
    tagline: "Borosilicate dripper and carafe for two cups.",
    description:
      "Everything you need for a clean, bright cup: a heat-resistant glass dripper, a 600 ml carafe with a gentle pour spout and a pack of unbleached filters. The dripper nests in the carafe for compact storage.",
    details: [
      "Borosilicate glass, walnut collar",
      "Makes 1–4 cups (up to 600 ml)",
      "Includes 40 unbleached paper filters",
    ],
    price: 3_200_000,
    category: "kitchen",
    tags: ["coffee", "glass", "brewing"],
    stock: 25,
    featured: true,
  },
  {
    id: "prd_stoneware_mugs",
    slug: "speckled-stoneware-mug-pair",
    name: "Speckled Stoneware Mug Pair",
    tagline: "Two chunky 350 ml mugs with a speckled glaze.",
    description:
      "A pair of everyday mugs with a thick wall that keeps coffee warm and a wide handle that fits two fingers comfortably. The speckled glaze is reactive, so every mug comes out of the kiln a little different.",
    details: [
      "Set of 2, 350 ml each",
      "Dishwasher and microwave safe",
      "Lead-free glaze",
    ],
    price: 1_650_000,
    category: "kitchen",
    tags: ["ceramic", "coffee", "tea"],
    stock: 30,
    featured: false,
    variants: {
      kind: "colour",
      options: [
        { id: "speckle-white", label: "Speckle White", swatch: "#eee9e0" },
        { id: "ocean", label: "Ocean", swatch: "#4f7a8c" },
        { id: "rust", label: "Rust", swatch: "#a8552f" },
      ],
    },
  },
  {
    id: "prd_oak_board",
    slug: "end-grain-oak-board",
    name: "End-Grain Oak Board",
    tagline: "A knife-friendly board that doubles as a serving platter.",
    description:
      "Built from end-grain oak blocks that let knife edges slip between the fibres instead of cutting across them. Finished with food-safe mineral oil and beeswax, with a juice groove on one side and a flat serving face on the other.",
    details: [
      "Solid European oak, end grain",
      "Juice groove and recessed handles",
      "Hand wash, re-oil monthly",
    ],
    price: 3_850_000,
    category: "kitchen",
    tags: ["wood", "prep", "serving"],
    stock: 14,
    featured: true,
    variants: {
      kind: "size",
      options: [
        { id: "s", label: "Small (30 × 20 cm)" },
        { id: "m", label: "Medium (40 × 28 cm)" },
        { id: "l", label: "Large (50 × 35 cm)" },
      ],
    },
  },
  {
    id: "prd_copper_kettle",
    slug: "copper-stovetop-kettle",
    name: "Copper Stovetop Kettle",
    tagline: "A 1.5 litre kettle with a gooseneck spout.",
    description:
      "A brushed copper-finish kettle with a precise gooseneck spout for pour-over and a heat-proof wooden handle. It works on gas, electric and induction hobs and whistles softly when it's ready.",
    details: [
      "Stainless steel core, copper finish",
      "1.5 litre capacity",
      "Induction compatible",
    ],
    price: 4_200_000,
    category: "kitchen",
    tags: ["tea", "coffee", "stovetop"],
    stock: 0,
    featured: false,
  },

  // --- Desk -------------------------------------------------------------------------
  {
    id: "prd_field_notebooks",
    slug: "field-notebook-trio",
    name: "Field Notebook Trio",
    tagline: "Three pocket notebooks with dot-grid pages.",
    description:
      "Three stitched pocket notebooks with sturdy card covers and 48 pages of smooth, fountain-pen-friendly paper. Dot grid on every page, rounded corners and an elastic-free design that sits flat when open.",
    details: ["Set of 3, A6 (105 × 148 mm)", "48 pages, 100 gsm paper", "5 mm dot grid"],
    price: 500_000,
    category: "desk",
    tags: ["paper", "stationery", "gift"],
    stock: 60,
    featured: false,
    variants: {
      kind: "colour",
      options: [
        { id: "kraft", label: "Kraft", swatch: "#b8946a" },
        { id: "navy", label: "Navy", swatch: "#2f3e5c" },
        { id: "moss", label: "Moss", swatch: "#6a7a4a" },
      ],
    },
  },
  {
    id: "prd_walnut_riser",
    slug: "walnut-monitor-riser",
    name: "Walnut Monitor Riser",
    tagline: "Lifts your screen to eye level and hides the clutter.",
    description:
      "A solid walnut shelf on powder-coated steel legs that lifts your monitor by 10 cm and creates a tidy tuck-away space for a keyboard, notebooks or a laptop underneath.",
    details: ["Solid walnut, steel legs", "60 × 22 × 10 cm", "Holds up to 20 kg"],
    price: 12_000_000,
    category: "desk",
    tags: ["wood", "ergonomics", "organisation"],
    stock: 9,
    featured: true,
  },
  {
    id: "prd_felt_mat",
    slug: "merino-felt-desk-mat",
    name: "Merino Felt Desk Mat",
    tagline: "A quiet, warm surface for keyboard and mouse.",
    description:
      "Pressed from thick merino wool felt with a cork underside that grips the desk. It softens the sound of typing, protects the surface and gives your mouse a smooth, consistent glide.",
    details: ["Merino wool felt, natural cork base", "4 mm thick", "Spot clean only"],
    price: 2_400_000,
    category: "desk",
    tags: ["wool", "organisation", "workspace"],
    stock: 22,
    featured: false,
    variants: {
      kind: "colour",
      options: [
        { id: "heather", label: "Heather Grey", swatch: "#8d8e92" },
        { id: "charcoal", label: "Charcoal", swatch: "#3d3e42" },
        { id: "ochre", label: "Ochre", swatch: "#c79a3a" },
      ],
    },
  },
  {
    id: "prd_meridian_clock",
    slug: "meridian-desk-clock",
    name: "Meridian Desk Clock",
    tagline: "A silent sweep clock with an ash wood frame.",
    description:
      "A compact desk clock with a silent sweep movement, so there is no ticking to break your focus. The ash frame and minimal dial make it easy to read at a glance from across the room.",
    details: [
      "Ash wood frame, glass lens",
      "Silent sweep quartz movement",
      "Runs on 1 × AA battery",
    ],
    price: 1_950_000,
    category: "desk",
    tags: ["clock", "wood", "workspace"],
    stock: 16,
    featured: false,
  },

  // --- Outdoor ----------------------------------------------------------------------
  {
    id: "prd_trail_bottle",
    slug: "trail-insulated-bottle",
    name: "Trail Insulated Bottle",
    tagline: "Keeps drinks cold for 24 hours, hot for 12.",
    description:
      "A double-walled stainless steel bottle with a leak-proof cap and a carry loop that clips onto a pack. The powder-coated finish is grippy when wet and shrugs off scratches from trail and commute alike.",
    details: [
      "750 ml, double-wall vacuum insulated",
      "18/8 stainless steel",
      "BPA-free cap",
    ],
    price: 1_450_000,
    category: "outdoor",
    tags: ["hydration", "travel", "steel"],
    stock: 50,
    featured: true,
    variants: {
      kind: "colour",
      options: [
        { id: "glacier", label: "Glacier", swatch: "#a9c6cf" },
        { id: "summit", label: "Summit Orange", swatch: "#d9682f" },
        { id: "pine", label: "Pine", swatch: "#2f5141" },
      ],
    },
  },
  {
    id: "prd_canvas_daypack",
    slug: "waxed-canvas-daypack",
    name: "Waxed Canvas Daypack",
    tagline: "A 20 litre pack that handles drizzle and daily use.",
    description:
      "Cut from waxed cotton canvas with leather-free webbing straps, this daypack has a padded laptop sleeve, a quick-access front pocket and a roll-top that expands when you need a little more room.",
    details: ["Waxed cotton canvas", "20 litres, fits a 15-inch laptop", "Re-wax yearly"],
    price: 5_600_000,
    category: "outdoor",
    tags: ["bag", "travel", "canvas"],
    stock: 7,
    featured: true,
    variants: {
      kind: "colour",
      options: [
        { id: "olive", label: "Olive", swatch: "#6b6b3e" },
        { id: "tan", label: "Tan", swatch: "#b08a5a" },
        { id: "black", label: "Black", swatch: "#2a2a2c" },
      ],
    },
  },
  {
    id: "prd_harbor_lantern",
    slug: "harbor-rechargeable-lantern",
    name: "Harbor Rechargeable Lantern",
    tagline: "A warm LED lantern for tents, tables and power cuts.",
    description:
      "Harbor gives off a flicker-free warm glow with three brightness levels and up to 40 hours of light on low. It charges over USB-C and the folding handle lets you hang it from a tent loop or a tree branch.",
    details: [
      "Up to 300 lumens, 2700 K",
      "Up to 40 hours on low",
      "USB-C charging, IPX4",
    ],
    price: 2_750_000,
    category: "outdoor",
    tags: ["lighting", "camping", "rechargeable"],
    stock: 19,
    featured: false,
    variants: {
      kind: "colour",
      options: [
        { id: "sand", label: "Sand", swatch: "#cdb994" },
        { id: "slate", label: "Slate", swatch: "#4f5964" },
        { id: "signal", label: "Signal Red", swatch: "#b6402f" },
      ],
    },
  },
  {
    id: "prd_camp_stool",
    slug: "folding-camp-stool",
    name: "Folding Camp Stool",
    tagline: "Ash legs and a canvas seat that fold flat.",
    description:
      "A lightweight tripod stool with oiled ash legs and a heavy cotton canvas seat. It folds down to a slim bundle with an attached carry strap, ready for festivals, fishing trips or extra seating at home.",
    details: [
      "Oiled ash, cotton canvas",
      "Seat height 45 cm",
      "Holds up to 110 kg, weighs 1.2 kg",
    ],
    price: 2_200_000,
    category: "outdoor",
    tags: ["camping", "wood", "seating"],
    stock: 11,
    featured: false,
    variants: {
      kind: "size",
      options: [
        { id: "standard", label: "Standard" },
        { id: "tall", label: "Tall (+8 cm)" },
        { id: "kids", label: "Kids" },
      ],
    },
  },
];
