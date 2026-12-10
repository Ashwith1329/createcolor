import { useNavigate } from "@tanstack/react-router";
import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { fileToPageImage } from "@/lib/colouring/files";
import { newId, type CustomPage } from "@/lib/colouring/storage";

export function UploadDrawing({
  pages,
  onSave,
}: {
  pages: CustomPage[];
  onSave: (next: CustomPage[]) => boolean;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const src = await fileToPageImage(file);
      const title = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() || "My drawing";
      const page: CustomPage = { id: newId("my"), title, src, createdAt: Date.now() };
      if (!onSave([page, ...pages])) {
        toast.error("There is no room left on this device. Remove an uploaded drawing or a saved artwork and try again.");
        return;
      }
      toast.success("Your drawing is ready to colour!");
      await navigate({ to: "/colour/$pageId", params: { pageId: page.id } });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "That picture could not be added.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-primary/40 bg-card/70 p-6 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-secondary text-secondary-foreground">
        <Upload className="size-6" />
      </span>
      <h3 className="text-lg font-semibold">Add your own drawing</h3>
      <p className="text-sm text-muted-foreground">
        Upload a black-and-white picture and it will be fitted onto a page for you.
      </p>
      <input
        ref={inputRef}
        id="upload-drawing"
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label="Upload a drawing"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
      <Button type="button" variant="secondary" disabled={busy} onClick={() => inputRef.current?.click()}>
        <Upload /> {busy ? "Adding…" : "Upload drawing"}
      </Button>
    </div>
  );
}
