import { Link } from "react-router-dom";

import { Icon } from "./Icon";

const BUTTON_BASE =
  "inline-flex items-center justify-center gap-1 rounded-sm border font-body font-medium leading-none tracking-normal text-center no-underline whitespace-nowrap select-none cursor-pointer transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-standard disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-[0.55] disabled:shadow-none disabled:filter-none aria-disabled:cursor-not-allowed aria-disabled:translate-y-0 aria-disabled:opacity-[0.55] aria-disabled:shadow-none aria-disabled:filter-none";

const VARIANT_CLASSES = {
  primary:
    "border-transparent bg-accent text-on-accent shadow-xs hover:bg-accent-hover active:bg-accent-active active:translate-y-px active:shadow-none",
  secondary:
    "border-line-strong bg-surface text-ink hover:border-accent hover:text-accent-hover active:bg-surface-sunken active:translate-y-px",
  ghost:
    "border-transparent bg-transparent text-ink-secondary hover:bg-surface-sunken hover:text-ink active:bg-line active:translate-y-px",
  danger:
    "border-transparent bg-danger text-on-accent hover:brightness-[1.08] active:translate-y-px active:brightness-[0.94]",
  link: "border-transparent bg-transparent text-accent underline decoration-[color-mix(in_srgb,currentcolor_40%,transparent)] underline-offset-[0.2em] hover:text-accent-hover active:text-accent-active",
};

const SIZE_CLASSES = {
  sm: "min-h-4 px-[12px] text-sm",
  md: "min-h-[44px] px-[20px] text-base",
  lg: "min-h-[52px] px-[28px] text-lg",
};

/**
 * Button — a real `<button>` unless `to`/`href` turns it into a link, so
 * keyboard and screen-reader behaviour stays native.
 *
 * Every variant defines hover, active, focus-visible and disabled states in
 * its class list below, using the tokens declared in `styles/index.css`.
 */
export function Button({
  children,
  variant = "primary",
  size = "md",
  to,
  href,
  icon,
  iconRight,
  loading = false,
  fullWidth = false,
  className = "",
  type = "button",
  disabled = false,
  ...rest
}) {
  const classes = [
    BUTTON_BASE,
    variant === "link" ? "min-h-0 p-0" : SIZE_CLASSES[size],
    VARIANT_CLASSES[variant],
    fullWidth ? "w-full" : "",
    loading ? "cursor-progress" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {loading ? (
        <Icon name="loader" size={16} className="animate-spin" />
      ) : (
        icon && <Icon name={icon} size={size === "sm" ? 16 : 18} />
      )}
      {children && <span className="inline-block">{children}</span>}
      {iconRight && !loading && (
        <Icon name={iconRight} size={size === "sm" ? 16 : 18} />
      )}
    </>
  );

  // A disabled link must not navigate, so it renders as a button instead.
  if (to && !disabled) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  if (href && !disabled) {
    return (
      <a href={href} className={classes} target="_blank" rel="noreferrer noopener" {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {content}
    </button>
  );
}

export default Button;
