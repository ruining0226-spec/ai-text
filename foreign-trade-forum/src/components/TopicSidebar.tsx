import Link from "next/link";
import { Hash } from "lucide-react";
import { topics } from "@/data/mock";

export function TopicSidebar() {
  return (
    <aside className="rounded-lg border border-line bg-white p-4 shadow-panel">
      <div className="mb-3 flex items-center gap-2 font-semibold">
        <Hash className="h-4 w-4 text-brand-600" aria-hidden="true" />
        话题导航
      </div>
      <div className="space-y-1">
        {topics.map((topic) => (
          <Link
            key={topic.id}
            href={`/topics?topic=${encodeURIComponent(topic.name)}`}
            className="block rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 hover:text-ink"
          >
            <span className="font-medium">#{topic.name}</span>
            <span className="ml-2 text-xs text-muted">{topic.posts}</span>
          </Link>
        ))}
      </div>
    </aside>
  );
}
