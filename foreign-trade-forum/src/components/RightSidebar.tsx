import Link from "next/link";
import { Flame, TrendingUp, Users } from "lucide-react";
import { topics, users } from "@/data/mock";
import { UserCard } from "@/components/UserCard";

export function RightSidebar() {
  const hotTopics = topics.slice(0, 5);
  const recommendedUsers = users.slice(1, 4);

  return (
    <aside className="space-y-4">
      <section className="rounded-lg border border-line bg-white p-4 shadow-panel">
        <div className="mb-3 flex items-center gap-2 font-semibold">
          <Flame className="h-4 w-4 text-rose-500" aria-hidden="true" />
          热门话题
        </div>
        <div className="space-y-3">
          {hotTopics.map((topic) => (
            <Link key={topic.id} href={`/topics?topic=${encodeURIComponent(topic.name)}`} className="block">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-slate-700">#{topic.name}</span>
                {topic.trend === "up" ? <TrendingUp className="h-4 w-4 text-trade-600" aria-hidden="true" /> : null}
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{topic.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center gap-2 px-1 font-semibold">
          <Users className="h-4 w-4 text-brand-600" aria-hidden="true" />
          推荐用户
        </div>
        {recommendedUsers.map((user) => (
          <UserCard key={user.id} user={user} compact />
        ))}
      </section>
    </aside>
  );
}
