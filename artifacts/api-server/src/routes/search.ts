import { Router, type IRouter } from "express";
import { desc, ilike, or } from "drizzle-orm";
import { db, agentsTable, categoriesTable } from "@workspace/db";
import { SearchQueryParams, SearchResponse } from "@workspace/api-zod";
import { toAgentSummary } from "../lib/agentTransform";

const router: IRouter = Router();

router.get("/search", async (req, res): Promise<void> => {
  const params = SearchQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { q } = params.data;

  const allAgents = await db
    .select({ slug: agentsTable.slug, trendScore: agentsTable.trendScore })
    .from(agentsTable)
    .orderBy(desc(agentsTable.trendScore));
  const rankMap = new Map(allAgents.map((a, idx) => [a.slug, idx + 1]));

  const agentRows = await db
    .select()
    .from(agentsTable)
    .where(or(ilike(agentsTable.name, `%${q}%`), ilike(agentsTable.description, `%${q}%`)))
    .orderBy(desc(agentsTable.trendScore))
    .limit(10);

  const categoryRows = await db
    .select({
      id: categoriesTable.id,
      slug: categoriesTable.slug,
      name: categoriesTable.name,
      description: categoriesTable.description,
    })
    .from(categoriesTable)
    .where(or(ilike(categoriesTable.name, `%${q}%`), ilike(categoriesTable.description, `%${q}%`)))
    .limit(10);

  res.json(
    SearchResponse.parse({
      agents: agentRows.map((row) => toAgentSummary(row, rankMap.get(row.slug) ?? 0)),
      categories: categoryRows.map((row) => ({ ...row, agentCount: 0 })),
    }),
  );
});

export default router;
