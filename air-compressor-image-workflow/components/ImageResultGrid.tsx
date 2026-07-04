"use client";

import type { AspectRatio, GeneratedImage, GenerationMode } from "@/lib/types";

type ImageResultGridProps = {
  images: GeneratedImage[];
  mode: GenerationMode;
  model: string;
  errorMessage: string;
  sceneLabel: string;
  usageLabel: string;
  equipmentLabel: string;
  aspectRatio: AspectRatio;
  loading: boolean;
};

const ratioClass: Record<AspectRatio, string> = {
  "1:1": "aspect-square",
  "4:3": "aspect-[4/3]",
  "16:9": "aspect-video",
  "3:4": "aspect-[3/4]",
};

export default function ImageResultGrid({
  images,
  mode,
  model,
  errorMessage,
  sceneLabel,
  usageLabel,
  equipmentLabel,
  aspectRatio,
  loading,
}: ImageResultGridProps) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-ink">生成结果</h2>
        <span className="text-sm text-steel">{loading ? "生成中..." : `${images.length} 张`}</span>
      </div>
      <div className="mt-4 grid gap-2 rounded-lg border border-line bg-slate-50 p-4 text-sm text-steel sm:grid-cols-3">
        <div>
          <span className="font-semibold text-ink">mode：</span>
          {mode}
        </div>
        <div className="sm:col-span-2">
          <span className="font-semibold text-ink">model：</span>
          {model || "-"}
        </div>
        {errorMessage ? (
          <div className="sm:col-span-3">
            <span className="font-semibold text-ink">errorMessage：</span>
            {errorMessage}
          </div>
        ) : null}
      </div>

      {mode === "mock_fallback" ? (
        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
          豆包真实 API 调用失败，当前显示的是 Mock 占位图。
        </div>
      ) : null}

      {loading ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-lg border border-line">
              <div className={`${ratioClass[aspectRatio]} animate-pulse bg-slate-200`} />
              <div className="space-y-2 p-4">
                <div className="h-4 w-2/3 rounded bg-slate-200" />
                <div className="h-4 w-1/2 rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      ) : images.length > 0 ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {images.map((image, index) => (
            <article key={image.id} className="overflow-hidden rounded-lg border border-line bg-white">
              <img
                src={image.url}
                alt={`${sceneLabel} mock result ${index + 1}`}
                className={`${ratioClass[aspectRatio]} w-full bg-slate-100 object-cover`}
              />
              <div className="space-y-3 p-4">
                <div className="grid gap-1 text-sm text-steel">
                  <span>场景：{sceneLabel}</span>
                  <span>用途：{usageLabel}</span>
                  <span>设备：{equipmentLabel}</span>
                  <span>比例：{aspectRatio}</span>
                </div>
                <div className="flex gap-2">
                  <a
                    href={image.url}
                    download={`air-compressor-${image.id}.svg`}
                    className="flex h-10 flex-1 items-center justify-center rounded-lg bg-ink px-3 text-sm font-semibold text-white"
                  >
                    下载
                  </a>
                  <button
                    type="button"
                    className="h-10 flex-1 rounded-lg border border-line px-3 text-sm font-semibold text-steel"
                    onClick={() => window.alert("第一阶段已保留入口，后续接入真实重新生成。")}
                  >
                    重新生成
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-4 flex min-h-56 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-sm text-steel">
          选择场景并点击开始批量生成后，mock 图片会显示在这里。
        </div>
      )}
    </section>
  );
}
