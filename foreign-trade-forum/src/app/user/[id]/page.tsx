import { MapPin } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { PostCard } from "@/components/PostCard";
import { getUser, posts } from "@/data/mock";

export default function UserProfilePage({ params }: { params: { id: string } }) {
  const user = getUser(params.id);
  const userPosts = posts.filter((post) => post.authorId === user.id);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <section className="rounded-lg border border-line bg-white p-6 shadow-panel">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <Avatar label={user.avatar} size="lg" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold">{user.name}</h1>
              <span className="rounded-md bg-trade-50 px-2 py-1 text-sm font-medium text-trade-700">{user.role}</span>
            </div>
            <div className="mt-1 text-sm text-muted">@{user.handle}</div>
            <p className="mt-4 leading-7 text-slate-700">{user.bio}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-muted">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {user.location}
              </span>
              <span>{user.company}</span>
              <span>{user.industry}</span>
              <span>{user.tradeYears} 年外贸经验</span>
              <span>{user.followers} 关注者</span>
              <span>{user.following} 正在关注</span>
            </div>
          </div>
          <button className="focus-ring rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            关注
          </button>
        </div>
      </section>
      <section className="space-y-4">
        <h2 className="px-1 text-lg font-semibold">TA 的动态</h2>
        {userPosts.length > 0 ? (
          userPosts.map((post) => <PostCard key={post.id} post={post} />)
        ) : (
          <div className="rounded-lg border border-line bg-white p-6 text-sm text-muted shadow-panel">暂无动态</div>
        )}
      </section>
    </div>
  );
}
