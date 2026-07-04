import { Search } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { PostCard } from "@/components/PostCard";
import { TopicCard } from "@/components/TopicCard";
import { UserCard } from "@/components/UserCard";
import { posts, topics, users } from "@/data/mock";

export default function SearchPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
        <PageHeader title="搜索" description="默认关键词：LinkedIn开发客户" />
          <div className="mt-4 flex items-center rounded-md border border-line bg-slate-50 px-3 py-2">
            <Search className="mr-2 h-4 w-4 text-muted" aria-hidden="true" />
            <input className="w-full bg-transparent text-sm outline-none" defaultValue="LinkedIn开发客户" />
          </div>
      </section>
      <div className="flex gap-2 text-sm">
        {["帖子", "用户", "话题"].map((item, index) => (
          <button
            key={item}
            className={`rounded-md px-4 py-2 ${index === 0 ? "bg-brand-600 text-white" : "border border-line bg-white text-slate-700"}`}
          >
              {item}
            </button>
          ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="space-y-4">
          <h2 className="px-1 text-lg font-semibold text-ink">帖子结果</h2>
        {posts.slice(0, 3).map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </section>
      <aside className="space-y-3">
          <h2 className="px-1 font-semibold">用户结果</h2>
        {users.slice(0, 3).map((user) => (
          <UserCard key={user.id} user={user} compact />
        ))}
          <h2 className="px-1 pt-3 font-semibold">话题结果</h2>
          {topics.slice(0, 2).map((topic) => (
            <TopicCard key={topic.id} topic={topic} />
          ))}
      </aside>
    </div>
    </div>
  );
}
