---
name: Orval path param + $ref query param collision
description: Why an OpenAPI operation with a path param and a $ref-typed query param on the same route fails Orval codegen with TS2308, and the workaround.
---

When an OpenAPI operation has a required path param (e.g. `slug`) AND a query param that references a shared component schema via `$ref` (e.g. `range: $ref: '#/components/schemas/TrendRange'`), Orval generates a `GetXParams` type in both the path-params file and the combined `api.ts` params object, causing a duplicate-export collision (TS2308) after codegen.

**Why:** Orval's naming convention for path-param types and combined-params zod objects collide when a `$ref` query param is present alongside a path param on the same operation — this is a codegen quirk, not a spec error.

**How to apply:** If you hit `TS2308` duplicate export errors after Orval codegen involving a `*Params` type, check for this pattern first. Move the `$ref`-typed param into the URL path instead of query (e.g. `/agents/{slug}/trends/{range}` instead of `/agents/{slug}/trends?range=...`). Re-run codegen and the collision resolves.
