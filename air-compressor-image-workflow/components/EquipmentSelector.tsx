"use client";

import { equipmentLabels } from "@/lib/promptBuilder";
import type { EquipmentKey } from "@/lib/types";

const equipmentOptions: EquipmentKey[] = ["screw", "pmVsd", "system", "fullSystem"];

type EquipmentSelectorProps = {
  value: EquipmentKey;
  onChange: (value: EquipmentKey) => void;
};

export default function EquipmentSelector({ value, onChange }: EquipmentSelectorProps) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <h2 className="text-base font-semibold text-ink">选择设备类型</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {equipmentOptions.map((key) => {
          const active = key === value;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              className={`min-h-16 rounded-lg border px-4 py-3 text-left text-sm font-semibold transition ${
                active
                  ? "border-pipe bg-blue-50 text-ink shadow-sm"
                  : "border-line bg-white text-steel hover:border-slate-400"
              }`}
            >
              {equipmentLabels[key]}
            </button>
          );
        })}
      </div>
    </section>
  );
}
