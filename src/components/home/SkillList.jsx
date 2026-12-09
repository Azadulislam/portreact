/**
 * SkillList — skills grouped by their `category_display`.
 *
 * The backend returns a plain (unpaginated) array and each skill carries both
 * the raw choice and its human label, so grouping needs no enum table here.
 */

import { EmptyState } from "../ui/EmptyState";

export function SkillList({ skills = [], showLevels = true }) {
  if (!skills.length) {
    return (
      <EmptyState
        compact
        icon="star"
        title="No skills published yet"
        description="Skills added in the dashboard appear here."
      />
    );
  }

  const groups = skills.reduce((accumulator, skill) => {
    const key = skill.category_display ?? skill.category ?? "Other";
    accumulator[key] = accumulator[key] ?? [];
    accumulator[key].push(skill);
    return accumulator;
  }, {});

  return (
    <div className="grid gap-3">
      {Object.entries(groups).map(([label, entries]) => (
        <section key={label}>
          <h3 className="mb-2 text-ink-muted text-xs font-semibold tracking-wide uppercase">{label}</h3>
          <ul className="grid list-none gap-2 gap-x-3 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(100%,15rem),1fr))]">
            {entries.map((skill) => (
              <li key={skill.id}>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-sm font-medium">{skill.name}</span>
                  {showLevels && (
                    <span className="text-ink-muted text-xs tabular-nums">{skill.proficiency}%</span>
                  )}
                </div>
                {showLevels && (
                  <div
                    className="mt-[6px] h-[6px] overflow-hidden rounded-full bg-surface-sunken"
                    role="meter"
                    aria-valuenow={skill.proficiency}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${skill.name} proficiency`}
                  >
                    <span
                      className="block h-full rounded-full bg-accent"
                      style={{ width: `${skill.proficiency}%` }}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default SkillList;
