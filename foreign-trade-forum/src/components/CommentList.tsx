import { getUser } from "@/data/mock";
import type { Comment } from "@/types";
import { Avatar } from "@/components/Avatar";

export function CommentList({ comments }: { comments: Comment[] }) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <h2 className="text-lg font-semibold">评论</h2>
      <div className="mt-4 space-y-5">
        {comments.map((comment) => {
          const user = getUser(comment.authorId);
          return (
            <div key={comment.id} className="flex gap-3">
              <Avatar label={user.avatar} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-ink">{user.name}</span>
                  <span className="text-xs text-muted">{comment.createdAt}</span>
                </div>
                <p className="mt-1 text-sm leading-6 text-slate-700">{comment.content}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
