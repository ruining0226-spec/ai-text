import type { GenerateImagesRequest, GenerateImagesResponse } from "@/types/generator";

function appendFiles(formData: FormData, key: string, images: GenerateImagesRequest["productImages"]) {
  images.forEach((image) => {
    formData.append(key, image.file, image.name);
  });
}

export async function generateImages(
  input: GenerateImagesRequest,
): Promise<GenerateImagesResponse> {
  const formData = new FormData();
  formData.append("useApi", String(input.useApi));
  formData.append("doubaoModel", input.doubaoModel);
  formData.append("promptZh", input.promptZh);
  formData.append("promptEn", input.promptEn);
  formData.append("negativePrompt", input.negativePrompt);
  formData.append("aspectRatio", input.aspectRatio);
  formData.append("generateCount", String(input.generateCount));
  appendFiles(formData, "productImages", input.productImages);
  appendFiles(formData, "sceneImages", input.sceneImages);

  const response = await fetch("/api/generate-images", {
    method: "POST",
    body: formData,
  });

  const data = (await response.json()) as GenerateImagesResponse;

  if (!response.ok) {
    throw new Error(data.errorMessage || "图片生成失败，请稍后重试。");
  }

  return data;
}
