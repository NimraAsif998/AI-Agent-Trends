import { Router, type IRouter } from "express";
import { desc, inArray } from "drizzle-orm";
import { db, agentsTable } from "@workspace/db";
import { CompareAgentsQueryParams, CompareAgentsResponse } from "@workspace/api-zod";
import { toAgentDetail } from "../lib/agentTransform";

const router: IRouter = Router();

router.get("/compare", async (req, res): Promise<void> => {
  const params = CompareAgentsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const slugs = params.data.slugs
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (slugs.length === 0) {
    res.json(CompareAgentsResponse.parse([]));
    return;
  }

  const allAgents = await db
    .select({ slug: agentsTable.slug, trendScore: agentsTable.trendScore })
    .from(agentsTable)
    .orderBy(desc(agentsTable.trendScore));
  const rankMap = new Map(allAgents.map((a, idx) => [a.slug, idx + 1]));

  const rows = await db.select().from(agentsTable).where(inArray(agentsTable.slug, slugs));
  const orderedRows = slugs
    .map((slug) => rows.find((r) => r.slug === slug))
    .filter((r): r is (typeof rows)[number] => Boolean(r));

  res.json(
    CompareAgentsResponse.parse(orderedRows.map((row) => toAgentDetail(row, rankMap.get(row.slug) ?? 0))),
  );
});

export default router;
