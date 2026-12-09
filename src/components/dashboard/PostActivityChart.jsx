/**
 * PostActivityChart — `posts_per_month` as a CSS bar chart.
 *
 * The endpoint always returns exactly six zero-filled months, so the chart has
 * no gaps to handle. Each bar is labelled for screen readers instead of relying
 * on height alone.
 */

import { formatMonthLabel } from "../../utils/format";

export function PostActivityChart({ data = [], title = "Published posts, last 6 months" }) {
  if (!data.length) return null;

  const max = Math.max(...data.map((entry) => entry.count), 1);

  return (
    <figure className="grid gap-2">
      <figcaption className="mt-1 max-w-[68ch] text-ink-secondary">{title}</figcaption>

      <div
        className="grid min-h-[176px] items-end gap-1 pt-2 [grid-auto-flow:column]"
        role="img"
        aria-label={title}
      >
        {data.map((entry) => {
          const height = Math.round((entry.count / max) * 100);
          return (
            <div className="group grid h-full content-end justify-items-center gap-[6px]" key={entry.month}>
              <span className="text-xs font-semibold tabular-nums">{entry.count}</span>
              <span
                className="h-full min-h-[2px] w-full max-w-[48px] rounded-t-sm bg-accent transition-colors duration-150 ease-standard group-hover:bg-accent-hover"
                style={{ height: `${Math.max(height, 2)}%` }}
              />
              <span className="whitespace-nowrap text-xs text-ink-muted">
                {formatMonthLabel(entry.month)}
              </span>
            </div>
          );
        })}
      </div>
    </figure>
  );
}

export default PostActivityChart;
