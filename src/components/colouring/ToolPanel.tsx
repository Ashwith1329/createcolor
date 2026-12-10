import { Brush, Check, Eraser, PaintBucket, Plus, Redo2, Trash2, Undo2 } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import type { Tool } from "@/hooks/use-colouring-canvas";
import { hexToRgba, normalizeHex } from "@/lib/colouring/engine";
import { PALETTE } from "@/lib/colouring/pages";
import { cn } from "@/lib/utils";

const TOOLS: { id: Tool; label: string; icon: ReactNode }[] = [
  { id: "fill", label: "Fill", icon: <PaintBucket /> },
  { id: "brush", label: "Brush", icon: <Brush /> },
  { id: "eraser", label: "Eraser", icon: <Eraser /> },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2.5">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

function Swatch({
  hex,
  name,
  selected,
  onSelect,
}: {
  hex: string;
  name: string;
  selected: boolean;
  onSelect: () => void;
}) {
  const [r, g, b] = hexToRgba(hex);
  const light = 0.299 * r + 0.587 * g + 0.114 * b > 150;
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={name}
      aria-pressed={selected}
      title={name}
      style={{ backgroundColor: hex }}
      className={cn(
        "grid aspect-square w-full place-items-center rounded-full border border-foreground/20 transition-transform duration-150 hover:scale-110 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring",
        selected && "scale-110 ring-3 ring-primary ring-offset-2 ring-offset-card",
      )}
    >
      {selected ? (
        <Check className="size-4" style={{ color: light ? "#000000" : "#ffffff" }} aria-hidden="true" />
      ) : null}
    </button>
  );
}

export function ToolPanel({
  tool,
  onToolChange,
  color,
  onColorChange,
  size,
  onSizeChange,
  customColours,
  onSaveCustomColour,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onClear,
}: {
  tool: Tool;
  onToolChange: (tool: Tool) => void;
  color: string;
  onColorChange: (hex: string) => void;
  size: number;
  onSizeChange: (size: number) => void;
  customColours: string[];
  onSaveCustomColour: (hex: string) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
}) {
  const [hexDraft, setHexDraft] = useState(color);
  const [hexError, setHexError] = useState(false);

  useEffect(() => {
    setHexDraft(color);
    setHexError(false);
  }, [color]);

  const applyHex = (e: FormEvent) => {
    e.preventDefault();
    const hex = normalizeHex(hexDraft);
    if (!hex) {
      setHexError(true);
      return;
    }
    onColorChange(hex);
    onSaveCustomColour(hex);
  };

  return (
    <aside
      aria-label="Colouring tools"
      className="space-y-5 rounded-3xl border border-border bg-card p-5 shadow-soft"
    >
      <Section title="Tools">
        <div className="grid grid-cols-3 gap-2">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onToolChange(t.id)}
              aria-pressed={tool === t.id}
              className={cn(
                "flex flex-col items-center gap-1 rounded-2xl border border-border px-2 py-3 text-sm font-bold transition-all duration-150 hover:-translate-y-0.5 hover:bg-muted focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring [&_svg]:size-5",
                tool === t.id && "border-primary bg-primary text-primary-foreground hover:bg-primary",
              )}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Colour palette">
        <div role="group" aria-label="Colour palette" className="grid grid-cols-5 gap-2.5">
          {PALETTE.map((c) => (
            <Swatch
              key={c.hex}
              hex={c.hex}
              name={c.name}
              selected={color === c.hex}
              onSelect={() => onColorChange(c.hex)}
            />
          ))}
        </div>
      </Section>

      <Section title="Custom colours">
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="color"
              value={color}
              onChange={(e) => onColorChange(e.target.value)}
              aria-label="Colour wheel"
              className="size-11 cursor-pointer rounded-xl border border-input bg-card p-1"
            />
            Colour wheel
          </label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="ml-auto"
            onClick={() => onSaveCustomColour(color)}
          >
            <Plus /> Keep colour
          </Button>
        </div>
        <form onSubmit={applyHex} className="flex items-start gap-2" noValidate>
          <div className="min-w-0 flex-1">
            <input
              value={hexDraft}
              onChange={(e) => {
                setHexDraft(e.target.value);
                setHexError(false);
              }}
              aria-label="HEX colour"
              aria-invalid={hexError}
              placeholder="#ff8800"
              maxLength={7}
              spellCheck={false}
              className="h-10 w-full rounded-full border border-input bg-background px-4 font-mono text-sm uppercase focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring aria-invalid:border-destructive"
            />
            {hexError ? (
              <p role="alert" className="mt-1 text-xs font-semibold text-destructive">
                Type a colour code like #ff8800.
              </p>
            ) : null}
          </div>
          <Button type="submit" variant="secondary">
            Apply
          </Button>
        </form>
        {customColours.length > 0 ? (
          <div role="group" aria-label="My colours" className="grid grid-cols-5 gap-2.5 pt-1">
            {customColours.map((hex) => (
              <Swatch
                key={hex}
                hex={hex}
                name={`Custom colour ${hex}`}
                selected={color === hex}
                onSelect={() => onColorChange(hex)}
              />
            ))}
          </div>
        ) : null}
      </Section>

      <Section title="Brush size">
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={2}
            max={80}
            step={1}
            value={size}
            onChange={(e) => onSizeChange(Number(e.target.value))}
            aria-label="Brush size"
            className="h-2 min-w-0 flex-1 cursor-pointer accent-primary"
          />
          <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-border bg-paper">
            <span
              className="rounded-full border border-foreground/20"
              style={{
                width: Math.max(3, size / 2),
                height: Math.max(3, size / 2),
                backgroundColor: tool === "eraser" ? "#ffffff" : color,
              }}
            />
          </span>
          <span className="w-10 shrink-0 text-right text-sm font-bold tabular-nums">{size}px</span>
        </div>
      </Section>

      <Section title="History">
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" onClick={onUndo} disabled={!canUndo}>
            <Undo2 /> Undo
          </Button>
          <Button type="button" variant="outline" onClick={onRedo} disabled={!canRedo}>
            <Redo2 /> Redo
          </Button>
          <Button type="button" variant="outline" onClick={onClear} className="col-span-2">
            <Trash2 /> Clear canvas
          </Button>
        </div>
      </Section>
    </aside>
  );
}
