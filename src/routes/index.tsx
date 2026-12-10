import { createFileRoute, Link } from "@tanstack/react-router";
import { Brush, PaintBucket, Paintbrush, Save } from "lucide-react";

import { PageCard } from "@/components/colouring/PageCard";
import { Button } from "@/components/ui/button";
import { BUILT_IN_PAGES, FEATURED_PAGE } from "@/lib/colouring/pages";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Creative Colouring Book — colour, draw and save online" },
      {
        name: "description",
        content: "Pick a drawing, choose your favourite colours, and bring your imagination to life.",
      },
      { property: "og:title", content: "Creative Colouring Book" },
      {
        property: "og:description",
        content: "Pick a drawing, choose your favourite colours, and bring your imagination to life.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FEATURES = [
  { icon: PaintBucket, title: "Tap to fill", text: "Pour colour into any shape. It stays neatly inside the lines.", tone: "bg-sun" },
  { icon: Brush, title: "Draw freely", text: "Use the brush for your own details, and the eraser for little slips.", tone: "bg-bubblegum" },
  { icon: Save, title: "Keep your art", text: "Save pictures to your gallery, download them or print them out.", tone: "bg-mint" },
];

function Index() {
  const others = BUILT_IN_PAGES.filter((p) => p.id !== FEATURED_PAGE.id);

  return (
    <div className="mx-auto max-w-6xl px-4">
      <section className="grid items-center gap-10 py-10 md:grid-cols-2 md:py-16">
        <div className="space-y-6 text-center md:text-left">
          <span className="inline-block rounded-full bg-accent px-4 py-1.5 text-sm font-extrabold text-accent-foreground">
            Your online colouring book
          </span>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            Welcome to Your <span className="text-primary">Creative World!</span>
          </h1>
          <p className="mx-auto max-w-md text-lg text-muted-foreground md:mx-0">
            Pick a drawing, choose your favourite colours, and bring your imagination to life.
          </p>
          <div className="flex flex-wrap justify-center gap-3 md:justify-start">
            <Button asChild size="lg" className="shadow-pop hover:-translate-y-0.5">
              <Link to="/colour/$pageId" params={{ pageId: FEATURED_PAGE.id }}>
                <Paintbrush /> Start Colouring
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/drawings">See all pages</Link>
            </Button>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <span className="absolute -left-4 -top-4 size-20 rounded-full bg-sun" aria-hidden="true" />
          <span className="absolute -bottom-5 -right-3 size-24 rounded-full bg-sky" aria-hidden="true" />
          <span className="absolute -right-5 top-10 size-12 rounded-full bg-bubblegum" aria-hidden="true" />
          <Link
            to="/colour/$pageId"
            params={{ pageId: FEATURED_PAGE.id }}
            className="relative block rotate-2 overflow-hidden rounded-[2rem] border border-border bg-card shadow-pop transition-transform duration-300 hover:rotate-0"
          >
            <div className="aspect-square bg-paper p-6">
              <img
                src={FEATURED_PAGE.src}
                alt={`${FEATURED_PAGE.title} colouring page`}
                width={600}
                height={600}
                fetchPriority="high"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4">
              <div className="min-w-0">
                <p className="text-xs font-extrabold uppercase tracking-wide text-primary">Featured page</p>
                <h2 className="truncate text-xl font-semibold">{FEATURED_PAGE.title}</h2>
              </div>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                <Paintbrush className="size-5" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      <section className="grid gap-4 pb-12 sm:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-3xl border border-border bg-card p-6 shadow-soft">
            <span className={`mb-4 grid size-12 place-items-center rounded-2xl ${f.tone}`}>
              <f.icon className="size-6" />
            </span>
            <h2 className="text-xl font-semibold">{f.title}</h2>
            <p className="mt-1 text-muted-foreground">{f.text}</p>
          </div>
        ))}
      </section>

      <section className="pb-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-semibold sm:text-3xl">More pages to colour</h2>
          <Link to="/drawings" className="font-bold text-primary hover:underline">
            View all
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((page) => (
            <PageCard key={page.id} page={page} />
          ))}
        </div>
      </section>
    </div>
  );
}
