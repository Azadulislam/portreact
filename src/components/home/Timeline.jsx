/**
 * Timeline — employment history and education, which share a shape.
 *
 * `variant` switches the two field sets: experience has company/role/dates,
 * education has institution/degree/years.
 */

import { formatDate, formatMonthLabel } from "../../utils/format";
import { EmptyState } from "../ui/EmptyState";
import { Icon } from "../ui/Icon";

function experiencePeriod(item) {
  const start = formatMonthLabel(item.start_date);
  if (item.is_current) return `${start} — Present`;
  return `${start} — ${formatMonthLabel(item.end_date)}`;
}

function educationPeriod(item) {
  const start = item.start_year ?? "";
  return item.end_year ? `${start} — ${item.end_year}` : `${start} — Present`;
}

export function Timeline({ items = [], variant = "experience" }) {
  if (!items.length) {
    return (
      <EmptyState
        compact
        icon={variant === "education" ? "graduation" : "briefcase"}
        title={variant === "education" ? "No education listed yet" : "No experience listed yet"}
      />
    );
  }

  return (
    <ol className="grid gap-3 list-none m-0 p-0">
      {items.map((item) => (
        <li className="relative border-s border-line ps-3" key={item.id}>
          <span
            className="absolute start-[-7px] top-[6px] size-1 rounded-full bg-accent shadow-[0_0_0_3px_var(--df-canvas)]"
            aria-hidden="true"
          />

          {variant === "experience" ? (
            <>
              <h3 className="font-display text-lg font-semibold">{item.role}</h3>
              <p className="text-ink-secondary text-sm font-medium">
                {item.company_url ? (
                  <a href={item.company_url} target="_blank" rel="noreferrer noopener">
                    {item.company}
                  </a>
                ) : (
                  item.company
                )}
                {item.employment_type_display && ` · ${item.employment_type_display}`}
                {item.location && ` · ${item.location}`}
              </p>
              <p className="mt-1 text-ink-muted text-xs tracking-wide uppercase">
                {experiencePeriod(item)}
              </p>
              {item.description && (
                <p className="max-w-[68ch] mt-1 text-ink-secondary text-sm">{item.description}</p>
              )}
            </>
          ) : (
            <>
              <h3 className="font-display text-lg font-semibold">{item.degree}</h3>
              <p className="text-ink-secondary text-sm font-medium">
                {item.institution}
                {item.field_of_study && ` · ${item.field_of_study}`}
              </p>
              <p className="mt-1 text-ink-muted text-xs tracking-wide uppercase">
                {educationPeriod(item)}
              </p>
              {item.grade && (
                <p className="mt-1 text-ink-muted text-xs tracking-wide uppercase">
                  <Icon name="star" size={14} /> {item.grade}
                </p>
              )}
              {item.description && (
                <p className="max-w-[68ch] mt-1 text-ink-secondary text-sm">{item.description}</p>
              )}
            </>
          )}

          {variant === "experience" && item.is_current && (
            <p className="flex flex-wrap items-center gap-1">
              <span className="inline-flex items-center gap-1 px-1 py-[6px] border border-transparent rounded-sm bg-success-soft text-xs font-semibold leading-none tracking-wide uppercase whitespace-nowrap text-success">
                Current
              </span>
            </p>
          )}
          {variant === "experience" && item.start_date && (
            <time className="visually-hidden" dateTime={item.start_date}>
              {formatDate(item.start_date)}
            </time>
          )}
        </li>
      ))}
    </ol>
  );
}

export default Timeline;
