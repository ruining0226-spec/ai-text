import { PostCard } from "@/components/PostCard";
import { RightSidebar } from "@/components/RightSidebar";
import { TopicSidebar } from "@/components/TopicSidebar";
import { posts } from "@/data/mock";

export default function HomePage() {
  return (
    <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)_320px]">
      <div className="hidden lg:block">
        <TopicSidebar />
      </div>
      <section className="space-y-4">
        <div className="rounded-lg border border-line bg-white p-5 shadow-panel">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-bold text-ink">外贸信息流</h1>
              <p className="mt-1 text-sm text-muted">客户开发、询盘转化、独立站和运营实战讨论</p>
            </div>
            <div className="flex rounded-md border border-line bg-slate-50 p-1 text-sm">
              <button className="rounded px-3 py-1.5 font-semibold text-brand-700">推荐</button>
              <button className="rounded px-3 py-1.5 text-muted hover:text-ink">最新</button>
              <button className="rounded px-3 py-1.5 text-muted hover:text-ink">关注</button>
            </div>
          </div>
        </div>
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </section>
      <div className="hidden xl:block">
        <RightSidebar />
      </div>
    </div>
  );
}
