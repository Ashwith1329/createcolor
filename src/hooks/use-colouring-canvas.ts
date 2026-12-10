import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

import { buildLineAlpha, fitSize, floodFill, hexToRgba } from "@/lib/colouring/engine";

export type Tool = "brush" | "fill" | "eraser";
export type CanvasStatus = "loading" | "ready" | "error";
export type CanvasSettings = { tool: Tool; color: string; size: number };

const HISTORY_LIMIT = 20;

type Point = { x: number; y: number };

/**
 * Drives the two stacked canvases of a colouring page: the paint layer the user
 * colours on, and the outline layer that always stays on top of it.
 */
export function useColouringCanvas(src: string | null, settings: CanvasSettings) {
  const paintRef = useRef<HTMLCanvasElement | null>(null);
  const outlineRef = useRef<HTMLCanvasElement | null>(null);
  const lineAlphaRef = useRef<Uint8Array | null>(null);
  const undoRef = useRef<ImageData[]>([]);
  const redoRef = useRef<ImageData[]>([]);
  const strokeRef = useRef<{ pointerId: number; last: Point; mid: Point } | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const [status, setStatus] = useState<CanvasStatus>("loading");
  const [size, setSize] = useState({ width: 1000, height: 1000 });
  const [history, setHistory] = useState({ undo: 0, redo: 0 });

  const syncHistory = useCallback(() => {
    setHistory({ undo: undoRef.current.length, redo: redoRef.current.length });
  }, []);

  const paintCtx = useCallback(() => {
    return paintRef.current?.getContext("2d", { willReadFrequently: true }) ?? null;
  }, []);

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    setStatus("loading");
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      try {
        const paint = paintRef.current;
        const outline = outlineRef.current;
        const ctx = paintCtx();
        const outlineCtx = outline?.getContext("2d");
        if (!paint || !outline || !ctx || !outlineCtx) throw new Error("canvas unavailable");
        const { width, height } = fitSize(img.naturalWidth, img.naturalHeight);

        // Read the picture on white paper to find where its lines are.
        const scratch = document.createElement("canvas");
        scratch.width = width;
        scratch.height = height;
        const scratchCtx = scratch.getContext("2d", { willReadFrequently: true });
        if (!scratchCtx) throw new Error("canvas unavailable");
        scratchCtx.fillStyle = "#ffffff";
        scratchCtx.fillRect(0, 0, width, height);
        scratchCtx.imageSmoothingQuality = "high";
        scratchCtx.drawImage(img, 0, 0, width, height);
        const source = scratchCtx.getImageData(0, 0, width, height);
        const lineAlpha = buildLineAlpha(source.data, width * height);

        // Outline layer: black ink whose opacity is the line darkness, clear elsewhere.
        const ink = outlineCtx.createImageData(width, height);
        for (let i = 0; i < lineAlpha.length; i++) ink.data[i * 4 + 3] = lineAlpha[i] as number;
        outline.width = width;
        outline.height = height;
        outlineCtx.putImageData(ink, 0, 0);

        paint.width = width;
        paint.height = height;
        ctx.clearRect(0, 0, width, height);

        lineAlphaRef.current = lineAlpha;
        undoRef.current = [];
        redoRef.current = [];
        strokeRef.current = null;
        syncHistory();
        setSize({ width, height });
        setStatus("ready");
      } catch {
        setStatus("error");
      }
    };
    img.onerror = () => {
      if (!cancelled) setStatus("error");
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src, paintCtx, syncHistory]);

  const remember = useCallback(
    (snapshot: ImageData) => {
      undoRef.current.push(snapshot);
      if (undoRef.current.length > HISTORY_LIMIT) undoRef.current.shift();
      redoRef.current = [];
      syncHistory();
    },
    [syncHistory],
  );

  const snapshot = useCallback(() => {
    const canvas = paintRef.current;
    const ctx = paintCtx();
    if (!canvas || !ctx) return null;
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  }, [paintCtx]);

  const toCanvasPoint = (e: { clientX: number; clientY: number }): Point | null => {
    const canvas = paintRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (status !== "ready" || (e.pointerType === "mouse" && e.button !== 0)) return;
    const canvas = paintRef.current;
    const ctx = paintCtx();
    const point = toCanvasPoint(e);
    if (!canvas || !ctx || !point) return;
    e.preventDefault();
    const { tool, color, size: brush } = settingsRef.current;

    if (tool === "fill") {
      const lineAlpha = lineAlphaRef.current;
      if (!lineAlpha) return;
      const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const before = new ImageData(new Uint8ClampedArray(image.data), image.width, image.height);
      const changed = floodFill(image.data, lineAlpha, canvas.width, canvas.height, point.x, point.y, hexToRgba(color));
      if (changed > 0) {
        remember(before);
        ctx.putImageData(image, 0, 0);
      }
      return;
    }

    const before = snapshot();
    if (before) remember(before);
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Some browsers refuse capture for synthetic pointers; drawing still works.
    }
    ctx.globalCompositeOperation = tool === "eraser" ? "destination-out" : "source-over";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = brush;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(point.x, point.y, brush / 2, 0, Math.PI * 2);
    ctx.fill();
    strokeRef.current = { pointerId: e.pointerId, last: point, mid: point };
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const stroke = strokeRef.current;
    const ctx = paintCtx();
    if (!stroke || !ctx || stroke.pointerId !== e.pointerId) return;
    const native = e.nativeEvent;
    const events = typeof native.getCoalescedEvents === "function" ? native.getCoalescedEvents() : [];
    for (const ev of events.length > 0 ? events : [native]) {
      const point = toCanvasPoint(ev);
      if (!point) continue;
      // Curve through the midpoints so fast strokes stay smooth.
      const mid = { x: (stroke.last.x + point.x) / 2, y: (stroke.last.y + point.y) / 2 };
      ctx.beginPath();
      ctx.moveTo(stroke.mid.x, stroke.mid.y);
      ctx.quadraticCurveTo(stroke.last.x, stroke.last.y, mid.x, mid.y);
      ctx.stroke();
      stroke.last = point;
      stroke.mid = mid;
    }
  };

  const endStroke = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const stroke = strokeRef.current;
    const ctx = paintCtx();
    if (!stroke || stroke.pointerId !== e.pointerId) return;
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(stroke.mid.x, stroke.mid.y);
      ctx.lineTo(stroke.last.x, stroke.last.y);
      ctx.stroke();
      ctx.globalCompositeOperation = "source-over";
    }
    strokeRef.current = null;
  };

  const undo = useCallback(() => {
    const ctx = paintCtx();
    const previous = undoRef.current.pop();
    if (!ctx || !previous) return;
    const current = snapshot();
    if (current) redoRef.current.push(current);
    ctx.putImageData(previous, 0, 0);
    syncHistory();
  }, [paintCtx, snapshot, syncHistory]);

  const redo = useCallback(() => {
    const ctx = paintCtx();
    const next = redoRef.current.pop();
    if (!ctx || !next) return;
    const current = snapshot();
    if (current) undoRef.current.push(current);
    ctx.putImageData(next, 0, 0);
    syncHistory();
  }, [paintCtx, snapshot, syncHistory]);

  /** Wipes the colours but keeps the step in history, so it can be undone. */
  const clear = useCallback(() => {
    const canvas = paintRef.current;
    const ctx = paintCtx();
    const before = snapshot();
    if (!canvas || !ctx || !before) return;
    remember(before);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, [paintCtx, snapshot, remember]);

  /** Back to the untouched page: colours and history both gone. */
  const reset = useCallback(() => {
    const canvas = paintRef.current;
    const ctx = paintCtx();
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    undoRef.current = [];
    redoRef.current = [];
    syncHistory();
  }, [paintCtx, syncHistory]);

  /** White paper, then the colours, then the outlines on top. */
  const compose = useCallback(() => {
    const paint = paintRef.current;
    const outline = outlineRef.current;
    if (!paint || !outline) throw new Error("The drawing is not ready yet.");
    const out = document.createElement("canvas");
    out.width = paint.width;
    out.height = paint.height;
    const ctx = out.getContext("2d");
    if (!ctx) throw new Error("Your browser could not prepare the picture.");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(paint, 0, 0);
    ctx.drawImage(outline, 0, 0);
    return out;
  }, []);

  const exportDataUrl = useCallback(() => compose().toDataURL("image/png"), [compose]);

  const exportBlob = useCallback(
    () =>
      new Promise<Blob>((resolve, reject) => {
        compose().toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Your browser could not create the picture."));
        }, "image/png");
      }),
    [compose],
  );

  return {
    paintRef,
    outlineRef,
    status,
    size,
    canUndo: history.undo > 0,
    canRedo: history.redo > 0,
    undo,
    redo,
    clear,
    reset,
    exportDataUrl,
    exportBlob,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endStroke,
      onPointerCancel: endStroke,
    },
  };
}
