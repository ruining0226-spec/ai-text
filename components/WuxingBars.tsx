import { ELEMENT_LABELS, type ElementScore } from "@/lib/wuxing";

const BAR_COLORS: Record<keyof ElementScore, string> = {
  wood: "bg-[#3a7965]",
  fire: "bg-[#9b231f]",
  earth: "bg-[#c59a56]",
  metal: "bg-[#d8d2c4]",
  water: "bg-[#405f7a]"
};

type WuxingBarsProps = {
  scores: ElementScore;
};

export function WuxingBars({ scores }: WuxingBarsProps) {
  const total = Object.values(scores).reduce((sum, value) => sum + value, 0);

  return (
    <div className="space-y-4">
      {(Object.keys(ELEMENT_LABELS) as Array<keyof ElementScore>).map((element) => {
        const percentage = Math.round((scores[element] / total) * 100);

        return (
          <div key={element}>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-[#2f271f]">{ELEMENT_LABELS[element]}</span>
              <span className="text-[#9b231f]">{percentage}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-[#2b241c]/10">
              <div className={`h-full rounded-full ${BAR_COLORS[element]}`} style={{ width: `${percentage}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
