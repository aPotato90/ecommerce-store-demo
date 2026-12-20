/**
 * Product photographs. The owner downloads each one by hand from Unsplash or Pexels, checks
 * that its licence allows commercial use, saves it under `public/products/` with the exact
 * file name below and fills in `credit`. Until a slot has a credit, the site shows a clearly
 * labelled placeholder in its place. Never hotlink: every photo is a local file.
 *
 * House style for every photo, so the grid reads as one shop:
 * - main: the product alone on a plain, light, seamless background (white, pale grey or
 *   light stone), soft daylight from one side, whole product in frame, centred, a little
 *   space around it. Shot straight on or slightly from above.
 * - alt: the same kind of product in use or in a room, natural daylight, the product clearly
 *   the subject.
 * - Never: visible brand names, logos or labels, other recognisable products (laptops,
 *   phones, branded keyboards), text overlays, recognisable faces, or "Unsplash+" (paid)
 *   images.
 */

export const PHOTO_SIZES = {
  /** 4:5 portrait, large enough for 2x zoom on the product page. */
  main: { width: 2000, height: 2500 },
  /** 4:5 portrait, same crop as main so the hover swap never shifts the layout. */
  alt: { width: 1600, height: 2000 },
} as const;

export type PhotoRole = keyof typeof PHOTO_SIZES;

export type PhotoCredit = {
  photographer: string;
  source: "Unsplash" | "Pexels";
  /** The photo's own page on Unsplash or Pexels (not the image file). */
  url: string;
};

export type PhotoSlot = {
  /** Path under `public/`, always `/products/<slug>-<role>.jpg`. */
  src: string;
  /** Describes what the photo shows, for screen readers. */
  alt: string;
  /** What to type into Unsplash or Pexels. */
  search: string;
  /** What to look for when choosing between results. */
  brief: string;
  /** Null until the owner has added the file. */
  credit: PhotoCredit | null;
};

export type ProductPhotos = { main: PhotoSlot; alt: PhotoSlot };

type Brief = {
  main: [search: string, brief: string, alt: string];
  alt: [search: string, brief: string, alt: string];
};

const BRIEFS: Record<string, Brief> = {
  "aster-ceramic-vase": {
    main: [
      "matte ceramic bud vase white background",
      "A small round-bellied vase with a narrow neck, sand or beige glaze, one stem in it.",
      "Aster ceramic vase in sand with a single green stem",
    ],
    alt: [
      "ceramic vase single flower windowsill",
      "A bud vase on a windowsill or shelf, soft morning light.",
      "The vase holding one stem on a sunlit windowsill",
    ],
  },
  "washed-linen-throw": {
    main: [
      "folded linen blanket neutral background",
      "A neatly folded oatmeal or natural linen throw, crumpled texture visible.",
      "Washed linen throw in oat, folded",
    ],
    alt: [
      "linen throw blanket on sofa",
      "A linen throw draped over a sofa arm or the foot of a bed.",
      "The linen throw draped over a sofa",
    ],
  },
  "ember-soy-candle": {
    main: [
      "amber glass candle jar white background",
      "A candle in an amber glass tumbler, lit or unlit, no printed label or a blank one.",
      "Ember soy candle in an amber glass tumbler",
    ],
    alt: [
      "candle burning on table cosy evening",
      "The same kind of candle burning on a table in a warm, dim room.",
      "The candle burning on a table in the evening",
    ],
  },
  "halden-table-lamp": {
    main: [
      "mushroom table lamp white background",
      "A dome-shaped mushroom lamp in cream or off-white, switched off or softly lit.",
      "Halden table lamp in cream",
    ],
    alt: [
      "mushroom lamp bedside table",
      "The lamp lit on a bedside table or sideboard in a calm room.",
      "The lamp glowing on a bedside table",
    ],
  },
  "slow-morning-pour-over-set": {
    main: [
      "pour over coffee dripper glass carafe white background",
      "A glass carafe with a pour-over dripper on top, no brand marks.",
      "Pour-over dripper sitting on a glass carafe",
    ],
    alt: [
      "pour over coffee brewing kettle",
      "Hot water being poured into a dripper, kitchen counter, morning light.",
      "Coffee being brewed through the pour-over set",
    ],
  },
  "speckled-stoneware-mug-pair": {
    main: [
      "two speckled ceramic mugs white background",
      "Two matching cream mugs with dark speckles, side by side.",
      "Two speckled stoneware mugs in speckle white",
    ],
    alt: [
      "speckled ceramic mug coffee morning table",
      "One or two speckled mugs in use on a table, coffee or tea in them.",
      "The speckled mugs holding coffee on a breakfast table",
    ],
  },
  "end-grain-oak-board": {
    main: [
      "end grain wooden cutting board",
      "A thick end-grain board with the checkerboard grain visible, light wood.",
      "End-grain oak board seen from above",
    ],
    alt: [
      "wooden cutting board bread kitchen counter",
      "The board in use with bread or vegetables on a kitchen counter.",
      "The board with a loaf of bread on a kitchen counter",
    ],
  },
  "copper-stovetop-kettle": {
    main: [
      "copper kettle white background",
      "A round copper stovetop kettle with a dark handle, no brand stamp.",
      "Copper stovetop kettle",
    ],
    alt: [
      "copper kettle on gas stove",
      "The kettle on a hob, maybe with steam, in a lived-in kitchen.",
      "The copper kettle on a stove",
    ],
  },
  "field-notebook-trio": {
    main: [
      "kraft paper notebooks stack",
      "Three plain pocket notebooks with kraft or coloured covers, no printing.",
      "Three pocket notebooks with kraft covers",
    ],
    alt: [
      "open notebook pen wooden desk",
      "A pocket notebook open on a desk with a pen, dot-grid pages if possible.",
      "An open notebook and pen on a wooden desk",
    ],
  },
  "walnut-monitor-riser": {
    main: [
      "wooden monitor stand desk shelf",
      "A dark walnut desk shelf or monitor stand, ideally empty, plain wall behind.",
      "Walnut monitor riser",
    ],
    alt: [
      "minimal wooden desk setup monitor stand",
      "A tidy desk with a wooden monitor stand in use. Avoid any visible logos on screens or laptops.",
      "The riser lifting a screen on a tidy desk",
    ],
  },
  "merino-felt-desk-mat": {
    main: [
      "grey felt desk mat",
      "A plain grey felt desk pad seen from above, nothing printed on it.",
      "Merino felt desk mat in heather grey",
    ],
    alt: [
      "felt desk pad workspace keyboard notebook",
      "The desk mat in use under a keyboard or notebook. Avoid branded keyboards and laptops.",
      "The felt mat on a desk with a notebook on it",
    ],
  },
  "meridian-desk-clock": {
    main: [
      "wooden desk clock white background",
      "A small analogue clock with a wooden body and a light face, no brand name on the dial.",
      "Meridian desk clock with a wooden case",
    ],
    alt: [
      "analog clock on desk shelf",
      "The clock on a desk or shelf next to books or a plant.",
      "The desk clock on a shelf beside books",
    ],
  },
  "trail-insulated-bottle": {
    main: [
      "insulated steel water bottle white background",
      "A plain insulated bottle in pale blue or a muted colour, no logo.",
      "Trail insulated bottle in glacier blue",
    ],
    alt: [
      "water bottle hiking trail backpack",
      "The bottle outdoors: on a rock, in a backpack pocket or held on a trail. No faces.",
      "The bottle on a rock beside a hiking trail",
    ],
  },
  "waxed-canvas-daypack": {
    main: [
      "olive canvas backpack white background",
      "A plain waxed-canvas rucksack in olive with leather or brass details, no logo patch.",
      "Waxed canvas daypack in olive",
    ],
    alt: [
      "canvas backpack outdoors city",
      "The pack worn or set down outdoors; if a person is in shot, no recognisable face.",
      "The daypack resting on a bench outdoors",
    ],
  },
  "harbor-rechargeable-lantern": {
    main: [
      "camping lantern white background",
      "A compact lantern in sand or neutral colour with a carry handle, no brand marks.",
      "Harbor rechargeable lantern in sand",
    ],
    alt: [
      "lantern camping night tent",
      "The lantern lit at a campsite or on a table at dusk.",
      "The lantern lit at a campsite at dusk",
    ],
  },
  "folding-camp-stool": {
    main: [
      "folding camping stool",
      "A small folding stool with a canvas seat and wooden or dark legs, plain background.",
      "Folding camp stool with a canvas seat",
    ],
    alt: [
      "camp stool campsite outdoors",
      "The stool set up outdoors by a tent, a fire or a lake.",
      "The camp stool set up at a campsite",
    ],
  },
};

/**
 * Credits, keyed by `<slug>-<role>`. Add one entry when you add a file, e.g.
 * "aster-ceramic-vase-main": { photographer: "Jane Doe", source: "Unsplash",
 *   url: "https://unsplash.com/photos/..." },
 * Tests fail if a credited file is missing, or if a file is present without a credit.
 */
export const PHOTO_CREDITS: Record<string, PhotoCredit> = {};

function slot(slug: string, role: PhotoRole, [search, brief, alt]: Brief[PhotoRole]) {
  const key = `${slug}-${role}`;
  return {
    src: `/products/${key}.jpg`,
    alt,
    search,
    brief,
    credit: PHOTO_CREDITS[key] ?? null,
  } satisfies PhotoSlot;
}

export const PRODUCT_PHOTOS: Record<string, ProductPhotos> = Object.fromEntries(
  Object.entries(BRIEFS).map(([slug, brief]) => [
    slug,
    { main: slot(slug, "main", brief.main), alt: slot(slug, "alt", brief.alt) },
  ]),
);

export function photosFor(slug: string): ProductPhotos | undefined {
  return PRODUCT_PHOTOS[slug];
}

/** Every credited photo, for the credits page. */
export function creditedPhotos() {
  return Object.entries(PRODUCT_PHOTOS).flatMap(([slug, photos]) =>
    (["main", "alt"] as const)
      .filter((role) => photos[role].credit)
      .map((role) => ({ slug, role, ...photos[role] })),
  );
}
