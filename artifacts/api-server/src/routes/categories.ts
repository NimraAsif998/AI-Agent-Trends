import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, categoriesTable, agentsTable } from "@workspace/db";
import {
  ListCategoriesResponse,
  GetCategoryParams,
  GetCategoryResponse,
} from "@workspace/api-zod";
import { toAgentSummary } from "../lib/agentTransform";

const router: IRouter = Router();

router.get("/categories", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      id: categoriesTable.id,
      slug: categoriesTable.slug,
      name: categoriesTable.name,
      description: categoriesTable.description,
      agentCount: sql<number>`count(${agentsTable.id})::int`,
    })
    .from(categoriesTable)
    .leftJoin(agentsTable, eq(agentsTable.categorySlug, categoriesTable.slug))
    .groupBy(categoriesTable.id)
    .orderBy(categoriesTable.name);

  res.json(ListCategoriesResponse.parse(rows));
});

router.get("/categories/:slug", async (req, res): Promise<void> => {
  const params = GetCategoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [category] = await db
    .select()
    .from(categoriesTable)
    .where(eq(categoriesTable.slug, params.data.slug));

  if (!category) {
    res.status(404).json({ error: "Category not found" });
    return;
  }

  const agentRows = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.categorySlug, category.slug))
    .orderBy(sql`${agentsTable.trendScore} desc`);

  const allAgents = await db
    .select({ slug: agentsTable.slug, trendScore: agentsTable.trendScore })
    .from(agentsTable)
    .orderBy(sql`${agentsTable.trendScore} desc`);
  const rankMap = new Map(allAgents.map((a, idx) => [a.slug, idx + 1]));

  res.json(
    GetCategoryResponse.parse({
      id: category.id,
      slug: category.slug,
      name: category.name,
      description: category.description,
      agentCount: agentRows.length,
      agents: agentRows.map((row) => toAgentSummary(row, rankMap.get(row.slug) ?? 0)),
    }),
  );
});

export default router;
