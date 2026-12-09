/**
 * Badge — a small status label.
 *
 * `tone` maps to the semantic status colours in the `styles/index.css` theme,
 * so a "draft" badge and a "danger" badge share one palette instead of
 * ad-hoc hex values.
 */
const VALID_TONES = [
  "neutral",
  "accent",
  "success",
  "warning",
  "danger",
  "info",
  "solid",
];

const BADGE_BASE =
  "inline-flex items-center gap-1 rounded-sm border px-1 py-[6px] text-xs font-semibold uppercase leading-none tracking-wide whitespace-nowrap";

const TONE_CLASSES = {
  neutral: "border-line bg-surface-sunken text-ink-secondary",
  accent: "border-accent-soft-line bg-accent-soft text-accent",
  success: "border-transparent bg-success-soft text-success",
  warning: "border-transparent bg-warning-soft text-warning",
  danger: "border-transparent bg-danger-soft text-danger",
  info: "border-transparent bg-info-soft text-info",
  solid: "border-transparent bg-accent text-on-accent",
};

export function Badge({ children, tone = "neutral", icon, className = "", ...rest }) {
  const safeTone = VALID_TONES.includes(tone) ? tone : "neutral";
  return (
    <span
      className={[BADGE_BASE, TONE_CLASSES[safeTone], className].filter(Boolean).join(" ")}
      {...rest}
    >
      {icon && <span className="size-[6px] rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}

/** Maps a post/comment state to the right tone in one place. */
export function StatusBadge({ status }) {
  const map = {
    PUBLISHED: { tone: "success", label: "Published" },
    DRAFT: { tone: "warning", label: "Draft" },
  };
  const entry = map[status] ?? { tone: "neutral", label: status ?? "Unknown" };
  return <Badge tone={entry.tone} icon>{entry.label}</Badge>;
}

export function ApprovalBadge({ isApproved }) {
  return isApproved ? (
    <Badge tone="success" icon>
      Approved
    </Badge>
  ) : (
    <Badge tone="warning" icon>
      Pending
    </Badge>
  );
}

export default Badge;
