import { getSceneTemplate } from "@/data/sceneTemplates";
import {
  getUsageTemplate,
  usageEnglishHints,
  usagePromptHints,
} from "@/data/usageTemplates";
import type { EquipmentKey, GeneratorFormState, PromptSet, WorkflowSelection } from "@/types/generator";

export const equipmentLabels: Record<EquipmentKey, string> = {
  screw: "螺杆空压机",
  pmVsd: "永磁变频空压机",
  system: "空压机系统",
  fullSystem: "空压机 + 储气罐 + 冷干机 + 精密过滤器",
};

const equipmentEnglish: Record<EquipmentKey, string> = {
  screw: "a screw air compressor",
  pmVsd: "a permanent magnet variable-speed screw air compressor",
  system: "a complete compressed air system",
  fullSystem:
    "an air compressor system with an air receiver tank, refrigerated air dryer, and precision filters",
};

const sceneEnglish: Record<WorkflowSelection["scene"], string> = {
  food:
    "a bright, hygienic food processing workshop focused on stable air supply, clean compressed air, and low oil contamination risk",
  laser:
    "a metal fabrication workshop with laser cutting machines, focused on stable pressure, dry compressed air, and continuous production",
  textile:
    "a clean textile production floor focused on continuous compressed air supply, energy efficiency, and low noise",
  spray:
    "a professional coating and spraying workshop focused on dry clean air, stable pressure, and consistent finishing quality",
  electronics:
    "a modern electronics manufacturing area focused on clean compressed air, stable operation, and reliable equipment",
  autoRepair:
    "a professional automotive repair bay focused on pneumatic tools, convenient maintenance, and an orderly working environment",
  packaging:
    "an automated packaging production line focused on continuous production and a stable compressed air source",
  general:
    "a modern industrial plant focused on standardized engineering installation, complete system layout, and real project delivery",
};

const negativePrompt = [
  "cartoon style",
  "sci-fi style",
  "distorted machine",
  "broken pipes",
  "floating pipes",
  "wrong perspective",
  "blurry logo",
  "random text",
  "watermark",
  "unrealistic reflection",
  "toy-like machine",
  "messy composition",
].join(", ");

function hasReferenceImages(
  selection: WorkflowSelection | GeneratorFormState,
): selection is GeneratorFormState {
  return "productImages" in selection && "sceneImages" in selection;
}

export function buildPrompt(selection: WorkflowSelection | GeneratorFormState): PromptSet {
  const scene = getSceneTemplate(selection.scene);
  const usage = getUsageTemplate(selection.usage);
  const equipment = equipmentLabels[selection.equipment];
  const productImageCount = hasReferenceImages(selection) ? selection.productImages.length : 0;
  const sceneImageCount = hasReferenceImages(selection) ? selection.sceneImages.length : 0;
  const productReferenceZh =
    productImageCount > 0
      ? `参考 ${productImageCount} 张产品图，尽量保留空压机外观、颜色、LOGO 位置、控制面板、比例和结构特征。`
      : "如有产品参考图，应优先保留空压机外观、颜色、LOGO 位置、控制面板、比例和结构特征。";
  const sceneReferenceZh =
    sceneImageCount > 0
      ? `参考 ${sceneImageCount} 张场景图中的工厂环境、光线、地面材质、管道、设备布局和工业细节。`
      : "如有场景参考图，应吸收工厂环境、光线、地面材质、管道、设备布局和工业细节。";
  const productReferenceEn =
    productImageCount > 0
      ? `Use the ${productImageCount} product reference image(s) to preserve the compressor appearance, color, logo placement, control panel, proportions, and structure.`
      : "If product reference images are provided, preserve the compressor appearance, color, logo placement, control panel, proportions, and structure.";
  const sceneReferenceEn =
    sceneImageCount > 0
      ? `Use the ${sceneImageCount} scene reference image(s) for the factory environment, lighting, floor material, piping, equipment layout, and industrial details.`
      : "If scene reference images are provided, use them for the factory environment, lighting, floor material, piping, equipment layout, and industrial details.";

  const zh = [
    "真实工业摄影风格。",
    productReferenceZh,
    sceneReferenceZh,
    `画面为${scene.label}中的空压机在现代化工厂中的安装场景，${scene.description}`,
    `主体设备为${equipment}，包含黄色箱式螺杆空压机、储气罐、冷干机、精密过滤器。`,
    "现场有蓝色压缩空气管道、顶部通风管道，设备布局规范，管路连接真实合理。",
    "整体画面干净、专业、真实，具有工程案例感，光线自然，工业现场秩序清晰。",
    usagePromptHints[selection.usage],
    "不要出现乱码文字、水印、错误 LOGO。",
    `图片比例：${selection.aspectRatio}。`,
  ].join(" ");

  const en = [
    "Realistic industrial photography of an installed air compressor setup inside a modern factory.",
    productReferenceEn,
    sceneReferenceEn,
    `The scene is ${sceneEnglish[selection.scene]}.`,
    `Feature ${equipmentEnglish[selection.equipment]} as the main subject, including a yellow box-type screw air compressor, an air receiver tank, a refrigerated air dryer, and precision filters.`,
    "Add blue compressed-air pipelines, overhead ventilation ducts, clean floor space, practical cable and pipe routing, and believable engineering installation details.",
    "The image should look clean, professional, realistic, and like a completed industrial case study, with natural lighting and accurate perspective.",
    usageEnglishHints[selection.usage],
    "No garbled text, no watermark, no incorrect logo.",
    `Aspect ratio: ${selection.aspectRatio}.`,
  ].join(" ");

  return {
    zh,
    en,
    negative: negativePrompt,
  };
}
