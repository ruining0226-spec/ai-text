"use client";

import type { GenerateCount } from "@/lib/types";

const options: GenerateCount[] = [1, 3, 5, 10];

type CountSelectorProps = {
  value: GenerateCount;
  onChange: (value: GenerateCount) => void;
};

export default function CountSelector({ value, onChange }: CountSelectorProps) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <h2 className="text-base font-semibold text-ink">生成数量</h2>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`h-11 rounded-lg border text-sm font-semibold transition ${
              option === value
                ? "border-pipe bg-blue-50 text-ink"
                : "border-line bg-white text-steel hover:border-slate-400"
            }`}
          >
            {option} 张
          </button>
        ))}
      </div>
    </section>
  );
}
