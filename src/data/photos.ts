/**
 * Studio photographs. These are real photos that the site owner downloads by hand from
 * Unsplash or Pexels (under their free licences) and saves in `public/photos/`. They are
 * never hotlinked. Until a file is there, `PhotoSlot` shows a labelled placeholder with the
 * exact size and crop it needs.
 *
 * After adding a photo, fill in `credit` so the photographer is named on the page and in
 * the footer.
 */
export type PhotoCredit = {
  photographer: string;
  source: "Unsplash" | "Pexels";
  /** The photo's page on Unsplash or Pexels. */
  url: string;
};

export type StudioPhoto = {
  id: "wheel" | "kiln" | "shelves";
  /** Path under `public/`. */
  src: `/photos/${string}.jpg`;
  width: number;
  height: number;
  ratio: string;
  alt: string;
  /** What to look for, for whoever sources the photo. */
  brief: string;
  credit: PhotoCredit | null;
};

export const STUDIO_PHOTOS: Record<StudioPhoto["id"], StudioPhoto> = {
  wheel: {
    id: "wheel",
    src: "/photos/hands-at-wheel.jpg",
    width: 1600,
    height: 2000,
    ratio: "4:5, portrait",
    alt: "A potter's wet hands centring clay on a spinning wheel.",
    brief:
      "Close crop of two hands throwing on a wheel, no face, no logos. Search “potter hands wheel clay”.",
    credit: null,
  },
  kiln: {
    id: "kiln",
    src: "/photos/kiln.jpg",
    width: 2400,
    height: 1600,
    ratio: "3:2, landscape",
    alt: "An open kiln stacked with glazed pots on shelves.",
    brief:
      "Inside or the open door of a kiln with pots on shelves, no brand plates in view. Search “ceramic kiln pottery”.",
    credit: null,
  },
  shelves: {
    id: "shelves",
    src: "/photos/drying-shelves.jpg",
    width: 2520,
    height: 1080,
    ratio: "21:9, wide banner",
    alt: "Rows of unfired pots drying on wooden studio shelves.",
    brief:
      "Wide shot of unglazed pots drying on wooden boards or shelves; keep the subject in the middle band. Search “pottery studio shelves drying”.",
    credit: null,
  },
};

export const STUDIO_PHOTO_LIST = Object.values(STUDIO_PHOTOS);
