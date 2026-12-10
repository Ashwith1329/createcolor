import { createFileRoute } from "@tanstack/react-router";

import { Workspace } from "@/components/colouring/Workspace";

export const Route = createFileRoute("/colour/$pageId")({
  head: () => ({
    meta: [
      { title: "Colouring workspace — Creative Colouring Book" },
      { name: "description", content: "Fill shapes, draw with the brush, then save, download or print your picture." },
      { property: "og:title", content: "Colouring workspace — Creative Colouring Book" },
      { property: "og:description", content: "Fill shapes, draw with the brush, then save, download or print your picture." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ColourPage,
});

function ColourPage() {
  const { pageId } = Route.useParams();
  return <Workspace key={pageId} pageId={pageId} />;
}
