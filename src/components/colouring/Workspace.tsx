import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Download, Printer, RotateCcw, Save } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useColouringCanvas, type Tool } from "@/hooks/use-colouring-canvas";
import { useStoredList } from "@/hooks/use-stored-list";
import { downloadBlob, fileNameFor, printImage } from "@/lib/colouring/files";
import { BUILT_IN_PAGES } from "@/lib/colouring/pages";
import { newId, STORAGE_KEYS, type Artwork, type CustomPage } from "@/lib/colouring/storage";

import { CanvasStage } from "./CanvasStage";
import { ToolPanel } from "./ToolPanel";

const MAX_CUSTOM_COLOURS = 10;

export function Workspace({ pageId }: { pageId: string }) {
  const customPages = useStoredList<CustomPage>(STORAGE_KEYS.pages);
  const artworks = useStoredList<Artwork>(STORAGE_KEYS.artworks);
  const colours = useStoredList<string>(STORAGE_KEYS.colours);
  const navigate = useNavigate();

  const page =
    BUILT_IN_PAGES.find((p) => p.id === pageId) ?? customPages.items.find((p) => p.id === pageId);

  const [tool, setTool] = useState<Tool>("fill");
  const [color, setColor] = useState("#ef4444");
  const [size, setSize] = useState(18);

  const canvas = useColouringCanvas(page?.src ?? null, { tool, color, size });
  const { undo, redo } = canvas;
  const ready = canvas.status === "ready";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const target = e.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (key === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (key === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const saveCustomColour = useCallback(
    (hex: string) => {
      const next = [hex, ...colours.items.filter((c) => c !== hex)].slice(0, MAX_CUSTOM_COLOURS);
      colours.save(next);
    },
    [colours],
  );

  if (!page) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        {customPages.loaded ? (
          <div className="space-y-4 rounded-3xl border border-border bg-card p-8 shadow-soft">
            <h1 className="text-2xl font-semibold">We couldn't find that drawing</h1>
            <p className="text-muted-foreground">
              It may have been removed from this device. Pick another page to colour.
            </p>
            <Button asChild>
              <Link to="/drawings">See all drawing pages</Link>
            </Button>
          </div>
        ) : (
          <p role="status" className="font-bold text-muted-foreground">
            Getting your page ready…
          </p>
        )}
      </div>
    );
  }

  const handleSave = () => {
    try {
      const artwork: Artwork = {
        id: newId("art"),
        pageId: page.id,
        title: page.title,
        image: canvas.exportDataUrl(),
        createdAt: Date.now(),
      };
      if (!artworks.save([artwork, ...artworks.items])) {
        toast.error("There is no room left on this device. Delete an older artwork in My Artwork, or download this one instead.");
        return;
      }
      toast.success("Saved to My Artwork!", {
        action: { label: "View", onClick: () => void navigate({ to: "/artwork" }) },
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Your artwork could not be saved.");
    }
  };

  const handleDownload = async () => {
    try {
      downloadBlob(await canvas.exportBlob(), fileNameFor(page.title));
      toast.success("Your picture is downloading.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The picture could not be downloaded.");
    }
  };

  const handlePrint = async () => {
    try {
      await printImage(canvas.exportDataUrl(), page.title);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The picture could not be printed.");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link to="/drawings">
            <ArrowLeft /> All pages
          </Link>
        </Button>
        <h1 className="min-w-0 flex-1 truncate text-2xl font-semibold sm:text-3xl">{page.title}</h1>
      </div>

      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
        <div className="order-2 lg:order-1 lg:sticky lg:top-24">
          <ToolPanel
            tool={tool}
            onToolChange={setTool}
            color={color}
            onColorChange={setColor}
            size={size}
            onSizeChange={setSize}
            customColours={colours.items}
            onSaveCustomColour={saveCustomColour}
            canUndo={canvas.canUndo}
            canRedo={canvas.canRedo}
            onUndo={canvas.undo}
            onRedo={canvas.redo}
            onClear={canvas.clear}
          />
        </div>

        <div className="order-1 space-y-4 lg:order-2">
          <CanvasStage
            paintRef={canvas.paintRef}
            outlineRef={canvas.outlineRef}
            size={canvas.size}
            status={canvas.status}
            handlers={canvas.handlers}
            title={page.title}
          />
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <Button type="button" onClick={handleSave} disabled={!ready}>
              <Save /> Save artwork
            </Button>
            <Button type="button" variant="secondary" onClick={() => void handleDownload()} disabled={!ready}>
              <Download /> Download PNG
            </Button>
            <Button type="button" variant="outline" onClick={() => void handlePrint()} disabled={!ready}>
              <Printer /> Print drawing
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="outline" disabled={!ready} className="sm:ml-auto">
                  <RotateCcw /> Reset page
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Start this page again?</AlertDialogTitle>
                  <AlertDialogDescription>
                    All the colours on this page will be removed and can't be brought back with Undo.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep colouring</AlertDialogCancel>
                  <AlertDialogAction onClick={canvas.reset}>Yes, reset</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </div>
  );
}
