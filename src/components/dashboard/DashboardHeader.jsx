/**
 * DashboardHeader — the title block every dashboard screen opens with, plus
 * the inline feedback slot used after a mutation settles.
 */

export function DashboardHeader({ title, subtitle, actions }) {
  return (
    <header className="mb-3 flex flex-wrap items-end justify-between gap-2">
      <div>
        <h1 className="text-2xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-secondary">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-1">{actions}</div>}
    </header>
  );
}

export default DashboardHeader;
