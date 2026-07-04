import { useRoute, Link } from "wouter";
import { useGetCategory, getGetCategoryQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendBadge } from "@/components/shared/TrendBadge";
import { Folder, ChevronLeft } from "lucide-react";

export default function CategoryDetail() {
  const [, params] = useRoute("/categories/:slug");
  const slug = params?.slug || "";

  const { data: category, isLoading } = useGetCategory(slug, {
    query: { enabled: !!slug, queryKey: getGetCategoryQueryKey(slug) }
  });

  if (isLoading) {
    return <div className="space-y-6"><Skeleton className="h-32 w-full" /><Skeleton className="h-96 w-full" /></div>;
  }

  if (!category) {
    return <div className="text-center py-20 text-muted-foreground">Category not found</div>;
  }

  return (
    <div className="space-y-6">
      <Link href="/categories" className="text-sm text-muted-foreground hover:text-white flex items-center gap-1 w-fit mb-4">
        <ChevronLeft className="w-4 h-4" /> Back to Categories
      </Link>

      <div className="flex flex-col gap-2 pb-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
            <Folder className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">{category.name}</h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-3xl">{category.description}</p>
        <div className="mt-2 text-sm text-muted-foreground">Tracking {category.agentCount} agents</div>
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
                <th className="px-6 py-4 font-medium text-right">Stars</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {category.agents.map((agent, index) => (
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
                      <div className="font-semibold text-base text-white group-hover:text-primary transition-colors">{agent.name}</div>
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-mono text-primary font-bold">{agent.trendScore.toFixed(1)}</div>
                  </td>
                  <td className="px-6 py-4">
                    <TrendBadge status={agent.trendStatus} />
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-muted-foreground">
                    {agent.githubStars.toLocaleString()}
                  </td>
                </tr>
              ))}
              {category.agents.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-muted-foreground">No agents in this category yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
