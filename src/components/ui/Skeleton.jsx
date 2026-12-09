/**
 * Skeleton — loading placeholders.
 *
 * Skeletons mirror the shape of the content they replace (a card, a paragraph,
 * a table row) so the layout does not jump when the real data arrives.
 */

const RADIUS = { xs: 4, sm: 6, md: 10, lg: 16, xl: 24, pill: 999 };

export function Skeleton({ width = "100%", height = 16, radius = "sm", className = "", style }) {
  return (
    <span
      className={`block animate-shimmer bg-[linear-gradient(90deg,var(--df-surface-sunken)_0%,var(--df-line)_50%,var(--df-surface-sunken)_100%)] bg-[length:200%_100%] ${className}`.trim()}
      style={{
        width,
        height,
        borderRadius: RADIUS[radius] ?? RADIUS.sm,
        ...style,
      }}
      aria-hidden="true"
    />
  );
}

/** A run of text lines; the last one is short, like real prose. */
export function SkeletonText({ lines = 3, className = "" }) {
  return (
    <span className={`grid gap-1 ${className}`.trim()} aria-hidden="true">
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          width={index === lines - 1 ? "62%" : "100%"}
          height={12}
        />
      ))}
    </span>
  );
}

/**
 * Announce loading to assistive technology once, while the visual placeholders
 * stay silent (they are all `aria-hidden`).
 */
export function SkeletonGroup({ label = "Loading content", children, className = "" }) {
  return (
    <div className={`grid gap-2 ${className}`.trim()} role="status" aria-live="polite">
      <span className="visually-hidden">{label}</span>
      {children}
    </div>
  );
}

export default Skeleton;
