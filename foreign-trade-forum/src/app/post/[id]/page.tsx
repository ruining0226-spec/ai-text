import { CommentList } from "@/components/CommentList";
import { PostCard } from "@/components/PostCard";
import { RightSidebar } from "@/components/RightSidebar";
import { getPost, getPostComments, posts } from "@/data/mock";

export default function PostDetailPage({ params }: { params: { id: string } }) {
  const post = getPost(params.id);
  const postComments = getPostComments(post.id);
  const recommendedPosts = posts.filter((item) => item.id !== post.id).slice(0, 3);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="space-y-4">
        <PostCard post={post} />
        <div className="rounded-lg border border-line bg-white p-5 shadow-panel">
          <textarea
            rows={4}
            className="focus-ring w-full resize-none rounded-md border border-line bg-slate-50 p-3 text-sm"
            placeholder="写下你的经验或建议..."
          />
          <div className="mt-3 flex justify-end">
            <button className="focus-ring rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
              发表评论
            </button>
          </div>
        </div>
        <CommentList comments={postComments} />
        <section className="space-y-3">
          <h2 className="px-1 text-lg font-semibold text-ink">相关推荐</h2>
          {recommendedPosts.map((item) => (
            <PostCard key={item.id} post={item} />
          ))}
        </section>
      </section>
      <div className="hidden lg:block">
        <RightSidebar />
      </div>
    </div>
  );
}
