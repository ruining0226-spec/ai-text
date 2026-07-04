"use client";

import type { DoubaoModel } from "@/types/generator";

export const DOUBAO_SEEDREAM_LITE_MODEL: DoubaoModel = "doubao-seedream-5-0-260128";
export const DOUBAO_SEEDREAM_LITE_LABEL = "Doubao-Seedream-5.0-lite";

type DoubaoModelSelectorProps = {
  useApi: boolean;
  doubaoModel: DoubaoModel;
  onUseApiChange: (value: boolean) => void;
};

export default function DoubaoModelSelector({
  useApi,
  doubaoModel,
  onUseApiChange,
}: DoubaoModelSelectorProps) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-ink">豆包图片生成设置</h2>
          <p className="mt-1 text-sm leading-6 text-steel">
            关闭时使用 Mock 模式；开启后调用豆包 / 火山方舟图片生成 API。
          </p>
        </div>
        <button
          type="button"
          onClick={() => onUseApiChange(!useApi)}
          className={`h-9 rounded-lg px-4 text-sm font-semibold transition ${
            useApi ? "bg-ink text-white" : "border border-line bg-white text-steel"
          }`}
        >
          {useApi ? "豆包真实 API" : "Mock 模式"}
        </button>
      </div>

      <div className="mt-4 rounded-lg border border-pipe bg-blue-50 p-4">
        <span className="block text-sm font-semibold text-ink">{DOUBAO_SEEDREAM_LITE_LABEL}</span>
        <span className="mt-2 block text-sm leading-5 text-steel">model id：{doubaoModel}</span>
      </div>
    </section>
  );
}
