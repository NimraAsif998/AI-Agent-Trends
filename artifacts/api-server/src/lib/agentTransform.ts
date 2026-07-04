import type { AgentRow } from "@workspace/db";

export function toAgentSummary(row: AgentRow, rank: number) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    logoUrl: row.logoUrl,
    category: row.categorySlug,
    description: row.description,
    trendStatus: row.trendStatus as "rising" | "stable" | "falling",
    trendScore: row.trendScore,
    weeklyGrowthPct: row.weeklyGrowthPct,
    githubStars: row.githubStars,
    communityScore: row.communityScore,
    searchPopularity: row.searchPopularity,
    rank,
  };
}

export function toAgentDetail(row: AgentRow, rank: number) {
  return {
    ...toAgentSummary(row, rank),
    website: row.website,
    githubUrl: row.githubUrl,
    docsUrl: row.docsUrl,
    creator: row.creator,
    license: row.license,
    language: row.language,
    releaseDate: row.releaseDate,
    forks: row.forks,
    contributors: row.contributors,
    releases: row.releases,
    openIssues: row.openIssues,
    monthlyDownloads: row.monthlyDownloads,
    redditMentions: row.redditMentions,
    hackerNewsMentions: row.hackerNewsMentions,
    productHuntVotes: row.productHuntVotes,
    healthScore: row.healthScore,
  };
}
