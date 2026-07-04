type GenerateImagesWithDoubaoInput = {
  prompt: string;
  negativePrompt?: string;
  productImages: File[];
  sceneImages: File[];
  count: number;
  aspectRatio: string;
  doubaoModel?: string;
};

type GenerateImagesWithDoubaoOutput = {
  images: string[];
  model: string;
};

type ReferenceImagePayload = {
  name: string;
  type: string;
  data: string;
  role: "product" | "scene";
};

function aspectRatioToSize(aspectRatio: string) {
  const sizes: Record<string, string> = {
    "1:1": "1024x1024",
    "4:3": "1024x768",
    "16:9": "1280x720",
    "3:4": "768x1024",
  };

  return sizes[aspectRatio] ?? sizes["16:9"];
}

async function fileToBase64(file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());
  return buffer.toString("base64");
}

async function buildReferencePayload(files: File[], role: ReferenceImagePayload["role"]) {
  return Promise.all(
    files.map(async (file) => ({
      name: file.name,
      type: file.type,
      data: await fileToBase64(file),
      role,
    })),
  );
}

function extractImageUrls(data: unknown): string[] {
  if (!data || typeof data !== "object") {
    return [];
  }

  const record = data as Record<string, unknown>;
  const dataList = Array.isArray(record.data) ? record.data : [];
  const imageList = Array.isArray(record.images) ? record.images : [];

  const fromData = dataList
    .map((item) => {
      if (!item || typeof item !== "object") {
        return "";
      }
      const image = item as Record<string, unknown>;
      if (typeof image.url === "string") {
        return image.url;
      }
      if (typeof image.b64_json === "string") {
        return `data:image/png;base64,${image.b64_json}`;
      }
      return "";
    })
    .filter(Boolean);

  const fromImages = imageList
    .map((item) => {
      if (typeof item === "string") {
        return item;
      }
      if (!item || typeof item !== "object") {
        return "";
      }
      const image = item as Record<string, unknown>;
      return typeof image.url === "string" ? image.url : "";
    })
    .filter(Boolean);

  return [...fromData, ...fromImages];
}

export async function generateImagesWithDoubao({
  prompt,
  negativePrompt,
  productImages,
  sceneImages,
  count,
  aspectRatio,
  doubaoModel,
}: GenerateImagesWithDoubaoInput): Promise<GenerateImagesWithDoubaoOutput> {
  const apiKey = process.env.DOUBAO_API_KEY;
  const baseUrl = process.env.DOUBAO_BASE_URL ?? "https://ark.cn-beijing.volces.com/api/v3";
  const model = process.env.DOUBAO_IMAGE_MODEL;

  if (!apiKey || !model) {
    throw new Error("豆包图片生成环境变量未配置完整。");
  }

  const productReferences = await buildReferencePayload(productImages, "product");
  const sceneReferences = await buildReferencePayload(sceneImages, "scene");

  const endpoint = `${baseUrl.replace(/\/$/, "")}/images/generations`;
  const finalModel = doubaoModel === model ? doubaoModel : model;

  console.log("Doubao image model:", finalModel);

  const payload = {
    model: finalModel,
    prompt,
    negative_prompt: negativePrompt,
    n: count,
    size: aspectRatioToSize(aspectRatio),
    response_format: "url",
    references: [...productReferences, ...sceneReferences],
  };

  /*
   * TODO: Confirm this payload with the current Volcengine Ark Seedream image
   * generation API used by your account. Some Seedream endpoints may require
   * different field names for reference images, response format, or endpoint
   * path. This wrapper keeps those details isolated from route.ts.
   */
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `豆包图片生成请求失败：${response.status}`);
  }

  const data = await response.json();
  const images = extractImageUrls(data);

  if (images.length === 0) {
    throw new Error("豆包接口未返回可用图片 URL。");
  }

  return { images, model: finalModel };
}
