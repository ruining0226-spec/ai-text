import { CreatePostForm } from "@/components/CreatePostForm";
import { PageHeader } from "@/components/PageHeader";
import { ShieldCheck } from "lucide-react";

export default function CreatePostPage() {
  const rules = ["不要发布硬广、刷屏引流或无关招聘信息。", "不要泄露客户姓名、邮箱、电话、报价单等隐私信息。", "鼓励分享真实开发过程、失败复盘、模板优化和成交经验。", "提问时尽量说明产品、市场、客户阶段和已经尝试的方法。"];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <section>
        <PageHeader title="发布动态" description="分享客户开发、运营复盘、报价经验或外贸问题。" />
        <CreatePostForm />
      </section>
      <div className="hidden lg:block">
        <aside className="rounded-lg border border-line bg-white p-5 shadow-panel">
          <div className="mb-4 flex items-center gap-2 font-semibold text-ink">
            <ShieldCheck className="h-5 w-5 text-trade-600" aria-hidden="true" />
            发布规范
          </div>
          <div className="space-y-3">
            {rules.map((rule) => (
              <div key={rule} className="rounded-md bg-slate-50 p-3 text-sm leading-6 text-slate-700">
                {rule}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
