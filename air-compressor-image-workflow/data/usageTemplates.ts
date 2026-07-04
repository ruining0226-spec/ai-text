import type { OptionItem, UsageKey } from "@/lib/types";

export const usageTemplates: OptionItem<UsageKey>[] = [
  {
    key: "case",
    label: "官网工程案例图",
    description: "画面正式可信，突出安装规范、客户现场与工程案例质感。",
  },
  {
    key: "wechat",
    label: "公众号文章配图",
    description: "信息表达清晰，适合文章首图或正文配图，画面易读耐看。",
  },
  {
    key: "social",
    label: "外贸社媒宣传图",
    description: "更具传播感和国际化工业摄影风格，适合海外社媒展示。",
  },
  {
    key: "detail",
    label: "产品详情页场景图",
    description: "突出产品系统构成、安装环境和关键配套设备，便于电商转化。",
  },
];

export const usagePromptHints: Record<UsageKey, string> = {
  case: "画面需要正式、可信，适合作为官网工程案例图，突出规范安装和项目交付感。",
  wechat: "画面需要清晰、有内容运营配图感，适合公众号文章首图或正文配图。",
  social: "画面需要具有国际化工业宣传质感，构图利落，适合外贸社媒宣传。",
  detail: "画面需要突出设备系统构成和产品细节，适合产品详情页场景展示。",
};

export const usageEnglishHints: Record<UsageKey, string> = {
  case: "The image should feel credible and formal, suitable for an engineering case study on an official website.",
  wechat: "The image should be clear and editorial-friendly, suitable for an industry article illustration.",
  social: "The image should have a polished international industrial marketing look for overseas social media.",
  detail: "The image should clearly show the equipment system and product context for an e-commerce product detail page.",
};

export function getUsageTemplate(key: UsageKey) {
  return usageTemplates.find((item) => item.key === key) ?? usageTemplates[0];
}
