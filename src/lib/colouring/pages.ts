export type ColouringPage = {
  id: string;
  title: string;
  src: string;
};

/**
 * Colouring pages that ship with the app, in display order.
 * The first entry is the featured page on the homepage.
 */
export const BUILT_IN_PAGES: readonly ColouringPage[] = [
  { id: "butterfly", title: "Butterfly Garden", src: "/pages/butterfly.svg" },
  { id: "rocket", title: "Rocket to the Stars", src: "/pages/rocket.svg" },
  { id: "flower", title: "Sunny Flower", src: "/pages/flower.svg" },
  { id: "fish", title: "Happy Fish", src: "/pages/fish.svg" },
];

export const FEATURED_PAGE: ColouringPage = BUILT_IN_PAGES[0] ?? {
  id: "butterfly",
  title: "Butterfly Garden",
  src: "/pages/butterfly.svg",
};

export const PALETTE = [
  { name: "Red", hex: "#ef4444" },
  { name: "Blue", hex: "#3b82f6" },
  { name: "Green", hex: "#22c55e" },
  { name: "Yellow", hex: "#facc15" },
  { name: "Orange", hex: "#f97316" },
  { name: "Pink", hex: "#f472b6" },
  { name: "Purple", hex: "#a855f7" },
  { name: "Brown", hex: "#92400e" },
  { name: "Black", hex: "#000000" },
  { name: "White", hex: "#ffffff" },
] as const;
