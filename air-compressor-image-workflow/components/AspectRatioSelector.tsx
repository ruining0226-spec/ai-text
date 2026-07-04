"use client";

import type { AspectRatio } from "@/lib/types";

const options: AspectRatio[] = ["1:1", "4:3", "16:9", "3:4"];

type AspectRatioSelectorProps = {
  value: AspectRatio;
  onChange: (value: AspectRatio) => void;
};

export default function AspectRatioSelector({ value, onChange }: AspectRatioSelectorProps) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <h2 className="text-base font-semibold text-ink">图片比例</h2>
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
            {option}
          </button>
        ))}
      </div>
    </section>
  );
}
