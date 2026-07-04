"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import AspectRatioSelector from "@/components/AspectRatioSelector";
import CountSelector from "@/components/CountSelector";
import DoubaoModelSelector, {
  DOUBAO_SEEDREAM_LITE_MODEL,
} from "@/components/DoubaoModelSelector";
import EquipmentSelector from "@/components/EquipmentSelector";
import GeneratorSummaryPanel from "@/components/GeneratorSummaryPanel";
import HistoryPanel from "@/components/HistoryPanel";
import ImageResultGrid from "@/components/ImageResultGrid";
import PromptPreview from "@/components/PromptPreview";
import ProductImageUploader from "@/components/ProductImageUploader";
import SceneSelector from "@/components/SceneSelector";
import SceneImageUploader from "@/components/SceneImageUploader";
import UsageSelector from "@/components/UsageSelector";
import { getSceneTemplate } from "@/data/sceneTemplates";
import { getUsageTemplate } from "@/data/usageTemplates";
import { clearHistory, loadHistory, saveHistoryRecord } from "@/lib/historyStorage";
import { generateImages } from "@/lib/imageClient";
import { buildPrompt, equipmentLabels } from "@/lib/promptBuilder";
import type {
  DoubaoModel,
  GeneratedImage,
  GenerateCount,
  GenerationMode,
  GeneratorPayload,
  HistoryRecord,
  UploadedReferenceImage,
  WorkflowSelection,
} from "@/types/generator";

export default function Home() {
  const [selection, setSelection] = useState<WorkflowSelection>({
    scene: "food",
    usage: "case",
    equipment: "fullSystem",
    aspectRatio: "16:9",
    count: 3,
  });
  const [productImages, setProductImages] = useState<UploadedReferenceImage[]>([]);
  const [sceneImages, setSceneImages] = useState<UploadedReferenceImage[]>([]);
  const [useApi, setUseApi] = useState(false);
  const [doubaoModel] = useState<DoubaoModel>(DOUBAO_SEEDREAM_LITE_MODEL);
  const [generationMode, setGenerationMode] = useState<GenerationMode>("mock");
  const [generationModel, setGenerationModel] = useState<string>(DOUBAO_SEEDREAM_LITE_MODEL);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const formState = useMemo(
    () => ({
      ...selection,
      productImages,
      sceneImages,
      useApi,
      doubaoModel,
    }),
    [doubaoModel, productImages, sceneImages, selection, useApi],
  );
  const prompt = useMemo(() => buildPrompt(formState), [formState]);
  const scene = getSceneTemplate(selection.scene);
  const usage = getUsageTemplate(selection.usage);
  const equipmentLabel = equipmentLabels[selection.equipment];

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const updateSelection = useCallback(
    <K extends keyof WorkflowSelection>(key: K, value: WorkflowSelection[K]) => {
      setSelection((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  const buildPayload = useCallback((): GeneratorPayload => {
    return {
      useApi,
      doubaoModel,
      scene: selection.scene,
      usage: selection.usage,
      equipment: selection.equipment,
      aspectRatio: selection.aspectRatio,
      count: selection.count,
      productImages: productImages.map((image) => ({
        id: image.id,
        name: image.name,
      })),
      sceneImages: sceneImages.map((image) => ({
        id: image.id,
        name: image.name,
      })),
      prompt,
    };
  }, [doubaoModel, productImages, prompt, sceneImages, selection, useApi]);

  function handleTestPayload() {
    console.log("测试生成参数 payload", buildPayload());
  }

  async function handleGenerate() {
    setLoading(true);
    setError("");

    try {
      const generated = await generateImages({
        useApi,
        doubaoModel,
        promptZh: prompt.zh,
        promptEn: prompt.en,
        negativePrompt: prompt.negative,
        aspectRatio: selection.aspectRatio,
        generateCount: selection.count,
        productImages,
        sceneImages,
      });
      setGenerationMode(generated.mode);
      setGenerationModel(generated.model);
      setGeneratedImages(generated.images);
      setError(generated.errorMessage ?? "");

      const record: HistoryRecord = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        scene: scene.label,
        usage: usage.label,
        equipment: equipmentLabel,
        aspectRatio: selection.aspectRatio,
        count: selection.count,
        zhPrompt: prompt.zh,
        enPrompt: prompt.en,
        imageUrls: generated.images.map((image) => image.url),
      };
      setHistory(saveHistoryRecord(record));
    } catch (generateError) {
      setGenerationMode("mock");
      setGenerationModel(doubaoModel);
      setError(generateError instanceof Error ? generateError.message : "图片生成失败，请稍后重试。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7fa] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6 rounded-lg border border-line bg-white p-5 shadow-panel">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-normal text-ink sm:text-3xl">
                空压机场景化图片批量生成器
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-steel">
                第一阶段版本：拆分产品图与场景图参考，选择场景、用途、设备、比例和数量，自动生成 Prompt，并用 mock 图片模拟批量生成结果。
              </p>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center text-sm">
              <div className="rounded-lg border border-line px-4 py-3">
                <div className="font-semibold text-ink">{productImages.length}</div>
                <div className="mt-1 text-xs text-steel">产品图</div>
              </div>
              <div className="rounded-lg border border-line px-4 py-3">
                <div className="font-semibold text-ink">{sceneImages.length}</div>
                <div className="mt-1 text-xs text-steel">场景图</div>
              </div>
              <div className="rounded-lg border border-line px-4 py-3">
                <div className="font-semibold text-ink">{selection.count}</div>
                <div className="mt-1 text-xs text-steel">生成数</div>
              </div>
              <div className="rounded-lg border border-line px-4 py-3">
                <div className="font-semibold text-ink">{history.length}</div>
                <div className="mt-1 text-xs text-steel">历史</div>
              </div>
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="grid gap-6">
            <div className="grid gap-6 xl:grid-cols-2">
              <ProductImageUploader images={productImages} onChange={setProductImages} />
              <SceneImageUploader images={sceneImages} onChange={setSceneImages} />
            </div>
            <DoubaoModelSelector
              useApi={useApi}
              doubaoModel={doubaoModel}
              onUseApiChange={setUseApi}
            />
            <SceneSelector value={selection.scene} onChange={(value) => updateSelection("scene", value)} />
            <UsageSelector value={selection.usage} onChange={(value) => updateSelection("usage", value)} />
            <EquipmentSelector
              value={selection.equipment}
              onChange={(value) => updateSelection("equipment", value)}
            />
            <div className="grid gap-6 md:grid-cols-2">
              <AspectRatioSelector
                value={selection.aspectRatio}
                onChange={(value) => updateSelection("aspectRatio", value)}
              />
              <CountSelector
                value={selection.count}
                onChange={(value: GenerateCount) => updateSelection("count", value)}
              />
            </div>
            <PromptPreview prompt={prompt} />

            <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-ink">批量生成</h2>
                  <p className="mt-1 text-sm text-steel">根据 API 设置调用后端接口；未配置或调用失败时自动保留 mock 回退。</p>
                </div>
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={loading}
                  className="h-12 rounded-lg bg-ink px-6 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:bg-slate-400"
                >
                  {loading ? "正在生成..." : "开始批量生成"}
                </button>
                <button
                  type="button"
                  onClick={handleTestPayload}
                  className="h-12 rounded-lg border border-line bg-white px-6 text-sm font-semibold text-ink transition hover:border-slate-400"
                >
                  测试生成参数
                </button>
              </div>
              {error ? (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              ) : null}
            </section>

            <ImageResultGrid
              images={generatedImages}
              mode={generationMode}
              model={generationModel}
              errorMessage={error}
              sceneLabel={scene.label}
              usageLabel={usage.label}
              equipmentLabel={equipmentLabel}
              aspectRatio={selection.aspectRatio}
              loading={loading}
            />
          </div>

          <div className="grid content-start gap-6 lg:sticky lg:top-6">
            <GeneratorSummaryPanel
              productImageCount={productImages.length}
              sceneImageCount={sceneImages.length}
              useApi={useApi}
              doubaoModel={doubaoModel}
              generationMode={generationMode}
              prompt={prompt}
            />
            <HistoryPanel records={history} onClear={() => setHistory(clearHistory())} />
          </div>
        </div>
      </div>
    </main>
  );
}
