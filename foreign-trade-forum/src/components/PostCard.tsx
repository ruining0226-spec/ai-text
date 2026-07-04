import Image from "next/image";
import Link from "next/link";
import { Bookmark, Heart, MessageCircle } from "lucide-react";
import type { Post } from "@/types";
import { getUser } from "@/data/mock";
import { Avatar } from "@/components/Avatar";

export function PostCard({ post }: { post: Post }) {
  const author = getUser(post.authorId);

  return (
    <article className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="flex gap-3">
        <Link href={`/user/${author.id}`}>
          <Avatar label={author.avatar} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/user/${author.id}`} className="font-semibold text-ink hover:text-brand-700">
              {author.name}
            </Link>
            <span className="rounded-md bg-trade-50 px-2 py-1 text-xs font-medium text-trade-700">{author.role}</span>
            <span className="text-sm text-muted">{post.createdAt}</span>
          </div>
          <Link href={`/post/${post.id}`}>
            <h2 className="mt-3 text-lg font-semibold leading-7 text-ink hover:text-brand-700">{post.title}</h2>
            <p className="mt-3 whitespace-pre-line text-[15px] leading-7 text-slate-700">{post.content}</p>
          </Link>
          {post.image ? (
            <Link href={`/post/${post.id}`} className="mt-4 block overflow-hidden rounded-lg border border-line">
              <Image
                src={post.image}
                alt={post.topics.join("、")}
                width={960}
                height={540}
                className="h-64 w-full object-cover"
              />
            </Link>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-2">
            {post.topics.map((topic) => (
              <Link key={topic} href={`/topics?topic=${encodeURIComponent(topic)}`} className="text-sm text-brand-700">
                #{topic}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-5 text-sm text-muted">
            <button className="inline-flex items-center gap-1.5 hover:text-rose-600">
              <Heart className="h-4 w-4" aria-hidden="true" />
              {post.likes}
            </button>
            <Link href={`/post/${post.id}`} className="inline-flex items-center gap-1.5 hover:text-brand-700">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {post.comments}
            </Link>
            <button className="ml-auto inline-flex items-center gap-1.5 hover:text-brand-700">
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              收藏 {post.saves}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
