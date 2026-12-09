/**
 * PageContainer — the one wrapper every routed screen uses.
 *
 * It owns the page's horizontal measure, its vertical rhythm and the standard
 * header (eyebrow → title → lead → actions) so no page re-invents that markup.
 */

export function PageContainer({
  children,
  eyebrow,
  title,
  lead,
  actions,
  width = "default",
  flush = false,
  className = "",
  headerClassName = "",
}) {
  const widthClass = width === "wide" ? "max-w-wide" : width === "narrow" ? "max-w-narrow" : "";
  const hasHeader = Boolean(eyebrow || title || lead || actions);

  return (
    <div
      className={["mx-auto w-full max-w-default px-3 pt-5 pb-7", widthClass, flush ? "pt-0" : "", className]
        .filter(Boolean)
        .join(" ")}
    >
      {hasHeader && (
        <header className={`flex flex-wrap items-end justify-between gap-2 border-b border-line pb-3 mb-4 ${headerClassName}`.trim()}>
          <div className="max-w-[68ch]">
            {eyebrow && (
              <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">
                {eyebrow}
              </p>
            )}
            {title && <h1 className="mt-1">{title}</h1>}
            {lead && <p className="mt-1 text-lg text-ink-secondary">{lead}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-1">{actions}</div>}
        </header>
      )}
      {children}
    </div>
  );
}

export default PageContainer;
