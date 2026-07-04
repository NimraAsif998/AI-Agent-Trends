import { Router, type IRouter } from "express";
import { desc } from "drizzle-orm";
import { db, agentsTable } from "@workspace/db";
import { GetWeeklyRankingsResponse } from "@workspace/api-zod";
import { toAgentSummary } from "../lib/agentTransform";

const router: IRouter = Router();

router.get("/rankings/weekly", async (_req, res): Promise<void> => {
  const allAgents = await db
    .select()
    .from(agentsTable)
    .orderBy(desc(agentsTable.trendScore));
  const rankMap = new Map(allAgents.map((a, idx) => [a.slug, idx + 1]));
  const withRank = (rows: typeof allAgents) =>
    rows.map((row) => toAgentSummary(row, rankMap.get(row.slug) ?? 0));

  const fastestGrowing = [...allAgents].sort((a, b) => b.weeklyGrowthPct - a.weeklyGrowthPct).slice(0, 10);
  const mostPopular = [...allAgents].sort((a, b) => b.trendScore - a.trendScore).slice(0, 10);
  const mostStarred = [...allAgents].sort((a, b) => b.githubStars - a.githubStars).slice(0, 10);
  const mostDiscussed = [...allAgents]
    .sort((a, b) => b.redditMentions + b.hackerNewsMentions - (a.redditMentions + a.hackerNewsMentions))
    .slice(0, 10);
  const biggestWeeklyGain = [...allAgents]
    .filter((a) => a.weeklyGrowthPct > 0)
    .sort((a, b) => b.weeklyGrowthPct - a.weeklyGrowthPct)
    .slice(0, 10);
  const biggestWeeklyDrop = [...allAgents]
    .filter((a) => a.weeklyGrowthPct < 0)
    .sort((a, b) => a.weeklyGrowthPct - b.weeklyGrowthPct)
    .slice(0, 10);

  res.json(
    GetWeeklyRankingsResponse.parse({
      fastestGrowing: withRank(fastestGrowing),
      mostPopular: withRank(mostPopular),
      mostStarred: withRank(mostStarred),
      mostDiscussed: withRank(mostDiscussed),
      biggestWeeklyGain: withRank(biggestWeeklyGain),
      biggestWeeklyDrop: withRank(biggestWeeklyDrop),
    }),
  );
});

export default router;
