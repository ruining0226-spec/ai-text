import { BarChart3, FileText, MessageCircle, ShieldCheck, Users } from "lucide-react";
import { AdminStatsCard } from "@/components/AdminStatsCard";
import { PageHeader } from "@/components/PageHeader";
import { getUser, pendingReviews, posts, users, comments } from "@/data/mock";

const stats = [
  { label: "用户数", value: users.length.toString(), icon: Users },
  { label: "帖子数", value: posts.length.toString(), icon: FileText },
  { label: "评论数", value: comments.length.toString(), icon: MessageCircle },
  { label: "待审核内容", value: pendingReviews.length.toString(), icon: BarChart3 }
];

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="管理员后台" description="内容审核、帖子管理、用户管理和社区数据概览。" />
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <AdminStatsCard key={stat.label} label={stat.label} value={stat.value} icon={stat.icon} />
        ))}
      </section>
      <section className="rounded-lg border border-line bg-white shadow-panel">
        <div className="flex items-center gap-2 border-b border-line p-5 font-semibold">
          <ShieldCheck className="h-5 w-5 text-trade-600" aria-hidden="true" />
          待审核内容
        </div>
        <div className="grid gap-3 p-5 md:grid-cols-3">
          {pendingReviews.map((item) => (
            <div key={item.id} className="rounded-md border border-line bg-slate-50 p-4">
              <div className="text-xs font-semibold text-brand-700">{item.type}</div>
              <div className="mt-2 font-semibold text-ink">{item.title}</div>
              <div className="mt-2 text-sm text-muted">{item.reason}</div>
              <div className="mt-3 text-xs text-muted">{item.createdAt}</div>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-lg border border-line bg-white shadow-panel">
        <div className="border-b border-line p-5 font-semibold">帖子管理</div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">标题</th>
                <th className="px-5 py-3 font-semibold">内容</th>
                <th className="px-5 py-3 font-semibold">作者</th>
                <th className="px-5 py-3 font-semibold">话题</th>
                <th className="px-5 py-3 font-semibold">状态</th>
                <th className="px-5 py-3 font-semibold">操作</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className="border-t border-line">
                  <td className="px-5 py-4 font-medium text-ink">{post.title}</td>
                  <td className="max-w-sm px-5 py-4 text-slate-700">{post.content.slice(0, 42)}...</td>
                  <td className="px-5 py-4 text-muted">{getUser(post.authorId).name}</td>
                  <td className="px-5 py-4 text-muted">{post.topics[0]}</td>
                  <td className="px-5 py-4">
                    <span className="rounded-md bg-trade-50 px-2 py-1 text-xs font-medium text-trade-700">正常</span>
                  </td>
                  <td className="px-5 py-4 space-x-3">
                    <button className="font-semibold text-brand-700">查看</button>
                    <button className="font-semibold text-rose-600">删除</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="rounded-lg border border-line bg-white shadow-panel">
        <div className="border-b border-line p-5 font-semibold">用户管理</div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="bg-slate-50 text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">用户</th>
                <th className="px-5 py-3 font-semibold">身份</th>
                <th className="px-5 py-3 font-semibold">公司/行业</th>
                <th className="px-5 py-3 font-semibold">粉丝</th>
                <th className="px-5 py-3 font-semibold">操作</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-line">
                  <td className="px-5 py-4">
                    <div className="font-medium text-ink">{user.name}</div>
                    <div className="text-xs text-muted">@{user.handle}</div>
                  </td>
                  <td className="px-5 py-4 text-muted">{user.role}</td>
                  <td className="px-5 py-4 text-muted">{user.company} / {user.industry}</td>
                  <td className="px-5 py-4 text-muted">{user.followers}</td>
                  <td className="px-5 py-4 space-x-3">
                    <button className="font-semibold text-brand-700">查看</button>
                    <button className="font-semibold text-amber-700">封禁</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
