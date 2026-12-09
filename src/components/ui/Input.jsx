/**
 * Form primitives: `Field`, `Input`, `Textarea`, `Select`, `Checkbox`.
 *
 * All of them share one accessibility contract:
 *   * the label is always programmatically bound to the control;
 *   * `aria-invalid` is set when a server error is present;
 *   * the hint and the error are wired through `aria-describedby`.
 *
 * Errors come from `parseApiError`, which keys them by the field name the
 * backend used, so a message like `{"end_date": [...]}` lands under the right
 * control with no translation layer (F-13).
 */

import { forwardRef, useId } from "react";

const CONTROL_BASE =
  "w-full min-h-[44px] rounded-sm border bg-surface px-[12px] py-[10px] font-body text-base text-ink transition-[border-color,box-shadow,background-color] duration-150 ease-standard focus-visible:border-accent focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-ink-muted";

const SELECT_CHEVRON =
  "appearance-none cursor-pointer bg-[linear-gradient(45deg,transparent_50%,currentColor_50%),linear-gradient(135deg,currentColor_50%,transparent_50%)] bg-[position:calc(100%-20px)_calc(50%+1px),calc(100%-14px)_calc(50%+1px)] bg-[size:6px_6px] bg-no-repeat pr-5";

const CONTROL_BORDER_DEFAULT = "border-line-strong enabled:hover:border-ink-muted";
const CONTROL_BORDER_INVALID = "border-danger";

function useFieldIds(id, { hint, error }) {
  const generated = useId();
  const fieldId = id ?? `field-${generated}`;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;
  return { fieldId, hintId, errorId, describedBy };
}

export function Field({ label, htmlFor, hint, error, required, children, className = "" }) {
  const hintId = hint && htmlFor ? `${htmlFor}-hint` : undefined;
  const errorId = error && htmlFor ? `${htmlFor}-error` : undefined;

  return (
    <div className={["grid gap-[6px] min-w-0", className].filter(Boolean).join(" ")}>
      {label && (
        <label className="inline-flex items-center gap-1 text-sm font-medium text-ink" htmlFor={htmlFor}>
          {label}
          {required && (
            <span className="text-danger" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs font-medium leading-normal text-danger" id={errorId} role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p className="text-xs leading-normal text-ink-muted" id={hintId}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export const Input = forwardRef(function Input(
  { label, hint, error, id, className = "", required = false, type = "text", ...rest },
  ref,
) {
  const { fieldId, errorId, describedBy } = useFieldIds(id, { hint, error });

  return (
    <Field label={label} htmlFor={fieldId} hint={hint} error={error} required={required}>
      <input
        ref={ref}
        id={fieldId}
        type={type}
        className={[
          CONTROL_BASE,
          "leading-normal",
          error ? CONTROL_BORDER_INVALID : CONTROL_BORDER_DEFAULT,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        aria-errormessage={errorId}
        required={required}
        {...rest}
      />
    </Field>
  );
});

export const Textarea = forwardRef(function Textarea(
  { label, hint, error, id, className = "", required = false, rows = 5, ...rest },
  ref,
) {
  const { fieldId, describedBy, errorId } = useFieldIds(id, { hint, error });

  return (
    <Field label={label} htmlFor={fieldId} hint={hint} error={error} required={required}>
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        className={[
          CONTROL_BASE,
          "min-h-[144px] resize-y leading-relaxed",
          error ? CONTROL_BORDER_INVALID : CONTROL_BORDER_DEFAULT,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        aria-errormessage={errorId}
        required={required}
        {...rest}
      />
    </Field>
  );
});

export const Select = forwardRef(function Select(
  {
    label,
    hint,
    error,
    id,
    className = "",
    required = false,
    options = [],
    placeholder,
    children,
    ...rest
  },
  ref,
) {
  const { fieldId, describedBy, errorId } = useFieldIds(id, { hint, error });

  return (
    <Field label={label} htmlFor={fieldId} hint={hint} error={error} required={required}>
      <select
        ref={ref}
        id={fieldId}
        className={[
          CONTROL_BASE,
          SELECT_CHEVRON,
          "leading-normal",
          error ? CONTROL_BORDER_INVALID : CONTROL_BORDER_DEFAULT,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        aria-errormessage={errorId}
        required={required}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
        {children}
      </select>
    </Field>
  );
});

export function Checkbox({ label, id, hint, error, className = "", ...rest }) {
  const generated = useId();
  const fieldId = id ?? `checkbox-${generated}`;

  return (
    <div className={["flex items-start gap-1", className].filter(Boolean).join(" ")}>
      <input
        type="checkbox"
        id={fieldId}
        className="size-[19px] shrink-0 mt-[2px] cursor-pointer accent-accent disabled:cursor-not-allowed disabled:opacity-[0.55]"
        aria-describedby={hint ? `${fieldId}-hint` : undefined}
        {...rest}
      />
      <div>
        <label className="text-sm font-medium text-ink cursor-pointer" htmlFor={fieldId}>
          {label}
        </label>
        {hint && (
          <p className="text-xs leading-normal text-ink-muted" id={`${fieldId}-hint`}>
            {hint}
          </p>
        )}
        {error && (
          <p className="text-xs font-medium leading-normal text-danger" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export default Input;
