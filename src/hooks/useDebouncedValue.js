import { useEffect, useState } from "react";

/**
 * Debounce a rapidly changing value (search boxes, filter selects).
 *
 * The debounced value is what goes into the query key, so typing does not fire
 * one request per keystroke while React Query still caches every distinct term.
 */
export function useDebouncedValue(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
