"use client";

import { usageTemplates } from "@/data/usageTemplates";
import type { UsageKey } from "@/lib/types";

type UsageSelectorProps = {
  value: UsageKey;
  onChange: (value: UsageKey) => void;
};

export default function UsageSelector({ value, onChange }: UsageSelectorProps) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <h2 className="text-base font-semibold text-ink">选择用途</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {usageTemplates.map((usage) => {
          const active = usage.key === value;
          return (
            <button
              key={usage.key}
              type="button"
              onClick={() => onChange(usage.key)}
              className={`min-h-24 rounded-lg border p-4 text-left transition ${
                active
                  ? "border-pipe bg-blue-50 shadow-sm"
                  : "border-line bg-white hover:border-slate-400"
              }`}
            >
              <span className="block text-sm font-semibold text-ink">{usage.label}</span>
              <span className="mt-2 block text-sm leading-6 text-steel">{usage.description}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
