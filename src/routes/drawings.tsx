import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";

import { PageCard } from "@/components/colouring/PageCard";
import { UploadDrawing } from "@/components/colouring/UploadDrawing";
import { useStoredList } from "@/hooks/use-stored-list";
import { BUILT_IN_PAGES, FEATURED_PAGE } from "@/lib/colouring/pages";
import { STORAGE_KEYS, type CustomPage } from "@/lib/colouring/storage";

export const Route = createFileRoute("/drawings")({
  head: () => ({
    meta: [
      { title: "Drawing Pages — Creative Colouring Book" },
      { name: "description", content: "Choose a colouring page or upload your own black-and-white drawing to colour online." },
      { property: "og:title", content: "Drawing Pages — Creative Colouring Book" },
      { property: "og:description", content: "Choose a colouring page or upload your own black-and-white drawing to colour online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DrawingsPage,
});

function DrawingsPage() {
  const custom = useStoredList<CustomPage>(STORAGE_KEYS.pages);

  const remove = (page: CustomPage) => {
    const before = custom.items;
    custom.save(before.filter((p) => p.id !== page.id));
    toast(`"${page.title}" was removed`, {
      action: { label: "Undo", onClick: () => custom.save(before) },
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold sm:text-4xl">Drawing Pages</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Choose a page to colour, or add a drawing of your own.
        </p>
      </header>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {BUILT_IN_PAGES.map((page, i) => (
          <PageCard
            key={page.id}
            page={page}
            priority={i < 3}
            {...(page.id === FEATURED_PAGE.id ? { badge: "Featured" } : {})}
          />
        ))}
        {custom.items.map((page) => (
          <PageCard key={page.id} page={page} badge="My drawing" onDelete={() => remove(page)} />
        ))}
        <UploadDrawing pages={custom.items} onSave={custom.save} />
      </div>
    </div>
  );
}
