import { useGetStatsOverview, useListAgents, getGetStatsOverviewQueryKey, getListAgentsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Star, Users, TrendingUp, ChevronRight } from "lucide-react";
import { TrendBadge } from "@/components/shared/TrendBadge";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: stats, isLoading: statsLoading } = useGetStatsOverview({ query: { queryKey: getGetStatsOverviewQueryKey() } });
  const { data: topAgents, isLoading: agentsLoading } = useListAgents({ sortBy: "trendScore", limit: 5 }, { query: { queryKey: getListAgentsQueryKey({ sortBy: "trendScore", limit: 5 }) } });

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent rounded-3xl pointer-events-none" />
        <div className="relative z-10 text-center space-y-6 max-w-3xl mx-auto">
          <Badge className="bg-primary/20 text-primary hover:bg-primary/30 border-primary/30 text-xs px-3 py-1 uppercase tracking-wider">
            Live Intelligence
          </Badge>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-white/60">
            The pulse of the AI agent ecosystem
          </h1>
          <p className="text-xl text-muted-foreground">
            Track popularity, monitor GitHub activity, and analyze community sentiment for hundreds of AI agents and frameworks in real-time.
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <Link href="/leaderboard" className="bg-primary text-primary-foreground hover:bg-primary/90 px-8 py-3 rounded-full font-medium transition-all shadow-[0_0_20px_rgba(14,165,233,0.3)] hover:shadow-[0_0_30px_rgba(14,165,233,0.5)]">
              View Leaderboard
            </Link>
            <Link href="/compare" className="bg-white/5 border border-white/10 hover:bg-white/10 text-white px-8 py-3 rounded-full font-medium transition-all">
              Compare Agents
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Tracked Agents" value={stats?.totalAgents} icon={Activity} loading={statsLoading} />
        <StatCard title="Trending Today" value={stats?.trendingToday} icon={TrendingUp} loading={statsLoading} />
        <StatCard title="Total Stars" value={stats?.totalGithubStars?.toLocaleString()} icon={Star} loading={statsLoading} />
        <StatCard title="Active Devs" value={stats?.activeDevelopers?.toLocaleString()} icon={Users} loading={statsLoading} />
      </section>

      {/* Preview Leaderboard */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold tracking-tight">Trending Right Now</h2>
          <Link href="/leaderboard" className="text-sm text-primary hover:text-primary/80 flex items-center gap-1">
            See all <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-card/50 border border-border backdrop-blur-sm rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground bg-black/20 uppercase border-b border-border">
                <tr>
                  <th className="px-6 py-4 font-medium">Rank</th>
                  <th className="px-6 py-4 font-medium">Agent</th>
                  <th className="px-6 py-4 font-medium">Trend Score</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Stars</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {agentsLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <tr key={i}>
                      <td colSpan={5} className="px-6 py-4"><Skeleton className="h-10 w-full" /></td>
                    </tr>
                  ))
                ) : (
                  topAgents?.map((agent, index) => (
                    <tr key={agent.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4 font-medium text-muted-foreground w-16 text-center">#{index + 1}</td>
                      <td className="px-6 py-4">
                        <Link href={`/agents/${agent.slug}`} className="flex items-center gap-3 w-fit">
                          <div className="w-8 h-8 rounded bg-white/10 flex items-center justify-center overflow-hidden border border-white/5 group-hover:border-primary/50 transition-colors">
                            {agent.logoUrl ? (
                              <img src={agent.logoUrl} alt={agent.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="text-xs font-bold text-muted-foreground">{agent.name.substring(0, 2)}</div>
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-white group-hover:text-primary transition-colors">{agent.name}</div>
                            <div className="text-xs text-muted-foreground">{agent.category}</div>
                          </div>
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-mono text-primary">{agent.trendScore.toFixed(1)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <TrendBadge status={agent.trendStatus} />
                      </td>
                      <td className="px-6 py-4 text-right font-mono text-muted-foreground">
                        {agent.githubStars.toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, loading }: { title: string, value?: number | string, icon: any, loading: boolean }) {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-white/5">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <div className="text-2xl md:text-3xl font-bold font-mono text-white">{value}</div>
        )}
      </CardContent>
    </Card>
  );
}

import { Badge } from "@/components/ui/badge";