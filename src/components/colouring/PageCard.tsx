import { Link } from "@tanstack/react-router";
import { Paintbrush, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ColouringPage } from "@/lib/colouring/pages";

export function PageCard({
  page,
  badge,
  onDelete,
  priority = false,
}: {
  page: ColouringPage;
  badge?: string;
  onDelete?: () => void;
  priority?: boolean;
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-pop">
      <Link
        to="/colour/$pageId"
        params={{ pageId: page.id }}
        className="relative block aspect-square bg-paper p-4"
        aria-label={`Colour ${page.title}`}
      >
        <img
          src={page.src}
          alt={`${page.title} colouring page`}
          width={400}
          height={400}
          loading={priority ? "eager" : "lazy"}
          className="h-full w-full object-contain"
        />
        {badge ? (
          <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1 text-xs font-extrabold text-accent-foreground">
            {badge}
          </span>
        ) : null}
      </Link>
      <div className="flex items-center gap-2 border-t border-border p-4">
        <h3 className="min-w-0 flex-1 truncate text-lg font-semibold">{page.title}</h3>
        {onDelete ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onDelete}
            aria-label={`Remove ${page.title}`}
            className="shrink-0"
          >
            <Trash2 />
          </Button>
        ) : null}
        <Button asChild size="sm" className="shrink-0">
          <Link to="/colour/$pageId" params={{ pageId: page.id }}>
            <Paintbrush /> Colour
          </Link>
        </Button>
      </div>
    </article>
  );
}
