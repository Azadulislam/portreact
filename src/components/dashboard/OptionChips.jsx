/**
 * OptionChips — a multi/single select rendered as toggle chips.
 *
 * Used for the many-to-many fields (a post's tags, a project's tech stack),
 * where a native `<select multiple>` is hard to operate with a keyboard and
 * hard to style. It is a `fieldset`/`legend` group of `aria-pressed` buttons, so
 * the whole control reads correctly to assistive technology, and it accepts the
 * same `error` slot the other field primitives do.
 */

import { Icon } from "../ui/Icon";

export function OptionChips({
  legend,
  hint,
  error,
  options = [],
  value = [],
  onChange,
  disabled = false,
  emptyLabel = "Nothing to choose from yet.",
}) {
  const selected = new Set(value);

  function toggle(optionValue) {
    if (disabled) return;
    const next = new Set(selected);
    if (next.has(optionValue)) next.delete(optionValue);
    else next.add(optionValue);
    onChange?.(Array.from(next));
  }

  return (
    <fieldset className="m-0 grid min-w-0 gap-[6px] border-0 p-0">
      <legend className="inline-flex items-center gap-1 text-sm font-medium text-ink">
        {legend}
      </legend>

      {options.length === 0 ? (
        <p className="text-xs leading-normal text-ink-muted">{emptyLabel}</p>
      ) : (
        <div className="m-0 flex list-none flex-wrap gap-[6px] p-0">
          {options.map((option) => {
            const isSelected = selected.has(option.value);
            const chipClass = [
              "inline-flex items-center gap-[6px] rounded-sm border border-line bg-surface px-1 py-[6px] text-xs font-medium no-underline text-ink-secondary transition-colors duration-150 ease-standard hover:border-accent hover:text-accent-hover active:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-55",
              isSelected ? "border-accent bg-accent-soft text-accent-hover" : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <button
                type="button"
                key={option.value}
                className={chipClass}
                aria-pressed={isSelected}
                onClick={() => toggle(option.value)}
                disabled={disabled}
              >
                {isSelected && <Icon name="check" size={14} />}
                {option.label}
              </button>
            );
          })}
        </div>
      )}

      {error ? (
        <p className="text-xs font-medium leading-normal text-danger" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs leading-normal text-ink-muted">{hint}</p>
      )}
    </fieldset>
  );
}

export default OptionChips;
