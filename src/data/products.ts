import type { GlazeId, Product, ProductVariants } from "@/lib/shop/types";

// Type-only imports: scripts/render-stills.mjs loads this file directly with Node's type
// stripping, so it must not import runtime values through the "@/" alias.

const LABELS: Record<GlazeId, string> = {
  ash: "Ash",
  lagoon: "Lagoon",
  iron: "Iron",
  laterite: "Laterite",
};

/** Three of the four glazes; the first is the piece's default (and its main still). */
function glazes(...ids: [GlazeId, GlazeId, GlazeId]): ProductVariants {
  return { kind: "glaze", options: ids.map((id) => ({ id, label: LABELS[id] })) };
}

const DISHWASHER = "Dishwasher and microwave safe. Not for the hob or under the grill.";

/**
 * The server-side source of truth for the (entirely fictional) Kestrel & Co. catalogue: stoneware
 * from "firing 7" of an invented studio in Yaba, Lagos. Prices are integers in kobo
 * (₦1 = 100 kobo). `model` holds the lathe profiles (cm) the 3D viewer and the still renders
 * are built from.
 */
export const products: Product[] = [
  // --- Cups -------------------------------------------------------------------------------
  {
    id: "prd_tumbler",
    slug: "tumbler-240",
    name: "Tumbler, 240 ml",
    tagline: "A straight-sided cup for water, juice or a short coffee.",
    description:
      "A tumbler with a slightly flared wall that sits well in the hand and stacks two high. The rim is rounded over so it is comfortable to drink from, and the base is wide enough not to tip on a crowded table.",
    making:
      "Thrown in sets of twelve and trimmed so each one weighs within ten grams of the next. The foot is left as bare, sanded clay.",
    spec: { height: 85, diameter: 76, capacity: 240, weight: 260 },
    care: DISHWASHER,
    price: 1_850_000,
    category: "cups",
    tags: ["water", "juice", "coffee", "cup", "everyday"],
    stock: 24,
    featured: true,
    variants: glazes("ash", "lagoon", "iron"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [2.8, 0],
            [3.2, 1],
            [3.55, 5],
            [3.8, 8.5],
          ],
        },
      ],
    },
  },
  {
    id: "prd_mug",
    slug: "mug-350",
    name: "Mug, 350 ml",
    tagline: "A heavy-walled mug with a handle that fits three fingers.",
    description:
      "A mug for tea or a long coffee, with a thick wall that keeps the drink hot and the outside cool enough to hold. The handle is pulled by hand and leaves room for three fingers.",
    making:
      "The handle is pulled from a separate lump of clay and joined while both pieces are leather-hard, then smoothed so the join disappears under the glaze.",
    spec: { height: 95, diameter: 83, capacity: 350, weight: 390 },
    care: DISHWASHER,
    price: 2_450_000,
    category: "cups",
    tags: ["tea", "coffee", "mug", "cup", "handle"],
    stock: 30,
    featured: true,
    variants: glazes("iron", "ash", "lagoon"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [3.4, 0],
            [3.9, 1.2],
            [4.15, 5],
            [4.05, 9.5],
          ],
        },
        { type: "handle", x: 3.9, y0: 2.2, y1: 7.8, reach: 2.6 },
      ],
    },
  },
  {
    id: "prd_espresso",
    slug: "espresso-cup-and-saucer",
    name: "Espresso cup and saucer",
    tagline: "A 90 ml cup with a small handle and a deep saucer.",
    description:
      "A small, thick cup that holds a double espresso with room for the crema, on a saucer with a well so the cup does not slide.",
    making:
      "Cup and saucer are thrown in pairs from the same batch of clay, so the colour of the bare foot matches.",
    spec: { height: 60, diameter: 120, capacity: 90, weight: 210 },
    care: DISHWASHER,
    price: 2_200_000,
    category: "cups",
    tags: ["coffee", "espresso", "cup", "saucer"],
    stock: 18,
    featured: false,
    variants: glazes("laterite", "ash", "iron"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [3.5, 0],
            [4.6, 0.5],
            [5.6, 1.1],
            [6, 1.6],
          ],
          wall: 0.4,
          floor: 0.5,
          glazeLine: 0.15,
          flat: true,
        },
        {
          type: "vessel",
          outer: [
            [2.1, 0],
            [2.6, 0.8],
            [3, 3.5],
            [3.15, 6],
          ],
          wall: 0.35,
          offset: [0, 0.55, 0],
        },
        {
          type: "handle",
          x: 2.9,
          y0: 1.8,
          y1: 4.8,
          reach: 1.7,
          radius: 0.28,
          offset: [0, 0.55, 0],
        },
      ],
    },
  },
  {
    id: "prd_tea_cup",
    slug: "tea-cup-180",
    name: "Tea cup, 180 ml",
    tagline: "A handleless cup on a tall foot, for tea or palm wine.",
    description:
      "An open cup on a trimmed foot ring, so you can hold it by the foot when the tea is hot. Wide enough to cool a drink quickly.",
    making:
      "The foot is trimmed out of a thick base once the cup has stiffened, which is why no two feet are exactly the same height.",
    spec: { height: 70, diameter: 84, capacity: 180, weight: 190 },
    care: DISHWASHER,
    price: 1_950_000,
    category: "cups",
    tags: ["tea", "cup", "palm wine"],
    stock: 20,
    featured: false,
    variants: glazes("ash", "lagoon", "laterite"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [2.4, 0],
            [2.4, 0.7],
            [2.9, 1.1],
            [3.9, 3.5],
            [4.2, 7],
          ],
          wall: 0.4,
          floor: 1.2,
          glazeLine: 0.7,
        },
      ],
    },
  },

  // --- Bowls & plates ---------------------------------------------------------------------
  {
    id: "prd_low_bowl",
    slug: "low-bowl-18",
    name: "Low bowl, 18 cm",
    tagline: "A shallow bowl for rice, soup or a salad for one.",
    description:
      "A low, wide bowl with a gently curved wall that makes it easy to scoop the last spoonful. Deep enough for pepper soup, shallow enough for jollof and a side.",
    making:
      "Thrown on a bat and cut off with a twisted wire, which leaves a shell-like mark on the base that the trimming keeps.",
    spec: { height: 65, diameter: 180, capacity: 700, weight: 540 },
    care: DISHWASHER,
    price: 2_900_000,
    category: "bowls",
    tags: ["bowl", "soup", "rice", "salad", "dinner"],
    stock: 16,
    featured: true,
    variants: glazes("lagoon", "ash", "laterite"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [4, 0],
            [5.6, 0.8],
            [7.6, 2.8],
            [8.7, 5],
            [9, 6.5],
          ],
          wall: 0.5,
          floor: 0.75,
        },
      ],
    },
  },
  {
    id: "prd_serving_bowl",
    slug: "serving-bowl-28",
    name: "Serving bowl, 28 cm",
    tagline: "A wide bowl for the middle of the table.",
    description:
      "A large serving bowl for stews, fried plantain or a whole fruit salad. The rim is thick enough to carry it full with two hands.",
    making:
      "Thrown from six kilograms of clay and trimmed back to under two, so it is lighter than it looks.",
    spec: { height: 95, diameter: 280, capacity: 3200, weight: 1600 },
    care: DISHWASHER,
    price: 6_800_000,
    category: "bowls",
    tags: ["bowl", "serving", "dinner", "table"],
    stock: 3,
    featured: false,
    variants: glazes("ash", "iron", "lagoon"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [6, 0],
            [8.5, 1.2],
            [11.8, 4],
            [13.6, 7.5],
            [14, 9.5],
          ],
          wall: 0.6,
          floor: 0.9,
        },
      ],
    },
  },
  {
    id: "prd_dinner_plate",
    slug: "dinner-plate-27",
    name: "Dinner plate, 27 cm",
    tagline: "A wide plate with a low rim that keeps sauce on it.",
    description:
      "A dinner plate with a flat centre and a low, rolled rim. Large enough for a full plate of rice and stew without crowding.",
    making:
      "Plates warp if they dry unevenly, so these dry upside down on plaster for three days before trimming.",
    spec: { height: 26, diameter: 270, weight: 720 },
    care: DISHWASHER,
    price: 3_200_000,
    category: "bowls",
    tags: ["plate", "dinner", "table"],
    stock: 22,
    featured: false,
    variants: glazes("ash", "iron", "lagoon"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [8.5, 0],
            [10, 0.8],
            [12.2, 1.4],
            [13.3, 2.3],
            [13.5, 2.6],
          ],
          wall: 0.45,
          floor: 0.6,
          glazeLine: 0.2,
          flat: true,
        },
      ],
    },
  },
  {
    id: "prd_side_plate",
    slug: "side-plate-20",
    name: "Side plate, 20 cm",
    tagline: "A small plate for bread, fruit or puff-puff.",
    description:
      "A side plate with the same rim as the dinner plate, for bread, fruit or a few puff-puff.",
    making:
      "Thrown alongside the dinner plates and fired on the same shelves, so the glazes match across a set.",
    spec: { height: 22, diameter: 200, weight: 430 },
    care: DISHWASHER,
    price: 2_100_000,
    category: "bowls",
    tags: ["plate", "side", "bread", "table"],
    stock: 0,
    featured: false,
    variants: glazes("ash", "lagoon", "laterite"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [6.2, 0],
            [7.4, 0.7],
            [9.1, 1.2],
            [9.9, 1.9],
            [10, 2.2],
          ],
          wall: 0.42,
          floor: 0.55,
          glazeLine: 0.2,
          flat: true,
        },
      ],
    },
  },

  // --- Pouring ----------------------------------------------------------------------------
  {
    id: "prd_carafe",
    slug: "carafe-1-litre",
    name: "Carafe, 1 litre",
    tagline: "A water carafe that pours without dripping.",
    description:
      "A water carafe with a narrow neck that pours without dripping and a belly wide enough for a cut lemon. It holds a full litre to the shoulder.",
    making:
      "Thrown in one piece and pulled up into the neck while the clay is still soft, so the inside is as smooth as the outside. The lip is turned out a few millimetres to cut the drip.",
    spec: { height: 240, diameter: 118, capacity: 1000, weight: 820 },
    care: DISHWASHER,
    price: 5_400_000,
    category: "pouring",
    tags: ["water", "carafe", "table", "pouring"],
    stock: 11,
    featured: true,
    variants: glazes("lagoon", "ash", "iron"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [4.2, 0],
            [5.4, 2],
            [5.9, 7],
            [5.2, 13],
            [3.2, 17.5],
            [2.1, 19.5],
            [2.2, 22.5],
            [2.7, 24],
          ],
          wall: 0.4,
          floor: 0.8,
        },
      ],
    },
  },
  {
    id: "prd_dripper",
    slug: "pour-over-dripper",
    name: "Pour-over dripper",
    tagline: "A cone dripper for one or two cups of filter coffee.",
    description:
      "A cone dripper that takes a standard size 2 paper filter and sits on a mug or the carafe. The flange is wide enough to rest steady on most cups.",
    making:
      "Thrown as a cone with a thick base, then the outlet is cut and smoothed by hand before the bisque firing.",
    spec: { height: 95, diameter: 124, weight: 340 },
    care: DISHWASHER,
    price: 2_750_000,
    category: "pouring",
    tags: ["coffee", "filter", "pour-over", "brewing"],
    stock: 14,
    featured: false,
    variants: glazes("ash", "iron", "laterite"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [3.6, 0],
            [5.8, 0.25],
            [6.2, 0.6],
            [3.4, 1.2],
            [3.9, 3],
            [6, 9.5],
          ],
          wall: 0.35,
          floor: 1.4,
          glazeLine: 0.3,
        },
      ],
    },
  },
  {
    id: "prd_teapot",
    slug: "teapot-700",
    name: "Teapot, 700 ml",
    tagline: "A round teapot for three or four cups.",
    description:
      "A round-bellied teapot that holds enough for three or four cups. The lid has a deep flange so it stays put when you pour the last cup.",
    making:
      "Body, lid, spout and handle are thrown and pulled separately and joined the same day. It is the slowest piece in the studio: about ninety minutes of work before it is fired.",
    spec: { height: 140, diameter: 150, capacity: 700, weight: 980 },
    care: "Hand washing is kinder to the spout. Dishwasher safe.",
    price: 9_600_000,
    category: "pouring",
    tags: ["tea", "teapot", "pouring"],
    stock: 6,
    featured: false,
    variants: glazes("iron", "ash", "lagoon"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [4.6, 0],
            [6.3, 1.5],
            [7.5, 5],
            [7.2, 8.5],
            [5, 11],
            [4.6, 11.6],
          ],
          wall: 0.5,
          floor: 0.8,
        },
        {
          type: "vessel",
          outer: [
            [4.9, 0],
            [4.9, 0.4],
            [4.2, 1.2],
            [1.4, 1.8],
            [0.9, 2.6],
            [1.3, 3.1],
            [0.8, 3.3],
          ],
          wall: 0.35,
          floor: 0.2,
          glazeLine: 0.1,
          offset: [0, 11.4, 0],
        },
        { type: "handle", x: 7, y0: 3, y1: 9.6, reach: 3.4, radius: 0.45 },
        { type: "spout", from: [-6.6, 3.8], to: [-10.6, 9.6], radius: [1.1, 0.5] },
      ],
    },
  },
  {
    id: "prd_milk_jug",
    slug: "milk-jug-250",
    name: "Milk jug, 250 ml",
    tagline: "A small jug for milk, cream or a sauce.",
    description:
      "A small jug with a pulled lip for milk, evaporated milk or pepper sauce. The handle sits low so it balances when full.",
    making:
      "The lip is pulled with a wet finger straight after throwing, then the handle is added.",
    spec: { height: 100, diameter: 72, capacity: 250, weight: 320 },
    care: DISHWASHER,
    price: 2_600_000,
    category: "pouring",
    tags: ["milk", "jug", "tea", "coffee", "pouring"],
    stock: 12,
    featured: false,
    variants: glazes("ash", "lagoon", "laterite"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [3.1, 0],
            [3.5, 1],
            [3.6, 5],
            [3.2, 8],
            [3.5, 10],
          ],
          wall: 0.4,
        },
        { type: "handle", x: 3.4, y0: 2.4, y1: 8.6, reach: 2.2, radius: 0.34 },
        { type: "spout", from: [-3.2, 8.4], to: [-4.4, 10.2], radius: [0.9, 0.55] },
      ],
    },
  },

  // --- Vases & jars -----------------------------------------------------------------------
  {
    id: "prd_bud_vase",
    slug: "bud-vase-14",
    name: "Bud vase, 14 cm",
    tagline: "A narrow-necked vase for one or two stems.",
    description:
      "A small vase with a neck that holds a single stem upright: a hibiscus, a sprig of bougainvillea or a few blades of grass.",
    making:
      "Thrown closed and opened at the top with a needle tool, then collared in to the neck.",
    spec: { height: 140, diameter: 80, capacity: 220, weight: 380 },
    care: "Wash by hand. Watertight.",
    price: 2_400_000,
    category: "vases",
    tags: ["vase", "flowers", "decor"],
    stock: 9,
    featured: true,
    variants: glazes("ash", "iron", "laterite"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [2.6, 0],
            [3.7, 2],
            [4, 4.5],
            [3.2, 8],
            [1.3, 11],
            [1.15, 12.8],
            [1.45, 14],
          ],
          wall: 0.35,
        },
      ],
    },
  },
  {
    id: "prd_bottle_vase",
    slug: "bottle-vase-32",
    name: "Bottle vase, 32 cm",
    tagline: "A tall bottle form for branches and dried stems.",
    description:
      "A tall bottle vase heavy enough to hold a branch of flame tree or a bundle of dried grasses without tipping.",
    making:
      "Thrown in two sections and joined at the shoulder, then the neck is thrown on top. Only a handful survive each firing without cracking.",
    spec: { height: 320, diameter: 170, capacity: 3000, weight: 2400 },
    care: "Wash by hand. Watertight.",
    price: 11_800_000,
    category: "vases",
    tags: ["vase", "branches", "decor", "large"],
    stock: 2,
    featured: true,
    variants: glazes("iron", "ash", "lagoon"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [5.5, 0],
            [7.6, 3],
            [8.5, 9],
            [7.8, 17],
            [4.6, 23],
            [2.3, 26.5],
            [2.2, 30.5],
            [2.6, 32],
          ],
          wall: 0.5,
          floor: 0.9,
        },
      ],
    },
  },
  {
    id: "prd_lidded_jar",
    slug: "lidded-jar-1-2-litres",
    name: "Lidded jar, 1.2 litres",
    tagline: "A storage jar for rice, garri or coffee beans.",
    description:
      "A round storage jar with a lid that sits inside the rim, for rice, garri, sugar or coffee beans. The knob is big enough to lift with a wet hand.",
    making:
      "The lid is thrown upside down and measured against the jar with callipers so each lid fits its own jar.",
    spec: { height: 175, diameter: 132, capacity: 1200, weight: 1100 },
    care: DISHWASHER,
    price: 7_200_000,
    category: "vases",
    tags: ["jar", "storage", "kitchen", "lid"],
    stock: 7,
    featured: false,
    variants: glazes("lagoon", "ash", "laterite"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [4.4, 0],
            [6, 2],
            [6.6, 7],
            [6, 11.5],
            [4.6, 13.4],
            [4.5, 14],
          ],
          wall: 0.5,
          floor: 0.8,
        },
        {
          type: "vessel",
          outer: [
            [4.9, 0],
            [4.9, 0.4],
            [4.2, 1.2],
            [1.4, 1.8],
            [0.9, 2.8],
            [1.4, 3.4],
            [0.9, 3.6],
          ],
          wall: 0.35,
          floor: 0.2,
          glazeLine: 0.1,
          offset: [0, 13.9, 0],
        },
      ],
    },
  },
  {
    id: "prd_salt_cellar",
    slug: "salt-cellar",
    name: "Salt cellar with lid",
    tagline: "A small lidded pot for salt or ground pepper.",
    description:
      "A small pot with a loose lid for salt, ground pepper or suya spice, sized to sit by the stove.",
    making:
      "Thrown off the hump: a dozen at a time from one large lump of clay on the wheel.",
    spec: { height: 75, diameter: 80, capacity: 120, weight: 230 },
    care: DISHWASHER,
    price: 1_250_000,
    category: "vases",
    tags: ["salt", "pepper", "spice", "kitchen", "lid"],
    stock: 26,
    featured: false,
    variants: glazes("ash", "lagoon", "iron"),
    model: {
      parts: [
        {
          type: "vessel",
          outer: [
            [2.6, 0],
            [3.5, 1],
            [3.9, 3],
            [3.6, 4.8],
            [3.5, 5.2],
          ],
          wall: 0.38,
          floor: 0.6,
        },
        {
          type: "vessel",
          outer: [
            [3.75, 0],
            [3.75, 0.3],
            [3.2, 0.9],
            [1, 1.4],
            [0.7, 2],
            [1, 2.3],
            [0.6, 2.45],
          ],
          wall: 0.3,
          floor: 0.15,
          glazeLine: 0.1,
          offset: [0, 5.1, 0],
        },
      ],
    },
  },
];
