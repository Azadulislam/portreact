/**
 * StatGrid — the metric tiles at the top of the dashboard overview.
 *
 * `columns` is a plain array so the same tile renders a scalar (`value`) or
 * anything richer; nothing here computes statistics, it only displays them.
 */

import { Icon } from "../ui/Icon";

export function StatCard({ label, value, hint, icon, tone = "neutral" }) {
  return (
    <div className="grid gap-[6px] rounded-sm border border-line bg-surface p-3">
      <p className="flex items-center gap-[6px] text-xs font-semibold tracking-wide text-ink-muted uppercase">
        {icon && <Icon name={icon} size={16} />}
        {label}
      </p>
      <p className="font-display text-3xl font-semibold leading-tight tabular-nums">{value}</p>
      {hint && <p className="text-xs text-ink-secondary">{hint}</p>}
      <span className="visually-hidden">{tone}</span>
    </div>
  );
}

export function StatGrid({ items = [] }) {
  return (
    <div className="grid gap-2 [grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr))]">
      {items.map((item) => (
        <StatCard key={item.label} {...item} />
      ))}
    </div>
  );
}

export default StatGrid;
