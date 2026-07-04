---
name: Orval manual infinite scroll
description: How infinite-scroll/pagination is implemented when Orval hooks are generated in plain useQuery mode (not useInfiniteQuery)
---

Orval's default codegen mode here produces plain React Query `useQuery` hooks (e.g. `useListAgents`, `useListNews`), not `useInfiniteQuery`. There is no `getNextPageParam`/`fetchNextPage` available out of the box.

**Why:** switching Orval's output mode to infinite-query would require reworking every generated list hook and touching the shared codegen config, which is riskier than a small amount of page-level state.

**How to apply:** for any list page that needs infinite scroll:
1. Add `offset` (and keep `limit`) as query params on both the OpenAPI operation and the Drizzle query (`.limit().offset()`).
2. In the page component, keep local state: `offset`, an accumulated `items` array, and `hasMore` (derived from `results.length === pageSize`).
3. Call the generated hook with `{ ...filters, limit, offset }` and pass an explicit `queryKey` via `getXQueryKey(params)` so each offset page is cached separately.
4. On mount and whenever a filter/sort/search value changes, reset `offset` to 0 and clear `items`.
5. On successful fetch, append results to `items` if `offset > 0`, else replace.
6. Use an `IntersectionObserver`-based sentinel `<div>` at the bottom of the list to bump `offset` by `pageSize` when it scrolls into view (guard against firing while already fetching or when `hasMore` is false).

This pattern was used for the leaderboard and news feed pages.
