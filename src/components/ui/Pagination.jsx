/**
 * Pagination — DRF-aware page control.
 *
 * It reads the `count` from the API's `{count, next, previous, results}`
 * envelope rather than tracking pages locally, so the control can never offer a
 * page the backend would answer with 404.
 */

import { Icon } from "./Icon";

const STEP_CLASSES =
  "inline-flex items-center gap-[6px] min-h-4 cursor-pointer rounded-sm border border-line bg-surface px-[12px] text-sm font-medium text-ink-secondary transition-colors duration-150 ease-standard enabled:hover:border-accent enabled:hover:text-accent-hover enabled:active:bg-surface-sunken disabled:cursor-not-allowed disabled:opacity-[0.45]";

const PAGE_BASE =
  "grid min-w-4 h-4 place-items-center rounded-sm border px-[6px] text-sm font-medium text-ink-secondary cursor-pointer tabular-nums transition-colors duration-150 ease-standard";

const PAGE_DEFAULT =
  "border-transparent bg-transparent hover:bg-surface-sunken hover:text-ink active:bg-line";

const PAGE_CURRENT = "border-accent bg-accent text-on-accent";

function buildRange(current, total) {
  const pages = new Set([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);

  const output = [];
  let previous = 0;
  sorted.forEach((page) => {
    if (previous && page - previous > 1) output.push(`gap-${page}`);
    output.push(page);
    previous = page;
  });
  return output;
}

export function Pagination({
  page = 1,
  count = 0,
  pageSize = 10,
  onChange,
  className = "",
  label = "Pagination",
}) {
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / (pageSize || 1)));
  if (totalPages <= 1) return null;

  const go = (next) => {
    const clamped = Math.min(Math.max(next, 1), totalPages);
    if (clamped !== page) onChange?.(clamped);
  };

  return (
    <nav
      className={["mt-4 flex items-center justify-center gap-1", className].filter(Boolean).join(" ")}
      aria-label={label}
    >
      <button
        type="button"
        className={STEP_CLASSES}
        onClick={() => go(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <Icon name="chevron-left" size={18} />
        <span>Previous</span>
      </button>

      <ol className="m-0 flex list-none items-center gap-[6px] p-0">
        {buildRange(page, totalPages).map((entry) =>
          typeof entry === "number" ? (
            <li key={entry}>
              <button
                type="button"
                className={[PAGE_BASE, entry === page ? PAGE_CURRENT : PAGE_DEFAULT].join(" ")}
                onClick={() => go(entry)}
                aria-current={entry === page ? "page" : undefined}
                aria-label={`Page ${entry}`}
              >
                {entry}
              </button>
            </li>
          ) : (
            <li key={entry} className="grid min-w-4 h-4 place-items-center text-ink-muted" aria-hidden="true">
              …
            </li>
          ),
        )}
      </ol>

      <button
        type="button"
        className={STEP_CLASSES}
        onClick={() => go(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <span>Next</span>
        <Icon name="chevron-right" size={18} />
      </button>
    </nav>
  );
}

export default Pagination;
