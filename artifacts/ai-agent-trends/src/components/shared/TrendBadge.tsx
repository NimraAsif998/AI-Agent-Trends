import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { AgentSummaryTrendStatus } from "@workspace/api-client-react";

export function TrendBadge({ status }: { status: AgentSummaryTrendStatus }) {
  if (status === "rising") {
    return (
      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1 rounded-sm px-1.5 py-0">
        <ArrowUpRight className="w-3 h-3" /> Rising
      </Badge>
    );
  }
  if (status === "falling") {
    return (
      <Badge variant="outline" className="bg-rose-500/10 text-rose-400 border-rose-500/20 gap-1 rounded-sm px-1.5 py-0">
        <ArrowDownRight className="w-3 h-3" /> Falling
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="bg-slate-500/10 text-slate-400 border-slate-500/20 gap-1 rounded-sm px-1.5 py-0">
      <Minus className="w-3 h-3" /> Stable
    </Badge>
  );
}
