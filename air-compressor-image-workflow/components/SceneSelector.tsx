"use client";

import { sceneTemplates } from "@/data/sceneTemplates";
import type { SceneKey } from "@/lib/types";

type SceneSelectorProps = {
  value: SceneKey;
  onChange: (value: SceneKey) => void;
};

export default function SceneSelector({ value, onChange }: SceneSelectorProps) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <h2 className="text-base font-semibold text-ink">选择行业场景</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {sceneTemplates.map((scene) => {
          const active = scene.key === value;
          return (
            <button
              key={scene.key}
              type="button"
              onClick={() => onChange(scene.key)}
              className={`min-h-28 rounded-lg border p-4 text-left transition ${
                active
                  ? "border-pipe bg-blue-50 shadow-sm"
                  : "border-line bg-white hover:border-slate-400"
              }`}
            >
              <span className="block text-sm font-semibold text-ink">{scene.label}</span>
              <span className="mt-2 block text-sm leading-6 text-steel">{scene.description}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
