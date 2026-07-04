import { pgTable, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const agentsTable = pgTable("agents", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  logoUrl: text("logo_url").notNull(),
  categorySlug: text("category_slug").notNull(),
  description: text("description").notNull(),
  trendStatus: text("trend_status").notNull(),
  trendScore: real("trend_score").notNull(),
  weeklyGrowthPct: real("weekly_growth_pct").notNull(),
  githubStars: integer("github_stars").notNull(),
  communityScore: real("community_score").notNull(),
  searchPopularity: real("search_popularity").notNull(),
  website: text("website").notNull(),
  githubUrl: text("github_url").notNull(),
  docsUrl: text("docs_url").notNull(),
  creator: text("creator").notNull(),
  license: text("license").notNull(),
  language: text("language").notNull(),
  releaseDate: text("release_date").notNull(),
  forks: integer("forks").notNull(),
  contributors: integer("contributors").notNull(),
  releases: integer("releases").notNull(),
  openIssues: integer("open_issues").notNull(),
  monthlyDownloads: integer("monthly_downloads").notNull(),
  redditMentions: integer("reddit_mentions").notNull(),
  hackerNewsMentions: integer("hacker_news_mentions").notNull(),
  productHuntVotes: integer("product_hunt_votes").notNull(),
  healthScore: real("health_score").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAgentSchema = createInsertSchema(agentsTable).omit({ createdAt: true });
export type InsertAgent = z.infer<typeof insertAgentSchema>;
export type AgentRow = typeof agentsTable.$inferSelect;

export const trendPointsTable = pgTable("trend_points", {
  id: text("id").primaryKey(),
  agentSlug: text("agent_slug").notNull(),
  date: text("date").notNull(),
  popularity: real("popularity").notNull(),
  githubStars: integer("github_stars").notNull(),
  communityScore: real("community_score").notNull(),
  searchInterest: real("search_interest").notNull(),
});

export const insertTrendPointSchema = createInsertSchema(trendPointsTable);
export type InsertTrendPoint = z.infer<typeof insertTrendPointSchema>;
export type TrendPointRow = typeof trendPointsTable.$inferSelect;

export const newsItemsTable = pgTable("news_items", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  agentSlug: text("agent_slug"),
  publishedAt: timestamp("published_at").notNull().defaultNow(),
  url: text("url").notNull(),
});

export const insertNewsItemSchema = createInsertSchema(newsItemsTable).omit({ publishedAt: true });
export type InsertNewsItem = z.infer<typeof insertNewsItemSchema>;
export type NewsItemRow = typeof newsItemsTable.$inferSelect;
