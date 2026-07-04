"use client";

import type { PromptSet } from "@/lib/types";

type PromptPreviewProps = {
  prompt: PromptSet;
};

function PromptBlock({ title, content }: { title: string; content: string }) {
  return (
    <div className="rounded-lg border border-line bg-slate-50 p-4">
      <div className="mb-2 text-sm font-semibold text-ink">{title}</div>
      <p className="whitespace-pre-wrap text-sm leading-6 text-steel">{content}</p>
    </div>
  );
}

export default function PromptPreview({ prompt }: PromptPreviewProps) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <h2 className="text-base font-semibold text-ink">Prompt 预览</h2>
      <div className="mt-4 grid gap-3">
        <PromptBlock title="中文 Prompt" content={prompt.zh} />
        <PromptBlock title="英文 Prompt" content={prompt.en} />
        <PromptBlock title="负面提示词" content={prompt.negative} />
      </div>
    </section>
  );
}
