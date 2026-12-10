<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Colouring pixel logic (flood fill, line detection, sizing) lives in `src/lib/colouring/engine.ts` as pure functions with no DOM access. Why: it is the app's core rule and must stay unit-testable (`src/test/flood-fill.test.ts`).
- A colouring page is two stacked canvases: a paint layer and an outline layer drawn above it; exports compose white paper, paint, outline in that order. Why: colours can never cover the outlines.
- Canvas state and pointer handling live in `src/hooks/use-colouring-canvas.ts`; components only render controls. Why: one place owns history and drawing.
- Built-in pages are listed in `src/lib/colouring/pages.ts`; the first entry is the homepage's featured page. Why: adding a page is one line.
- Uploaded pages, saved artworks, custom colours and theme are kept in localStorage under `ccb.*` keys via `src/lib/colouring/storage.ts`, read only in effects. Why: no accounts, and SSR must not touch browser storage.
