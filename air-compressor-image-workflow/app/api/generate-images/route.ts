import { NextResponse } from "next/server";
import { generateImagesWithDoubao } from "@/lib/doubaoImage";
import type {
  AspectRatio,
  GeneratedImage,
  GenerationMode,
} from "@/types/generator";

type GenerateImagesRouteResponse = {
  mode: GenerationMode;
  model: string;
  images: GeneratedImage[];
  errorMessage?: string;
};

const DEFAULT_DOUBAO_IMAGE_MODEL = "doubao-seedream-5-0-260128";

const ratioSize: Record<AspectRatio, { width: number; height: number }> = {
  "1:1": { width: 900, height: 900 },
  "4:3": { width: 1000, height: 750 },
  "16:9": { width: 1280, height: 720 },
  "3:4": { width: 750, height: 1000 },
};

function readString(formData: FormData, key: string, fallback = "") {
  const value = formData.get(key);
  return typeof value === "string" ? value : fallback;
}

function readBoolean(formData: FormData, key: string) {
  return readString(formData, key) === "true";
}

function readFiles(formData: FormData, key: string) {
  return formData.getAll(key).filter((value): value is File => value instanceof File);
}

function normalizeCount(value: string) {
  const count = Number(value);
  if (!Number.isFinite(count)) {
    return 1;
  }
  return Math.min(Math.max(Math.round(count), 1), 10);
}

function normalizeAspectRatio(value: string): AspectRatio {
  return ["1:1", "4:3", "16:9", "3:4"].includes(value) ? (value as AspectRatio) : "16:9";
}

function svgToDataUrl(svg: string) {
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

function buildMockSvg(index: number, aspectRatio: AspectRatio, promptSnippet: string) {
  const { width, height } = ratioSize[aspectRatio] ?? ratioSize["16:9"];
  const floorY = Math.round(height * 0.72);
  const machineX = Math.round(width * 0.16);
  const machineY = Math.round(height * 0.43);
  const machineW = Math.round(width * 0.28);
  const machineH = Math.round(height * 0.2);
  const tankX = Math.round(width * 0.52);
  const tankY = Math.round(height * 0.33);
  const tankW = Math.round(width * 0.08);
  const tankH = Math.round(height * 0.31);
  const dryerX = Math.round(width * 0.65);
  const dryerY = Math.round(height * 0.45);
  const dryerW = Math.round(width * 0.14);
  const dryerH = Math.round(height * 0.18);

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <linearGradient id="wall" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#f7fafc"/>
          <stop offset="1" stop-color="#dde5ee"/>
        </linearGradient>
        <linearGradient id="floor" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#d3dae2"/>
          <stop offset="1" stop-color="#aeb8c4"/>
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#wall)"/>
      <rect y="${floorY}" width="${width}" height="${height - floorY}" fill="url(#floor)"/>
      <g opacity="0.55" stroke="#c6d0db" stroke-width="2">
        <path d="M0 ${floorY} L${width} ${Math.round(height * 0.56)}"/>
        <path d="M${Math.round(width * 0.12)} 0 L${Math.round(width * 0.08)} ${floorY}"/>
        <path d="M${Math.round(width * 0.88)} 0 L${Math.round(width * 0.94)} ${floorY}"/>
      </g>
      <g fill="none" stroke="#8794a3" stroke-width="${Math.max(6, Math.round(width * 0.008))}" stroke-linecap="round">
        <path d="M${Math.round(width * 0.08)} ${Math.round(height * 0.14)} H${Math.round(width * 0.9)}"/>
        <path d="M${Math.round(width * 0.18)} ${Math.round(height * 0.2)} H${Math.round(width * 0.72)}"/>
      </g>
      <g fill="none" stroke="#2878c7" stroke-width="${Math.max(5, Math.round(width * 0.007))}" stroke-linecap="round" stroke-linejoin="round">
        <path d="M${machineX + machineW} ${machineY + Math.round(machineH * 0.35)} H${tankX} V${tankY + Math.round(tankH * 0.2)}"/>
        <path d="M${tankX + tankW} ${tankY + Math.round(tankH * 0.42)} H${dryerX}"/>
        <path d="M${dryerX + dryerW} ${dryerY + Math.round(dryerH * 0.5)} H${Math.round(width * 0.92)}"/>
      </g>
      <g>
        <rect x="${machineX}" y="${machineY}" width="${machineW}" height="${machineH}" rx="10" fill="#f4b63d" stroke="#8c681e" stroke-width="3"/>
        <rect x="${machineX + Math.round(machineW * 0.08)}" y="${machineY + Math.round(machineH * 0.18)}" width="${Math.round(machineW * 0.32)}" height="${Math.round(machineH * 0.52)}" rx="4" fill="#27313d" opacity="0.9"/>
        <rect x="${machineX + Math.round(machineW * 0.48)}" y="${machineY + Math.round(machineH * 0.2)}" width="${Math.round(machineW * 0.38)}" height="${Math.round(machineH * 0.12)}" rx="3" fill="#fff1b8" opacity="0.8"/>
        <circle cx="${machineX + Math.round(machineW * 0.78)}" cy="${machineY + Math.round(machineH * 0.62)}" r="${Math.round(machineH * 0.11)}" fill="#27313d"/>
      </g>
      <g>
        <rect x="${tankX}" y="${tankY}" width="${tankW}" height="${tankH}" rx="${Math.round(tankW * 0.45)}" fill="#dfe6ed" stroke="#7a8794" stroke-width="3"/>
        <line x1="${tankX + Math.round(tankW * 0.5)}" y1="${tankY + tankH}" x2="${tankX + Math.round(tankW * 0.5)}" y2="${floorY}" stroke="#707b86" stroke-width="4"/>
        <rect x="${dryerX}" y="${dryerY}" width="${dryerW}" height="${dryerH}" rx="8" fill="#eef3f7" stroke="#7a8794" stroke-width="3"/>
        <rect x="${Math.round(width * 0.82)}" y="${dryerY}" width="${Math.round(width * 0.055)}" height="${dryerH}" rx="8" fill="#f7fafc" stroke="#7a8794" stroke-width="3"/>
      </g>
      <g fill="#18202a">
        <text x="${Math.round(width * 0.06)}" y="${Math.round(height * 0.88)}" font-family="Arial, sans-serif" font-size="${Math.max(18, Math.round(width * 0.03))}" font-weight="700">Mock Industrial Case ${index}</text>
        <text x="${Math.round(width * 0.06)}" y="${Math.round(height * 0.93)}" font-family="Arial, sans-serif" font-size="${Math.max(12, Math.round(width * 0.017))}" fill="#5e6c7b">${promptSnippet}</text>
      </g>
    </svg>
  `;
}

async function createMockImages(count: number, aspectRatio: AspectRatio, prompt: string) {
  const snippet = prompt.slice(0, 78) || "Air compressor system";

  await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 1000));

  return Array.from({ length: count }).map((_, index) => ({
    id: crypto.randomUUID(),
    url: svgToDataUrl(buildMockSvg(index + 1, aspectRatio, snippet)),
  }));
}

async function mockResponse(
  mode: GenerateImagesRouteResponse["mode"],
  model: string,
  count: number,
  aspectRatio: AspectRatio,
  prompt: string,
  errorMessage?: string,
) {
  return NextResponse.json<GenerateImagesRouteResponse>({
    mode,
    model,
    images: await createMockImages(count, aspectRatio, prompt),
    errorMessage,
  });
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const useApi = readBoolean(formData, "useApi");
  const doubaoModel = readString(formData, "doubaoModel", DEFAULT_DOUBAO_IMAGE_MODEL);
  const promptZh = readString(formData, "promptZh");
  const promptEn = readString(formData, "promptEn");
  const negativePrompt = readString(formData, "negativePrompt");
  const aspectRatio = normalizeAspectRatio(readString(formData, "aspectRatio"));
  const count = normalizeCount(readString(formData, "generateCount"));
  const productImages = readFiles(formData, "productImages");
  const sceneImages = readFiles(formData, "sceneImages");
  const prompt = [promptEn, promptZh].filter(Boolean).join("\n\n");

  if (!useApi) {
    return mockResponse("mock", doubaoModel, count, aspectRatio, promptEn || promptZh);
  }

  const hasDoubaoConfig =
    Boolean(process.env.DOUBAO_API_KEY) &&
    Boolean(process.env.DOUBAO_IMAGE_MODEL);

  if (!hasDoubaoConfig) {
    return mockResponse(
      "mock_fallback",
      process.env.DOUBAO_IMAGE_MODEL ?? doubaoModel,
      count,
      aspectRatio,
      promptEn || promptZh,
      "未配置 DOUBAO_API_KEY 或 DOUBAO_IMAGE_MODEL，已自动返回 mock_fallback 结果。",
    );
  }

  try {
    const result = await generateImagesWithDoubao({
      prompt,
      negativePrompt,
      productImages,
      sceneImages,
      count,
      aspectRatio,
      doubaoModel,
    });

    return NextResponse.json<GenerateImagesRouteResponse>({
      mode: "real",
      model: result.model,
      images: result.images.map((url) => ({
        id: crypto.randomUUID(),
        url,
      })),
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "豆包图片生成调用失败。";
    return mockResponse(
      "mock_fallback",
      process.env.DOUBAO_IMAGE_MODEL ?? doubaoModel,
      count,
      aspectRatio,
      promptEn || promptZh,
      errorMessage,
    );
  }
}
