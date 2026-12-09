const CARD_BASE =
  "flex flex-col overflow-hidden rounded-sm border border-line bg-surface shadow-xs";

const CARD_INTERACTIVE =
  "transition-[transform,box-shadow,border-color] duration-200 ease-standard hover:-translate-y-[2px] hover:border-line-strong hover:shadow-md focus-within:border-accent";

const CARD_FLUSH = "[&>header]:p-0 [&>div]:p-0 [&>footer]:p-0";

/**
 * Card — the surface primitive.
 *
 * `as` lets a card become an `<article>`, `<section>` or `<li>` when the
 * surrounding markup calls for it. `interactive` adds the hover lift used by
 * clickable cards and is only meaningful when the whole card is a link.
 */
export function Card({
  children,
  as: Component = "div",
  interactive = false,
  flush = false,
  className = "",
  ...rest
}) {
  const classes = [
    CARD_BASE,
    interactive ? CARD_INTERACTIVE : "",
    flush ? CARD_FLUSH : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
}

export function CardHeader({ title, description, actions, className = "" }) {
  return (
    <header
      className={`flex items-start justify-between gap-2 border-b border-line p-3 ${className}`.trim()}
    >
      <div>
        {title && <h3 className="font-display text-lg font-semibold leading-snug">{title}</h3>}
        {description && <p className="mt-1 text-sm text-ink-secondary">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
    </header>
  );
}

export function CardBody({ children, className = "" }) {
  return <div className={`flex-1 p-3 ${className}`.trim()}>{children}</div>;
}

export function CardFooter({ children, className = "" }) {
  return (
    <footer
      className={`flex items-center justify-end gap-1 border-t border-line bg-surface-sunken px-3 py-2 ${className}`.trim()}
    >
      {children}
    </footer>
  );
}

export default Card;
