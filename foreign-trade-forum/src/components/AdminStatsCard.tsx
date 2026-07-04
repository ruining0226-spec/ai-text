import type { LucideIcon } from "lucide-react";

export function AdminStatsCard({ label, value, icon: Icon }: { label: string; value: string; icon: LucideIcon }) {
  return (
    <div className="rounded-lg border border-line bg-white p-5 shadow-panel">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted">{label}</span>
        <Icon className="h-5 w-5 text-brand-600" aria-hidden="true" />
      </div>
      <div className="mt-3 text-3xl font-bold text-ink">{value}</div>
    </div>
  );
}
