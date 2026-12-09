/**
 * EmptyState — what a screen shows when a query succeeded but returned nothing.
 *
 * Distinct from an error state on purpose: "you have not written a post yet" and
 * "we could not load your posts" need different words and different actions.
 */

import { Icon } from "./Icon";

const EMPTY_BASE =
  "grid justify-items-center gap-1 rounded-sm border border-dashed border-line-strong bg-surface text-center";

const EMPTY_ICON =
  "grid place-items-center mb-1 rounded-full bg-surface-sunken text-ink-muted";

export function EmptyState({
  icon = "folder",
  title,
  description,
  action,
  className = "",
  compact = false,
}) {
  return (
    <div
      className={[
        EMPTY_BASE,
        compact ? "px-2 py-3" : "px-3 py-5",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className={[EMPTY_ICON, compact ? "size-5" : "size-6"].join(" ")} aria-hidden="true">
        <Icon name={icon} size={compact ? 22 : 28} />
      </span>
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      {description && <p className="max-w-[46ch] text-sm text-ink-secondary">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export default EmptyState;
