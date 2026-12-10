import { Link } from "@tanstack/react-router";
import type { RefObject, PointerEvent as ReactPointerEvent } from "react";

import type { CanvasStatus } from "@/hooks/use-colouring-canvas";

type Handlers = Record<
  "onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerCancel",
  (e: ReactPointerEvent<HTMLCanvasElement>) => void
>;

export function CanvasStage({
  paintRef,
  outlineRef,
  size,
  status,
  handlers,
  title,
}: {
  paintRef: RefObject<HTMLCanvasElement | null>;
  outlineRef: RefObject<HTMLCanvasElement | null>;
  size: { width: number; height: number };
  status: CanvasStatus;
  handlers: Handlers;
  title: string;
}) {
  return (
    <div className="rounded-3xl border border-border bg-card p-3 shadow-soft sm:p-5">
      <div
        className="relative mx-auto overflow-hidden rounded-2xl bg-paper ring-1 ring-border"
        style={{
          aspectRatio: `${size.width} / ${size.height}`,
          width: `min(100%, calc(78vh * ${size.width / size.height}))`,
        }}
      >
        <canvas
          ref={paintRef}
          data-testid="paint-canvas"
          aria-label={`${title} drawing canvas`}
          className="absolute inset-0 h-full w-full cursor-crosshair touch-none select-none"
          {...handlers}
        />
        <canvas
          ref={outlineRef}
          data-testid="outline-canvas"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
        {status === "loading" ? (
          <div className="absolute inset-0 grid place-items-center bg-paper text-sm font-bold text-muted-foreground" role="status">
            Getting your page ready…
          </div>
        ) : null}
        {status === "error" ? (
          <div className="absolute inset-0 grid place-items-center bg-paper p-6 text-center" role="alert">
            <div className="space-y-2">
              <p className="font-display text-lg font-semibold text-card-foreground">This page could not be opened</p>
              <Link to="/drawings" className="font-bold text-primary underline">
                Pick another drawing
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
