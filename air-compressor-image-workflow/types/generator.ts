export type SceneKey =
  | "food"
  | "laser"
  | "textile"
  | "spray"
  | "electronics"
  | "autoRepair"
  | "packaging"
  | "general";

export type UsageKey = "case" | "wechat" | "social" | "detail";

export type EquipmentKey = "screw" | "pmVsd" | "system" | "fullSystem";

export type AspectRatio = "1:1" | "4:3" | "16:9" | "3:4";

export type GenerateCount = 1 | 3 | 5 | 10;

export type DoubaoModel = "doubao-seedream-5-0-260128";

export type GenerationMode = "mock" | "real" | "mock_fallback";

export type OptionItem<T extends string> = {
  key: T;
  label: string;
  description: string;
};

export type UploadedReferenceImage = {
  id: string;
  name: string;
  url: string;
  file: File;
};

export type ApiSettings = {
  useApi: boolean;
  doubaoModel: DoubaoModel;
};

export type PromptSet = {
  zh: string;
  en: string;
  negative: string;
};

export type WorkflowSelection = {
  scene: SceneKey;
  usage: UsageKey;
  equipment: EquipmentKey;
  aspectRatio: AspectRatio;
  count: GenerateCount;
};

export type GeneratorFormState = WorkflowSelection &
  ApiSettings & {
    productImages: UploadedReferenceImage[];
    sceneImages: UploadedReferenceImage[];
  };

export type GeneratorPayload = {
  useApi: boolean;
  doubaoModel: DoubaoModel;
  scene: SceneKey;
  usage: UsageKey;
  equipment: EquipmentKey;
  aspectRatio: AspectRatio;
  count: GenerateCount;
  productImages: Pick<UploadedReferenceImage, "id" | "name">[];
  sceneImages: Pick<UploadedReferenceImage, "id" | "name">[];
  prompt: PromptSet;
};

export type GeneratedImage = {
  id: string;
  url: string;
};

export type GenerateImagesRequest = {
  useApi: boolean;
  doubaoModel: DoubaoModel;
  promptZh: string;
  promptEn: string;
  negativePrompt: string;
  aspectRatio: AspectRatio;
  generateCount: GenerateCount;
  productImages: UploadedReferenceImage[];
  sceneImages: UploadedReferenceImage[];
};

export type GenerateImagesResponse = {
  mode: GenerationMode;
  model: DoubaoModel | string;
  images: GeneratedImage[];
  errorMessage?: string;
};

export type HistoryRecord = {
  id: string;
  createdAt: string;
  scene: string;
  usage: string;
  equipment: string;
  aspectRatio: AspectRatio;
  count: GenerateCount;
  zhPrompt: string;
  enPrompt: string;
  imageUrls: string[];
};
