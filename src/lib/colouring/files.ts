import { CANVAS_LONG_SIDE, fitSize } from "./engine";

const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("This picture could not be opened."));
    img.src = src;
  });
}

/** Reads an uploaded picture and returns it fitted on white paper as a data URL. */
export async function fileToPageImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose a picture file (PNG, JPG, SVG or WebP).");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("That picture is too big. Please choose one under 12 MB.");
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const naturalW = img.naturalWidth || CANVAS_LONG_SIDE;
    const naturalH = img.naturalHeight || CANVAS_LONG_SIDE;
    const longSide = file.type === "image/svg+xml" ? CANVAS_LONG_SIDE : Math.min(CANVAS_LONG_SIDE, Math.max(naturalW, naturalH));
    const { width, height } = fitSize(naturalW, naturalH, longSide);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your browser could not prepare this picture.");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, width, height);
    const png = canvas.toDataURL("image/png");
    return png.length > 900_000 ? canvas.toDataURL("image/jpeg", 0.9) : png;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export function fileNameFor(title: string) {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "my-artwork"}.png`;
}

/** Prints one picture on its own page; everything else is hidden by the print styles. */
export function printImage(src: string, title: string): Promise<void> {
  return new Promise((resolve, reject) => {
    document.getElementById("print-root")?.remove();
    const root = document.createElement("div");
    root.id = "print-root";
    const img = new Image();
    img.alt = title;
    const cleanup = () => {
      root.remove();
      window.removeEventListener("afterprint", cleanup);
    };
    img.onload = () => {
      window.addEventListener("afterprint", cleanup);
      window.print();
      resolve();
    };
    img.onerror = () => {
      root.remove();
      reject(new Error("The picture could not be prepared for printing."));
    };
    root.appendChild(img);
    document.body.appendChild(root);
    img.src = src;
  });
}
