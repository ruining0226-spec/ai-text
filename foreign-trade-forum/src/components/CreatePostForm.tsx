import { ImagePlus, Send } from "lucide-react";
import { topics } from "@/data/mock";

export function CreatePostForm() {
  return (
    <form className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <label className="block text-sm font-semibold text-ink" htmlFor="post-title">
        标题
        <input
          id="post-title"
          className="focus-ring mt-2 w-full rounded-md border border-line bg-slate-50 px-3 py-2.5 text-sm"
          placeholder="例如：LinkedIn 主动开发如何提高回复率？"
        />
      </label>
      <label className="mt-4 block text-sm font-semibold text-ink" htmlFor="post-content">
        正文
      </label>
      <textarea
        id="post-content"
        rows={8}
        className="focus-ring mt-3 w-full resize-none rounded-md border border-line bg-slate-50 p-4 text-sm leading-6"
        placeholder="例如：今天用 Google 搜到了 40 个进口商，筛选后发现..."
      />
      <div className="mt-4">
        <div className="mb-2 text-sm font-semibold text-ink">选择话题</div>
        <div className="flex flex-wrap gap-2">
          {topics.slice(0, 12).map((topic) => (
            <label key={topic.id} className="cursor-pointer">
              <input type="checkbox" className="peer sr-only" />
              <span className="block rounded-md border border-line px-3 py-2 text-sm text-slate-700 peer-checked:border-brand-600 peer-checked:bg-brand-50 peer-checked:text-brand-700">
                #{topic.name}
              </span>
            </label>
          ))}
        </div>
      </div>
      <div className="mt-5 rounded-lg border border-dashed border-line bg-slate-50 p-6 text-center">
        <ImagePlus className="mx-auto h-8 w-8 text-muted" aria-hidden="true" />
        <div className="mt-3 text-sm font-semibold text-ink">图片上传区域</div>
        <p className="mt-1 text-sm text-muted">静态样式占位，后续可接入 Supabase Storage。</p>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <button
          type="button"
          className="focus-ring inline-flex items-center gap-2 rounded-md border border-line px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
          添加图片
        </button>
        <button
          type="submit"
          className="focus-ring inline-flex items-center gap-2 rounded-md bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          发布动态
        </button>
      </div>
    </form>
  );
}
