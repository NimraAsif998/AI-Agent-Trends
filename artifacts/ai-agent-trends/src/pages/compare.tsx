import { useState } from "react";
import { useCompareAgents, getCompareAgentsQueryKey, useListAgents } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { X, Plus, BarChart2 } from "lucide-react";

export default function CompareAgents() {
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(["langchain", "autogen"]);
  
  const { data: availableAgents } = useListAgents({ limit: 100 });
  
  const { data: agents, isLoading } = useCompareAgents(
    { slugs: selectedSlugs.join(",") },
    { query: { enabled: selectedSlugs.length > 0, queryKey: getCompareAgentsQueryKey({ slugs: selectedSlugs.join(",") }) } }
  );

  const addAgent = (slug: string) => {
    if (!selectedSlugs.includes(slug) && selectedSlugs.length < 4) {
      setSelectedSlugs([...selectedSlugs, slug]);
    }
  };

  const removeAgent = (slug: string) => {
    setSelectedSlugs(selectedSlugs.filter(s => s !== slug));
  };

  const unselectedAgents = availableAgents?.filter(a => !selectedSlugs.includes(a.slug)) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">Compare Agents</h1>
        <p className="text-muted-foreground">Select up to 4 agents to compare their stats side by side.</p>
      </div>

      <div className="flex flex-wrap gap-4 items-center bg-card/50 p-4 border border-border rounded-xl backdrop-blur-sm">
        {selectedSlugs.map(slug => {
          const agentName = agents?.find(a => a.slug === slug)?.name || slug;
          return (
            <div key={slug} className="flex items-center gap-2 bg-black/30 border border-white/10 px-3 py-1.5 rounded-full">
              <span className="text-sm font-medium">{agentName}</span>
              <button onClick={() => removeAgent(slug)} className="text-muted-foreground hover:text-white rounded-full p-0.5 hover:bg-white/10">
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}
        
        {selectedSlugs.length < 4 && (
          <Select onValueChange={addAgent}>
            <SelectTrigger className="w-[200px] border-dashed border-white/20 bg-transparent">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-muted-foreground" />
                <span className="text-muted-foreground">Add Agent</span>
              </div>
            </SelectTrigger>
            <SelectContent>
              {unselectedAgents.map(agent => (
                <SelectItem key={agent.slug} value={agent.slug}>{agent.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Skeleton className="h-[500px]" />
          <Skeleton className="h-[500px]" />
        </div>
      ) : selectedSlugs.length > 0 && agents && agents.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse min-w-[600px]">
            <thead>
              <tr>
                <th className="p-4 w-48 border-b border-border text-muted-foreground font-medium uppercase text-xs">Metric</th>
                {agents.map(agent => (
                  <th key={agent.id} className="p-4 border-b border-border w-64">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-white/10 flex items-center justify-center overflow-hidden">
                        {agent.logoUrl ? <img src={agent.logoUrl} className="w-full h-full object-cover" /> : <div className="text-xs">{agent.name.substring(0,2)}</div>}
                      </div>
                      <div className="font-bold text-base">{agent.name}</div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr className="hover:bg-white/5 transition-colors">
                <td className="p-4 font-medium text-muted-foreground">Category</td>
                {agents.map(agent => <td key={agent.id} className="p-4">{agent.category}</td>)}
              </tr>
              <tr className="hover:bg-white/5 transition-colors">
                <td className="p-4 font-medium text-muted-foreground">Trend Score</td>
                {agents.map(agent => <td key={agent.id} className="p-4 font-mono text-primary font-bold">{agent.trendScore.toFixed(1)}</td>)}
              </tr>
              <tr className="hover:bg-white/5 transition-colors">
                <td className="p-4 font-medium text-muted-foreground">Health Score</td>
                {agents.map(agent => <td key={agent.id} className="p-4 font-mono">{agent.healthScore.toFixed(0)}</td>)}
              </tr>
              <tr className="hover:bg-white/5 transition-colors">
                <td className="p-4 font-medium text-muted-foreground">GitHub Stars</td>
                {agents.map(agent => <td key={agent.id} className="p-4 font-mono">{agent.githubStars.toLocaleString()}</td>)}
              </tr>
              <tr className="hover:bg-white/5 transition-colors">
                <td className="p-4 font-medium text-muted-foreground">Contributors</td>
                {agents.map(agent => <td key={agent.id} className="p-4 font-mono">{agent.contributors.toLocaleString()}</td>)}
              </tr>
              <tr className="hover:bg-white/5 transition-colors">
                <td className="p-4 font-medium text-muted-foreground">Language</td>
                {agents.map(agent => <td key={agent.id} className="p-4">{agent.language}</td>)}
              </tr>
              <tr className="hover:bg-white/5 transition-colors">
                <td className="p-4 font-medium text-muted-foreground">License</td>
                {agents.map(agent => <td key={agent.id} className="p-4 text-xs">{agent.license}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <Card className="bg-card/30 border-dashed border-white/10 flex items-center justify-center py-20 text-center">
          <CardContent className="flex flex-col items-center justify-center p-0 space-y-4">
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
              <BarChart2 className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">Select agents to start comparing</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
