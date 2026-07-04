"use client";

import {
  DOUBAO_SEEDREAM_LITE_LABEL,
} from "@/components/DoubaoModelSelector";
import type { DoubaoModel, GenerationMode, PromptSet } from "@/types/generator";

type GeneratorSummaryPanelProps = {
  productImageCount: number;
  sceneImageCount: number;
  useApi: boolean;
  doubaoModel: DoubaoModel;
  generationMode: GenerationMode;
  prompt: PromptSet;
};

export default function GeneratorSummaryPanel({
  productImageCount,
  sceneImageCount,
  useApi,
  doubaoModel,
  generationMode,
  prompt,
}: GeneratorSummaryPanelProps) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <h2 className="text-base font-semibold text-ink">当前生成参数</h2>
      <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg border border-line px-3 py-3">
          <div className="font-semibold text-ink">{productImageCount}</div>
          <div className="mt-1 text-xs text-steel">产品图数量</div>
        </div>
        <div className="rounded-lg border border-line px-3 py-3">
          <div className="font-semibold text-ink">{sceneImageCount}</div>
          <div className="mt-1 text-xs text-steel">场景图数量</div>
        </div>
        <div className="rounded-lg border border-line px-3 py-3">
          <div className="font-semibold text-ink">{useApi ? "豆包真实 API" : "Mock 模式"}</div>
          <div className="mt-1 text-xs text-steel">API 模式</div>
        </div>
        <div className="rounded-lg border border-line px-3 py-3">
          <div className="font-semibold text-ink">{DOUBAO_SEEDREAM_LITE_LABEL}</div>
          <div className="mt-1 text-xs text-steel">当前模型</div>
        </div>
        <div className="rounded-lg border border-line px-3 py-3">
          <div className="font-semibold text-ink">{generationMode}</div>
          <div className="mt-1 text-xs text-steel">当前生成模式</div>
        </div>
      </div>
      <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-5 text-steel">
        model id：{doubaoModel}
      </div>

      <div className="mt-4 rounded-lg bg-slate-50 p-3">
        <div className="text-xs font-semibold text-ink">中文 Prompt</div>
        <p className="mt-2 max-h-44 overflow-auto text-xs leading-5 text-steel">{prompt.zh}</p>
      </div>
      <div className="mt-3 rounded-lg bg-slate-50 p-3">
        <div className="text-xs font-semibold text-ink">英文 Prompt</div>
        <p className="mt-2 max-h-44 overflow-auto text-xs leading-5 text-steel">{prompt.en}</p>
      </div>
    </section>
  );
}
