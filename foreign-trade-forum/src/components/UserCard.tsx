import Link from "next/link";
import type { User } from "@/types";
import { Avatar } from "@/components/Avatar";

export function UserCard({ user, compact = false }: { user: User; compact?: boolean }) {
  return (
    <div className="rounded-lg border border-line bg-white p-4 shadow-panel">
      <div className="flex items-start gap-3">
        <Link href={`/user/${user.id}`}>
          <Avatar label={user.avatar} size={compact ? "sm" : "md"} />
        </Link>
        <div className="min-w-0 flex-1">
          <Link href={`/user/${user.id}`} className="font-semibold text-ink hover:text-brand-700">
            {user.name}
          </Link>
          <div className="mt-1 text-xs text-muted">@{user.handle}</div>
          {!compact ? <p className="mt-3 text-sm leading-6 text-slate-600">{user.bio}</p> : null}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="rounded-md bg-slate-100 px-2 py-1">{user.role}</span>
            <span>{user.industry}</span>
            <span>{user.followers} 关注者</span>
          </div>
        </div>
        <button className="focus-ring rounded-md border border-line px-3 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">
          关注
        </button>
      </div>
    </div>
  );
}
