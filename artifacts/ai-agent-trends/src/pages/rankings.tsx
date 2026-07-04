import { useGetWeeklyRankings, getGetWeeklyRankingsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, TrendingUp, Star, MessageSquare, ArrowUpRight, ArrowDownRight } from "lucide-react";
import type { AgentSummary } from "@workspace/api-client-react";

export default function Rankings() {
  const { data: rankings, isLoading } = useGetWeeklyRankings({
    query: { queryKey: getGetWeeklyRankingsQueryKey() }
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Weekly Rankings</h1>
        <p className="text-muted-foreground">The biggest movers and shakers in the AI agent ecosystem over the last 7 days.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-[400px] w-full" />
          <Skeleton className="h-[400px] w-full" />
          <Skeleton className="h-[400px] w-full" />
          <Skeleton className="h-[400px] w-full" />
        </div>
      ) : rankings ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <RankingCard 
            title="Fastest Growing" 
            icon={TrendingUp} 
            agents={rankings.fastestGrowing} 
            valueLabel="Growth" 
            valueFormatter={(a) => `+${a.weeklyGrowthPct.toFixed(1)}%`}
            valueColor="text-emerald-400"
          />
          <RankingCard 
            title="Most Popular Overall" 
            icon={Trophy} 
            agents={rankings.mostPopular} 
            valueLabel="Trend Score" 
            valueFormatter={(a) => a.trendScore.toFixed(1)}
            valueColor="text-primary"
          />
          <RankingCard 
            title="Most Starred This Week" 
            icon={Star} 
            agents={rankings.mostStarred} 
            valueLabel="Stars" 
            valueFormatter={(a) => a.githubStars.toLocaleString()}
            valueColor="text-yellow-400"
          />
          <RankingCard 
            title="Biggest Weekly Drop" 
            icon={ArrowDownRight} 
            agents={rankings.biggestWeeklyDrop} 
            valueLabel="Growth" 
            valueFormatter={(a) => `${a.weeklyGrowthPct.toFixed(1)}%`}
            valueColor="text-rose-400"
          />
        </div>
      ) : null}
    </div>
  );
}

function RankingCard({ 
  title, 
  icon: Icon, 
  agents, 
  valueLabel, 
  valueFormatter, 
  valueColor = "text-white" 
}: { 
  title: string, 
  icon: any, 
  agents: AgentSummary[], 
  valueLabel: string, 
  valueFormatter: (agent: AgentSummary) => string,
  valueColor?: string
}) {
  return (
    <Card className="bg-card/50 border border-border backdrop-blur-sm shadow-lg overflow-hidden">
      <CardHeader className="bg-black/20 border-b border-border pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Icon className={`w-5 h-5 ${valueColor}`} /> {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-border">
          {agents.slice(0, 5).map((agent, i) => (
            <Link key={agent.id} href={`/agents/${agent.slug}`} className="flex items-center gap-4 p-4 hover:bg-white/5 transition-colors group">
              <div className={`w-6 text-center font-bold ${i === 0 ? 'text-primary text-lg' : 'text-muted-foreground'}`}>
                {i + 1}
              </div>
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center overflow-hidden border border-white/5 group-hover:border-primary/50 transition-colors shrink-0">
                {agent.logoUrl ? (
                  <img src={agent.logoUrl} alt={agent.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-sm font-bold text-muted-foreground">{agent.name.substring(0, 2)}</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-white group-hover:text-primary transition-colors truncate">{agent.name}</div>
                <div className="text-xs text-muted-foreground truncate">{agent.category}</div>
              </div>
              <div className="text-right">
                <div className={`font-mono font-bold ${valueColor}`}>{valueFormatter(agent)}</div>
                <div className="text-[10px] text-muted-foreground uppercase">{valueLabel}</div>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
