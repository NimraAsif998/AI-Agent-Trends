import { useRoute } from "wouter";
import { useSearch, getSearchQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search as SearchIcon, Folder } from "lucide-react";
import { TrendBadge } from "@/components/shared/TrendBadge";

export default function SearchResults() {
  const [match] = useRoute("/search");
  const queryParams = new URLSearchParams(window.location.search);
  const q = queryParams.get("q") || "";

  const { data, isLoading } = useSearch({ q }, {
    query: { enabled: !!q, queryKey: getSearchQueryKey({ q }) }
  });

  if (!q) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center space-y-4">
        <SearchIcon className="w-12 h-12 text-muted-foreground opacity-50" />
        <h2 className="text-xl font-medium text-white">Enter a search term</h2>
        <p className="text-muted-foreground">Search across all agents and categories.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight">Search Results</h1>
        <p className="text-muted-foreground">Results for "{q}"</p>
      </div>

      {isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : (
        <div className="space-y-10">
          {data?.categories && data.categories.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Folder className="w-5 h-5 text-primary" /> Categories
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.categories.map(cat => (
                  <Link key={cat.id} href={`/categories/${cat.slug}`}>
                    <Card className="bg-card/50 hover:bg-card/80 border-border hover:border-primary/50 transition-colors cursor-pointer">
                      <CardContent className="p-4">
                        <div className="font-semibold text-white">{cat.name}</div>
                        <div className="text-sm text-muted-foreground mt-1 line-clamp-1">{cat.description}</div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {data?.agents && data.agents.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Agents</h2>
              <div className="bg-card/50 border border-border backdrop-blur-sm rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left whitespace-nowrap">
                    <tbody className="divide-y divide-border">
                      {data.agents.map(agent => (
                        <tr key={agent.id} className="hover:bg-white/5 transition-colors group">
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
                            <TrendBadge status={agent.trendStatus} />
                          </td>
                          <td className="px-6 py-4 text-right font-mono text-muted-foreground">
                            {agent.githubStars.toLocaleString()} stars
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {(!data?.agents?.length && !data?.categories?.length) && (
            <div className="text-center py-20 text-muted-foreground">No results found for "{q}"</div>
          )}
        </div>
      )}
    </div>
  );
}
