import { Router, type IRouter } from "express";
import { eq, and, sql, ilike, or, asc, desc } from "drizzle-orm";
import { db, agentsTable, trendPointsTable } from "@workspace/db";
import {
  ListAgentsQueryParams,
  ListAgentsResponse,
  GetAgentParams,
  GetAgentResponse,
  GetAgentTrendsParams,
  GetAgentTrendsResponse,
} from "@workspace/api-zod";
import { toAgentDetail, toAgentSummary } from "../lib/agentTransform";

const router: IRouter = Router();

const sortColumnMap = {
  trendScore: agentsTable.trendScore,
  githubStars: agentsTable.githubStars,
  weeklyGrowthPct: agentsTable.weeklyGrowthPct,
  communityScore: agentsTable.communityScore,
  searchPopularity: agentsTable.searchPopularity,
} as const;

async function getRankMap() {
  const allAgents = await db
    .select({ slug: agentsTable.slug, trendScore: agentsTable.trendScore })
    .from(agentsTable)
    .orderBy(desc(agentsTable.trendScore));
  return new Map(allAgents.map((a, idx) => [a.slug, idx + 1]));
}

router.get("/agents", async (req, res): Promise<void> => {
  const params = ListAgentsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { sortBy, category, trendStatus, q, limit, offset } = params.data;

  const conditions = [];
  if (category) conditions.push(eq(agentsTable.categorySlug, category));
  if (trendStatus) conditions.push(eq(agentsTable.trendStatus, trendStatus));
  if (q) {
    conditions.push(
      or(ilike(agentsTable.name, `%${q}%`), ilike(agentsTable.description, `%${q}%`)),
    );
  }

  const sortColumn = sortColumnMap[sortBy ?? "trendScore"];

  const rows = await db
    .select()
    .from(agentsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(sortColumn))
    .limit(limit ?? 100)
    .offset(offset ?? 0);

  const rankMap = await getRankMap();

  res.json(
    ListAgentsResponse.parse(rows.map((row) => toAgentSummary(row, rankMap.get(row.slug) ?? 0))),
  );
});

router.get("/agents/:slug", async (req, res): Promise<void> => {
  const params = GetAgentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [agent] = await db.select().from(agentsTable).where(eq(agentsTable.slug, params.data.slug));
  if (!agent) {
    res.status(404).json({ error: "Agent not found" });
    return;
  }

  const rankMap = await getRankMap();
  res.json(GetAgentResponse.parse(toAgentDetail(agent, rankMap.get(agent.slug) ?? 0)));
});

const rangeDays: Record<string, number | null> = {
  "7d": 7,
  "30d": 30,
  "90d": 90,
  "1y": 365,
  all: null,
};

router.get("/agents/:slug/trends/:range", async (req, res): Promise<void> => {
  const params = GetAgentTrendsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { slug, range } = params.data;

  const [agent] = await db.select({ slug: agentsTable.slug }).from(agentsTable).where(eq(agentsTable.slug, slug));
  if (!agent) {
    res.status(404).json({ error: "Agent not found" });
    return;
  }

  const days = rangeDays[range];
  const rows = await db
    .select({
      date: trendPointsTable.date,
      popularity: trendPointsTable.popularity,
      githubStars: trendPointsTable.githubStars,
      communityScore: trendPointsTable.communityScore,
      searchInterest: trendPointsTable.searchInterest,
    })
    .from(trendPointsTable)
    .where(
      days
        ? and(
            eq(trendPointsTable.agentSlug, slug),
            sql`${trendPointsTable.date}::date >= (now() - (${sql.raw(`interval '${days} days'`)}))::date`,
          )
        : eq(trendPointsTable.agentSlug, slug),
    )
    .orderBy(asc(trendPointsTable.date));

  res.json(GetAgentTrendsResponse.parse(rows));
});

export default router;
