"use client";

import { useState } from "react";
import type { HistoryRecord } from "@/lib/types";

type HistoryPanelProps = {
  records: HistoryRecord[];
  onClear: () => void;
};

export default function HistoryPanel({ records, onClear }: HistoryPanelProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <aside className="rounded-lg border border-line bg-white p-5 shadow-panel lg:sticky lg:top-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">最近生成历史</h2>
          <p className="mt-1 text-sm text-steel">localStorage 保存最近 20 条。</p>
        </div>
        {records.length > 0 ? (
          <button type="button" onClick={onClear} className="text-sm font-semibold text-steel">
            清空
          </button>
        ) : null}
      </div>

      <div className="mt-4 grid gap-3">
        {records.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-steel">
            暂无历史记录。
          </div>
        ) : (
          records.map((record) => {
            const expanded = expandedId === record.id;
            return (
              <article key={record.id} className="rounded-lg border border-line">
                <button
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : record.id)}
                  className="w-full p-4 text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-ink">{record.scene}</div>
                      <div className="mt-1 text-xs leading-5 text-steel">
                        {record.usage} · {record.equipment} · {record.count} 张
                      </div>
                    </div>
                    <span className="shrink-0 text-xs text-steel">{record.aspectRatio}</span>
                  </div>
                  <div className="mt-2 text-xs text-steel">
                    {new Date(record.createdAt).toLocaleString("zh-CN")}
                  </div>
                </button>

                {expanded ? (
                  <div className="border-t border-line p-4">
                    <div className="grid grid-cols-4 gap-2">
                      {record.imageUrls.slice(0, 4).map((url, index) => (
                        <img
                          key={`${record.id}-${index}`}
                          src={url}
                          alt={`${record.scene} history ${index + 1}`}
                          className="aspect-square rounded border border-line object-cover"
                        />
                      ))}
                    </div>
                    <div className="mt-3 rounded bg-slate-50 p-3">
                      <div className="text-xs font-semibold text-ink">中文 Prompt</div>
                      <p className="mt-2 line-clamp-6 text-xs leading-5 text-steel">{record.zhPrompt}</p>
                    </div>
                    <div className="mt-3 rounded bg-slate-50 p-3">
                      <div className="text-xs font-semibold text-ink">英文 Prompt</div>
                      <p className="mt-2 line-clamp-6 text-xs leading-5 text-steel">{record.enPrompt}</p>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })
        )}
      </div>
    </aside>
  );
}
