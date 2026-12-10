import { createFileRoute, Link } from "@tanstack/react-router";
import { Paintbrush } from "lucide-react";

import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Creative Colouring Book" },
      { name: "description", content: "How the Creative Colouring Book works: fill, draw, erase, save, download and print." },
      { property: "og:title", content: "About — Creative Colouring Book" },
      { property: "og:description", content: "How the Creative Colouring Book works: fill, draw, erase, save, download and print." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const STEPS = [
  { title: "Pick a page", text: "Open any drawing from Drawing Pages, or upload a black-and-white picture of your own." },
  { title: "Choose a colour", text: "Tap a colour in the palette, spin the colour wheel, or type a colour code." },
  { title: "Fill and draw", text: "Use Fill to colour a whole shape, Brush to draw by hand, and Eraser to tidy up. The black lines always stay on top." },
  { title: "Fix mistakes", text: "Undo and Redo step back and forward. Clear canvas wipes the colours, and Reset page starts completely fresh." },
  { title: "Keep it", text: "Save your picture to My Artwork, download it as a PNG image, or print it." },
];

function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold sm:text-4xl">About Creative Colouring Book</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        A friendly online colouring book for children and students. No sign-up, nothing to install —
        just pick a page and start colouring.
      </p>

      <ol className="mt-8 space-y-4">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-4 rounded-3xl border border-border bg-card p-5 shadow-soft">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary font-display text-lg font-bold text-primary-foreground">
              {i + 1}
            </span>
            <div className="min-w-0">
              <h2 className="text-xl font-semibold">{step.title}</h2>
              <p className="mt-1 text-muted-foreground">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="mt-8 rounded-3xl bg-secondary p-6 text-secondary-foreground">
        <h2 className="text-xl font-semibold">Where are my pictures kept?</h2>
        <p className="mt-1">
          Saved artworks and uploaded drawings stay in this browser on this device. They are not sent
          anywhere, and they will not appear on another phone or computer.
        </p>
      </section>

      <div className="mt-8 text-center">
        <Button asChild size="lg">
          <Link to="/drawings">
            <Paintbrush /> Start colouring
          </Link>
        </Button>
      </div>
    </div>
  );
}
