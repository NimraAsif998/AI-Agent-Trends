import { Router, type IRouter } from "express";
import { sql } from "drizzle-orm";
import { db, agentsTable } from "@workspace/db";
import { GetStatsOverviewResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats/overview", async (_req, res): Promise<void> => {
  const [row] = await db
    .select({
      totalAgents: sql<number>`count(*)::int`,
      trendingToday: sql<number>`count(*) filter (where ${agentsTable.trendScore} >= 80)::int`,
      risingThisWeek: sql<number>`count(*) filter (where ${agentsTable.trendStatus} = 'rising')::int`,
      totalGithubStars: sql<number>`coalesce(sum(${agentsTable.githubStars}), 0)::int`,
      activeDevelopers: sql<number>`coalesce(sum(${agentsTable.contributors}), 0)::int`,
    })
    .from(agentsTable);

  res.json(GetStatsOverviewResponse.parse(row));
});

export default router;
