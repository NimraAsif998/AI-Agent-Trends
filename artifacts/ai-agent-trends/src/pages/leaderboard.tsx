import { useEffect, useState, useCallback } from "react";
import { useListAgents, getListAgentsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendBadge } from "@/components/shared/TrendBadge";
import { Search, Loader2 } from "lucide-react";
import type { AgentSummary, ListAgentsSortBy, ListAgentsTrendStatus } from "@workspace/api-client-react";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";

const PAGE_SIZE = 20;

export default function Leaderboard() {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<ListAgentsSortBy>("trendScore");
  const [trendStatus, setTrendStatus] = useState<ListAgentsTrendStatus | "all">("all");
  const [offset, setOffset] = useState(0);
  const [items, setItems] = useState<AgentSummary[]>([]);
  const [hasMore, setHasMore] = useState(true);

  const baseParams = {
    ...(search ? { q: search } : {}),
    ...(sortBy ? { sortBy } : {}),
    ...(trendStatus && trendStatus !== "all" ? { trendStatus: trendStatus as ListAgentsTrendStatus } : {}),
  };

  const queryParams = { ...baseParams, limit: PAGE_SIZE, offset };

  const { data: agents, isLoading, isFetching } = useListAgents(queryParams, {
    query: { queryKey: getListAgentsQueryKey(queryParams) },
  });

  useEffect(() => {
    setOffset(0);
    setItems([]);
    setHasMore(true);
  }, [search, sortBy, trendStatus]);

  useEffect(() => {
    if (!agents) return;
    setItems((prev) => (offset === 0 ? agents : [...prev, ...agents]));
    setHasMore(agents.length === PAGE_SIZE);
  }, [agents, offset]);

  const loadMore = useCallback(() => {
    if (isFetching || !hasMore) return;
    setOffset((prev) => prev + PAGE_SIZE);
  }, [isFetching, hasMore]);

  const sentinelRef = useInfiniteScroll(loadMore, hasMore && !isLoading);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Global Leaderboard</h1>
        <p className="text-muted-foreground">Comprehensive tracking of AI agents across all metrics.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-card/50 p-4 border border-border rounded-xl backdrop-blur-sm">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search agents..." 
            className="pl-9 bg-black/20"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex w-full md:w-auto items-center gap-4">
          <Select value={trendStatus} onValueChange={(val) => setTrendStatus(val as any)}>
            <SelectTrigger className="w-full md:w-[150px] bg-black/20">
              <SelectValue placeholder="Trend Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="rising">Rising</SelectItem>
              <SelectItem value="stable">Stable</SelectItem>
              <SelectItem value="falling">Falling</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(val) => setSortBy(val as ListAgentsSortBy)}>
            <SelectTrigger className="w-full md:w-[180px] bg-black/20">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="trendScore">Trend Score</SelectItem>
              <SelectItem value="githubStars">GitHub Stars</SelectItem>
              <SelectItem value="weeklyGrowthPct">Weekly Growth %</SelectItem>
              <SelectItem value="communityScore">Community Score</SelectItem>
              <SelectItem value="searchPopularity">Search Popularity</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-card/50 border border-border backdrop-blur-sm rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-muted-foreground bg-black/20 uppercase border-b border-border">
              <tr>
                <th className="px-6 py-4 font-medium">Rank</th>
                <th className="px-6 py-4 font-medium">Agent</th>
                <th className="px-6 py-4 font-medium">Trend Score</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Growth</th>
                <th className="px-6 py-4 font-medium text-right">Stars</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && offset === 0 ? (
                Array(10).fill(0).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-6 py-4"><Skeleton className="h-10 w-full" /></td>
                  </tr>
                ))
              ) : (
                items.map((agent, index) => (
                  <tr key={agent.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4 font-medium text-muted-foreground w-16 text-center">#{index + 1}</td>
                    <td className="px-6 py-4">
                      <Link href={`/agents/${agent.slug}`} className="flex items-center gap-3 w-fit">
                        <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center overflow-hidden border border-white/5 group-hover:border-primary/50 transition-colors">
                          {agent.logoUrl ? (
                            <img src={agent.logoUrl} alt={agent.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="text-sm font-bold text-muted-foreground">{agent.name.substring(0, 2)}</div>
                          )}
                        </div>
                        <div>
                          <div className="font-semibold text-base text-white group-hover:text-primary transition-colors">{agent.name}</div>
                          <div className="text-xs text-muted-foreground">{agent.category}</div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-primary font-bold">{agent.trendScore.toFixed(1)}</div>
                    </td>
                    <td className="px-6 py-4">
                      <TrendBadge status={agent.trendStatus} />
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-mono ${agent.weeklyGrowthPct >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                        {agent.weeklyGrowthPct > 0 ? "+" : ""}{agent.weeklyGrowthPct.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-muted-foreground">
                      {agent.githubStars.toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {!isLoading && items.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">
              No agents found matching your criteria.
            </div>
          )}
          {hasMore && items.length > 0 && (
            <div ref={sentinelRef} className="flex items-center justify-center py-6">
              {isFetching && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading more agents...
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
