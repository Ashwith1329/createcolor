import type { ColouringPage } from "./pages";

export type CustomPage = ColouringPage & { createdAt: number };

export type Artwork = {
  id: string;
  pageId: string;
  title: string;
  /** Finished picture as a PNG data URL. */
  image: string;
  createdAt: number;
};

export const STORAGE_KEYS = {
  pages: "ccb.customPages",
  artworks: "ccb.artworks",
  colours: "ccb.customColours",
  theme: "ccb.theme",
} as const;

export function readList<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

/** Returns false when the browser refuses the write (storage full or blocked). */
export function writeList<T>(key: string, items: T[]): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
