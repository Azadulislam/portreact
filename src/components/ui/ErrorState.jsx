/**
 * ErrorState — what a screen shows when a query failed.
 *
 * Renders the message `parseApiError` produced (throttling, network, 404 and
 * permission failures all have their own copy) plus a retry affordance.
 */

import { Button } from "./Button";
import { Icon } from "./Icon";

export function ErrorState({
  error,
  title = "Something went wrong",
  onRetry,
  className = "",
}) {
  const message = error?.message ?? "Please try again in a moment.";

  return (
    <div
      className={`grid justify-items-center gap-1 rounded-sm border border-danger-soft bg-danger-soft px-3 py-4 text-center ${className}`.trim()}
      role="alert"
    >
      <span className="grid place-items-center mb-1 text-danger" aria-hidden="true">
        <Icon name={error?.isNetworkError ? "globe" : "alert"} size={26} />
      </span>
      <h3 className="font-display text-lg text-ink">{title}</h3>
      <p className="max-w-[48ch] mb-2 text-sm text-ink-secondary">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" icon="loader" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export default ErrorState;
