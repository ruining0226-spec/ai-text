import type { OptionItem, SceneKey } from "@/lib/types";

export const sceneTemplates: OptionItem<SceneKey>[] = [
  {
    key: "food",
    label: "食品厂",
    description: "干净明亮的食品加工车间，强调稳定供气、洁净空气和低油风险。",
  },
  {
    key: "laser",
    label: "激光切割厂",
    description: "金属加工车间，强调稳定压力、干燥压缩空气和连续生产。",
  },
  {
    key: "textile",
    label: "纺织厂",
    description: "整洁的大型纺织车间，强调持续供气、节能运行和低噪音。",
  },
  {
    key: "spray",
    label: "喷涂厂",
    description: "规范的喷涂生产环境，强调干燥洁净空气、压力稳定和成品质量。",
  },
  {
    key: "electronics",
    label: "电子厂",
    description: "现代电子制造车间，强调洁净压缩空气、稳定运行和设备可靠性。",
  },
  {
    key: "autoRepair",
    label: "汽修厂",
    description: "专业汽车维修工位，强调气动工具供气、维护便捷和现场秩序。",
  },
  {
    key: "packaging",
    label: "包装厂",
    description: "自动化包装产线旁的空压机系统，强调连续生产和稳定气源。",
  },
  {
    key: "general",
    label: "通用工业厂房",
    description: "现代化工业厂房，强调工程安装规范、系统完整和真实案例感。",
  },
];

export function getSceneTemplate(key: SceneKey) {
  return sceneTemplates.find((item) => item.key === key) ?? sceneTemplates[0];
}
