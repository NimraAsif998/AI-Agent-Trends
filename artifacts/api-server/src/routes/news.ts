import { Router, type IRouter } from "express";
import { and, eq, desc } from "drizzle-orm";
import { db, newsItemsTable, agentsTable } from "@workspace/db";
import { ListNewsQueryParams, ListNewsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/news", async (req, res): Promise<void> => {
  const params = ListNewsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const { type, limit, offset } = params.data;

  const rows = await db
    .select({
      id: newsItemsTable.id,
      type: newsItemsTable.type,
      title: newsItemsTable.title,
      summary: newsItemsTable.summary,
      agentSlug: newsItemsTable.agentSlug,
      publishedAt: newsItemsTable.publishedAt,
      url: newsItemsTable.url,
      agentName: agentsTable.name,
    })
    .from(newsItemsTable)
    .leftJoin(agentsTable, eq(agentsTable.slug, newsItemsTable.agentSlug))
    .where(type ? and(eq(newsItemsTable.type, type)) : undefined)
    .orderBy(desc(newsItemsTable.publishedAt))
    .limit(limit ?? 50)
    .offset(offset ?? 0);

  res.json(
    ListNewsResponse.parse(
      rows.map((row) => ({
        ...row,
        agentSlug: row.agentSlug ?? null,
        agentName: row.agentName ?? null,
        publishedAt: row.publishedAt.toISOString(),
      })),
    ),
  );
});

export default router;
