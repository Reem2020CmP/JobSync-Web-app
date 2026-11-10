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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Market data and all matching/recommendation logic live in `src/lib/talent-data.ts` as pure functions; UI components only render their output, so a live data source can replace the sample arrays without touching components.
- Strategy indicators and live-data parsing live in `src/lib/policy-indicators.ts` (pure); external public APIs are fetched only in `src/lib/*.functions.ts` server functions with a per-indicator saved-snapshot fallback, so the page never breaks when an API is down.
- Live UAE job listings come from Bayt.com search pages read as markdown through the Firecrawl gateway (`src/lib/live-jobs.functions.ts`) and parsed by pure helpers in `talent-data.ts` (markdown, not Firecrawl JSON extraction: ~1s vs 30s+). Results are cached 30 min per worker; the UI falls back to sample roles on any failure.
