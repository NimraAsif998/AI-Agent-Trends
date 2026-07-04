# AI Agent Trends

A dark, glassy, futuristic analytics dashboard tracking the popularity, growth, GitHub activity, and community engagement of AI agents (coding assistants, autonomous agents, multi-agent frameworks) across the ecosystem.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/ai-agent-trends run dev` — run the frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Frontend: React + Vite, wouter routing, Recharts for charts
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source-of-truth API contract (agents, categories, stats, rankings, news, search, trends)
- `lib/db/src/schema/` — Drizzle schema: `categories.ts`, `agents.ts` (agents, trend_points, news_items tables)
- `artifacts/api-server/src/routes/` — one router per resource (health, stats, categories, agents, compare, rankings, news, search)
- `artifacts/api-server/src/seed.ts` — seeds ~27 realistic AI agents across 10 categories, 365 days of trend history, and news items on server startup (idempotent — skips if data exists)
- `artifacts/ai-agent-trends/` — React + Vite frontend (dashboard, leaderboard, agent detail, compare, categories, rankings, news, search)

## Architecture decisions

- No live external API integrations — all data is realistic seeded/mock data generated at server startup, since GitHub/social APIs would require paid connectors.
- Trend history is generated as a smooth interpolation from a synthetic starting value toward each agent's current stat (not a random walk), so charts read naturally instead of flatlining at the 0-100 score cap.
- The `/agents/{slug}/trends/{range}` endpoint puts `range` in the path (not as a query param) to avoid an Orval codegen collision — see `.agents/memory/orval-path-query-collision.md`.

## Product

- **Home** — hero, live overview stats (tracked agents, trending today, total stars, active developers), leaderboard preview.
- **Leaderboard** — full sortable/filterable table of all agents (by trend score, stars, growth, community score, search popularity; filter by status/category).
- **Agent detail** — profile page with GitHub/website/docs links, key metrics, health score, and a historical popularity/stars/community/search trend chart (7d/30d/90d/1y/all).
- **Compare** — pick up to 4 agents and see their stats side by side.
- **Categories** — browse all 10 categories and drill into agents within one.
- **Rankings** — weekly leaderboards: fastest growing, most popular, most starred, most discussed, biggest weekly gain/drop.
- **News feed** — latest releases, funding, features, GitHub releases, and industry news, filterable by type.
- **Global search** — search bar in the nav searches agents and categories.

## User preferences

_None recorded yet._

## Gotchas

- Orval codegen: never combine a path param with a `$ref`-typed query param on the same operation (see `.agents/memory/orval-path-query-collision.md`).
- The `seed()` function is idempotent — it checks if agents already exist and skips. To force a reseed during development, truncate `trend_points`, `news_items`, `agents`, `categories` and restart the API server workflow.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
