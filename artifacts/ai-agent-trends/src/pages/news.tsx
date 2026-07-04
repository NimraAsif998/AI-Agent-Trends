import { useEffect, useState, useCallback } from "react";
import { useListNews, getListNewsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import { Newspaper, ExternalLink, Tag, Loader2 } from "lucide-react";
import type { ListNewsType, NewsItem } from "@workspace/api-client-react";
import { useInfiniteScroll } from "@/hooks/use-infinite-scroll";

const PAGE_SIZE = 10;

export default function News() {
  const [type, setType] = useState<ListNewsType | "all">("all");
  const [offset, setOffset] = useState(0);
  const [items, setItems] = useState<NewsItem[]>([]);
  const [hasMore, setHasMore] = useState(true);

  const baseParams = type !== "all" ? { type: type as ListNewsType } : {};
  const queryParams = { ...baseParams, limit: PAGE_SIZE, offset };

  const { data: news, isLoading, isFetching } = useListNews(queryParams, {
    query: { queryKey: getListNewsQueryKey(queryParams) },
  });

  useEffect(() => {
    setOffset(0);
    setItems([]);
    setHasMore(true);
  }, [type]);

  useEffect(() => {
    if (!news) return;
    setItems((prev) => (offset === 0 ? news : [...prev, ...news]));
    setHasMore(news.length === PAGE_SIZE);
  }, [news, offset]);

  const loadMore = useCallback(() => {
    if (isFetching || !hasMore) return;
    setOffset((prev) => prev + PAGE_SIZE);
  }, [isFetching, hasMore]);

  const sentinelRef = useInfiniteScroll(loadMore, hasMore && !isLoading);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight">Ecosystem Feed</h1>
          <p className="text-muted-foreground">Latest releases, funding, and updates from the AI agent world.</p>
        </div>
        
        <Select value={type} onValueChange={(val) => setType(val as any)}>
          <SelectTrigger className="w-full md:w-[180px] bg-card/50 border-border">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All News</SelectItem>
            <SelectItem value="release">Releases</SelectItem>
            <SelectItem value="funding">Funding</SelectItem>
            <SelectItem value="feature">Features</SelectItem>
            <SelectItem value="github_release">GitHub Releases</SelectItem>
            <SelectItem value="industry">Industry</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {isLoading && offset === 0 ? (
          Array(5).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))
        ) : items.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">No news found for this filter.</div>
        ) : (
          items.map(item => (
            <Card key={item.id} className="bg-card/50 border border-border backdrop-blur-sm hover:border-primary/30 transition-colors">
              <CardContent className="p-6">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="bg-black/20 text-xs border-white/10 uppercase tracking-wider text-muted-foreground font-medium">
                      {item.type.replace('_', ' ')}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(item.publishedAt), { addSuffix: true })}
                    </span>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-semibold text-white mb-2 leading-tight">
                      <a href={item.url} target="_blank" rel="noreferrer" className="hover:text-primary transition-colors flex items-start gap-2 group">
                        {item.title}
                        <ExternalLink className="w-4 h-4 mt-1 opacity-50 group-hover:opacity-100" />
                      </a>
                    </h3>
                    <p className="text-muted-foreground line-clamp-2">{item.summary}</p>
                  </div>
                  
                  {item.agentSlug && item.agentName && (
                    <div className="pt-2">
                      <Link href={`/agents/${item.agentSlug}`} className="inline-flex items-center gap-1.5 text-xs text-primary hover:bg-primary/10 bg-primary/5 px-2 py-1 rounded-md border border-primary/20 transition-colors">
                        <Tag className="w-3 h-3" />
                        {item.agentName}
                      </Link>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
        {hasMore && items.length > 0 && (
          <div ref={sentinelRef} className="flex items-center justify-center py-6">
            {isFetching && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading more news...
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
