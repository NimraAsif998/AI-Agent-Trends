import { useRoute } from "wouter";
import { useGetAgent, getGetAgentQueryKey, useGetAgentTrends, getGetAgentTrendsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendBadge } from "@/components/shared/TrendBadge";
import { Github, Globe, FileText, Activity, Star, Users, ArrowUpRight, TrendingUp } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Badge } from "@/components/ui/badge";

export default function AgentDetail() {
  const [, params] = useRoute("/agents/:slug");
  const slug = params?.slug || "";

  const { data: agent, isLoading: agentLoading } = useGetAgent(slug, {
    query: { enabled: !!slug, queryKey: getGetAgentQueryKey(slug) }
  });

  const { data: trends, isLoading: trendsLoading } = useGetAgentTrends(slug, "30d", {
    query: { enabled: !!slug, queryKey: getGetAgentTrendsQueryKey(slug, "30d") }
  });

  if (agentLoading) {
    return <div className="space-y-6"><Skeleton className="h-40 w-full" /><Skeleton className="h-96 w-full" /></div>;
  }

  if (!agent) {
    return <div className="text-center py-20 text-muted-foreground">Agent not found</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center">
        <div className="w-24 h-24 rounded-2xl bg-white/5 border border-white/10 flex flex-shrink-0 items-center justify-center overflow-hidden shadow-xl shadow-primary/10">
          {agent.logoUrl ? (
            <img src={agent.logoUrl} alt={agent.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-3xl font-bold text-muted-foreground">{agent.name.substring(0, 2)}</span>
          )}
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-bold tracking-tight text-white">{agent.name}</h1>
            <TrendBadge status={agent.trendStatus} />
          </div>
          <p className="text-lg text-muted-foreground max-w-3xl">{agent.description}</p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">{agent.category}</Badge>
            <Badge variant="outline" className="text-muted-foreground">Rank #{agent.rank}</Badge>
            <Badge variant="outline" className="text-muted-foreground">{agent.language}</Badge>
            <Badge variant="outline" className="text-muted-foreground">{agent.license}</Badge>
          </div>
        </div>
        <div className="flex flex-col gap-2 w-full md:w-auto">
          {agent.website && (
            <a href={agent.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg border border-white/10 transition-colors">
              <Globe className="w-4 h-4 text-primary" /> Website <ArrowUpRight className="w-3 h-3 ml-auto opacity-50" />
            </a>
          )}
          {agent.githubUrl && (
            <a href={agent.githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg border border-white/10 transition-colors">
              <Github className="w-4 h-4 text-primary" /> GitHub <ArrowUpRight className="w-3 h-3 ml-auto opacity-50" />
            </a>
          )}
          {agent.docsUrl && (
            <a href={agent.docsUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg border border-white/10 transition-colors">
              <FileText className="w-4 h-4 text-primary" /> Docs <ArrowUpRight className="w-3 h-3 ml-auto opacity-50" />
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <MetricCard title="Trend Score" value={agent.trendScore.toFixed(1)} icon={Activity} highlight />
        <MetricCard title="Health Score" value={agent.healthScore.toFixed(0)} icon={Activity} />
        <MetricCard title="GitHub Stars" value={agent.githubStars.toLocaleString()} icon={Star} />
        <MetricCard title="Forks" value={agent.forks.toLocaleString()} icon={Star} />
        <MetricCard title="Contributors" value={agent.contributors.toLocaleString()} icon={Users} />
        <MetricCard title="Open Issues" value={agent.openIssues.toLocaleString()} icon={Activity} />
      </div>

      <Card className="bg-card/30 border-white/5 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" /> Popularity Trend (30 Days)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            {trendsLoading ? (
              <Skeleton className="w-full h-full" />
            ) : trends && trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trends} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorPopularity" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#666" tick={{fill: '#666', fontSize: 12}} />
                  <YAxis stroke="#666" tick={{fill: '#666', fontSize: 12}} />
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--primary))' }}
                  />
                  <Area type="monotone" dataKey="popularity" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorPopularity)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">No trend data available</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, highlight = false }: { title: string, value: string | number, icon: any, highlight?: boolean }) {
  return (
    <div className={`p-4 rounded-xl border ${highlight ? 'bg-primary/10 border-primary/30' : 'bg-card/50 border-white/5'} flex flex-col justify-center items-center text-center backdrop-blur-sm`}>
      <Icon className={`w-5 h-5 mb-2 ${highlight ? 'text-primary' : 'text-muted-foreground'}`} />
      <div className={`text-2xl font-bold font-mono ${highlight ? 'text-primary' : 'text-white'}`}>{value}</div>
      <div className="text-xs text-muted-foreground uppercase tracking-wider mt-1">{title}</div>
    </div>
  );
}
