import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, Paintbrush, Printer, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useStoredList } from "@/hooks/use-stored-list";
import { fileNameFor, printImage } from "@/lib/colouring/files";
import { STORAGE_KEYS, type Artwork } from "@/lib/colouring/storage";

export const Route = createFileRoute("/artwork")({
  head: () => ({
    meta: [
      { title: "My Artwork — Creative Colouring Book" },
      { name: "description", content: "Your gallery of finished colouring pages, saved on this device." },
      { property: "og:title", content: "My Artwork — Creative Colouring Book" },
      { property: "og:description", content: "Your gallery of finished colouring pages, saved on this device." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ArtworkPage,
});

function ArtworkPage() {
  const artworks = useStoredList<Artwork>(STORAGE_KEYS.artworks);

  const remove = (art: Artwork) => {
    const before = artworks.items;
    artworks.save(before.filter((a) => a.id !== art.id));
    toast("Artwork deleted", {
      action: {
        label: "Undo",
        onClick: () => {
          if (!artworks.save(before)) toast.error("The artwork could not be brought back.");
        },
      },
    });
  };

  const print = (art: Artwork) => {
    printImage(art.image, art.title).catch(() => toast.error("The picture could not be printed."));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold sm:text-4xl">My Artwork</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Every picture you save appears here. They are kept on this device only.
        </p>
      </header>

      {artworks.loaded && artworks.items.length === 0 ? (
        <div className="mx-auto max-w-lg space-y-4 rounded-3xl border-2 border-dashed border-primary/40 bg-card/70 p-10 text-center">
          <h2 className="text-2xl font-semibold">Your gallery is waiting</h2>
          <p className="text-muted-foreground">
            Colour a page and press “Save artwork” to hang your first picture here.
          </p>
          <Button asChild size="lg">
            <Link to="/drawings">
              <Paintbrush /> Pick a page
            </Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {artworks.items.map((art) => (
            <li
              key={art.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-pop"
            >
              <div className="aspect-square bg-paper p-3">
                <img src={art.image} alt={`My artwork: ${art.title}`} loading="lazy" className="h-full w-full object-contain" />
              </div>
              <div className="space-y-3 border-t border-border p-4">
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-semibold">{art.title}</h2>
                  <p className="text-sm text-muted-foreground">
                    Saved {new Date(art.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="secondary">
                    <a href={art.image} download={fileNameFor(art.title)}>
                      <Download /> Download
                    </a>
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => print(art)}>
                    <Printer /> Print
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="ml-auto h-9 w-9"
                    onClick={() => remove(art)}
                    aria-label={`Delete ${art.title}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
