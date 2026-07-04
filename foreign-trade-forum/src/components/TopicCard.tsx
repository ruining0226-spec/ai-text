import Link from "next/link";
import { Hash, TrendingUp } from "lucide-react";
import type { Topic } from "@/types";

export function TopicCard({ topic }: { topic: Topic }) {
  return (
    <Link
      href={`/topics?topic=${encodeURIComponent(topic.name)}`}
      className="rounded-lg border border-line bg-white p-5 shadow-panel hover:border-brand-100"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2">
          <Hash className="h-5 w-5 text-brand-600" aria-hidden="true" />
          <h2 className="font-semibold text-ink">#{topic.name}</h2>
        </div>
        {topic.trend === "up" ? <TrendingUp className="h-4 w-4 text-trade-600" aria-hidden="true" /> : null}
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-600">{topic.description}</p>
      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-md bg-slate-50 p-3">
          <div className="text-xs text-muted">帖子数量</div>
          <div className="mt-1 font-semibold text-ink">{topic.posts}</div>
        </div>
        <div className="rounded-md bg-slate-50 p-3">
          <div className="text-xs text-muted">热度</div>
          <div className="mt-1 font-semibold text-ink">{topic.heat}</div>
        </div>
      </div>
    </Link>
  );
}
