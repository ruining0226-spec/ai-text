export type ElementKey = "wood" | "fire" | "earth" | "metal" | "water";

export type ElementScore = Record<ElementKey, number>;

export type PersonalityKey =
  | ElementKey
  | "woodFire"
  | "fireEarth"
  | "earthMetal"
  | "metalWater"
  | "waterWood";

export type BirthInput = {
  year: number;
  month: number;
  day: number;
  hourBranch: HourBranch;
};

export type HourBranch =
  | "zi"
  | "chou"
  | "yin"
  | "mao"
  | "chen"
  | "si"
  | "wu"
  | "wei"
  | "shen"
  | "you"
  | "xu"
  | "hai";

export const ELEMENT_LABELS: Record<ElementKey, string> = {
  wood: "木",
  fire: "火",
  earth: "土",
  metal: "金",
  water: "水"
};

export const hourBranches: Array<{ value: HourBranch; label: string; element: ElementKey }> = [
  { value: "zi", label: "子时 23:00-00:59", element: "water" },
  { value: "chou", label: "丑时 01:00-02:59", element: "earth" },
  { value: "yin", label: "寅时 03:00-04:59", element: "wood" },
  { value: "mao", label: "卯时 05:00-06:59", element: "wood" },
  { value: "chen", label: "辰时 07:00-08:59", element: "earth" },
  { value: "si", label: "巳时 09:00-10:59", element: "fire" },
  { value: "wu", label: "午时 11:00-12:59", element: "fire" },
  { value: "wei", label: "未时 13:00-14:59", element: "earth" },
  { value: "shen", label: "申时 15:00-16:59", element: "metal" },
  { value: "you", label: "酉时 17:00-18:59", element: "metal" },
  { value: "xu", label: "戌时 19:00-20:59", element: "earth" },
  { value: "hai", label: "亥时 21:00-22:59", element: "water" }
];

const cycle: ElementKey[] = ["wood", "fire", "earth", "metal", "water"];

const monthElements: ElementKey[] = [
  "earth",
  "wood",
  "wood",
  "earth",
  "fire",
  "fire",
  "earth",
  "metal",
  "metal",
  "earth",
  "water",
  "water"
];

const pairKeys: Partial<Record<`${ElementKey}-${ElementKey}`, PersonalityKey>> = {
  "wood-fire": "woodFire",
  "fire-earth": "fireEarth",
  "earth-metal": "earthMetal",
  "metal-water": "metalWater",
  "water-wood": "waterWood"
};

export function calculateWuxing(input: BirthInput): ElementScore {
  const scores: ElementScore = {
    wood: 10,
    fire: 10,
    earth: 10,
    metal: 10,
    water: 10
  };

  add(scores, cycle[Math.abs(input.year) % cycle.length], 18);
  add(scores, monthElements[Math.max(1, Math.min(12, input.month)) - 1], 22);
  add(scores, cycle[Math.abs(input.day - 1) % cycle.length], 16);

  const hourElement = hourBranches.find((item) => item.value === input.hourBranch)?.element ?? "water";
  add(scores, hourElement, 20);

  const seasonalSupport = getSeasonalSupport(input.month);
  add(scores, seasonalSupport, 10);

  return scores;
}

export function getOrderedElements(scores: ElementScore) {
  return (Object.keys(scores) as ElementKey[])
    .map((element) => ({ element, score: scores[element] }))
    .sort((a, b) => b.score - a.score);
}

export function getPersonalityKey(scores: ElementScore): PersonalityKey {
  const [first, second] = getOrderedElements(scores);
  const forwardPair = pairKeys[`${first.element}-${second.element}`];

  if (forwardPair) {
    return forwardPair;
  }

  return first.element;
}

function add(scores: ElementScore, element: ElementKey, amount: number) {
  scores[element] += amount;
}

function getSeasonalSupport(month: number): ElementKey {
  if (month >= 3 && month <= 4) return "wood";
  if (month >= 5 && month <= 6) return "fire";
  if (month >= 7 && month <= 8) return "earth";
  if (month >= 9 && month <= 10) return "metal";
  return "water";
}
