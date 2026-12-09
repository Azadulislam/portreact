/**
 * URL-synchronised filters.
 *
 * Every list screen keeps its filters in the query string, so a filtered view
 * is shareable, survives a reload and works with the browser's back button.
 * Changing any filter other than `page` resets pagination to page 1.
 *
 * `defaults` must be a module-level constant: it is a `useMemo` dependency, and
 * an inline object literal would re-create the filters on every render.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useDebouncedValue } from "./useDebouncedValue";

export function useUrlFilters(defaults = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => {
    const next = { ...defaults };
    searchParams.forEach((value, key) => {
      if (value !== "") next[key] = value;
    });
    return next;
  }, [searchParams, defaults]);

  const setFilter = useCallback(
    (key, value) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          const isEmpty = value === "" || value === null || value === undefined;
          if (isEmpty || String(value) === String(defaults[key] ?? "")) {
            next.delete(key);
          } else {
            next.set(key, String(value));
          }
          if (key !== "page") next.delete("page");
          return next;
        },
        { replace: true },
      );
    },
    [defaults, setSearchParams],
  );

  const resetFilters = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  const page = Number.parseInt(searchParams.get("page") ?? "1", 10) || 1;

  /**
   * The filter set as API parameters: `page` comes from the parsed integer and
   * every empty value is dropped. An empty `?category=` would otherwise reach
   * django-filter as an invalid choice and answer 400.
   */
  const params = useMemo(() => {
    const clean = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (key === "page") return;
      if (value === "" || value === null || value === undefined) return;
      clean[key] = value;
    });
    if (page > 1) clean.page = page;
    return clean;
  }, [filters, page]);

  return { filters, page, params, setFilter, resetFilters, searchParams };
}

/**
 * A debounced search box bound to a URL filter.
 *
 * Three values have to stay in step: the input (immediate), the debounced draft
 * (what actually gets committed) and the URL filter itself, which also changes
 * underneath on a reset, on another filter, on a link and on the back button.
 *
 * The URL→input direction is a state adjustment during render — React's
 * documented derived-state pattern — so a reset refills the box without an
 * extra commit and without a cascading render. The input→URL direction stays an
 * effect, because writing the query string changes an external system, but it
 * only fires once the debounce has settled and the value genuinely differs from
 * the URL. Committing whenever the URL changes as well is what makes a search
 * box fight "Clear filters": the reset empties the URL and the stale term is
 * written straight back before the debounce catches up.
 *
 * @param {string} urlValue the filter's current value in the query string
 * @param {(key: string, value: string) => void} setFilter from `useUrlFilters`
 * @param {string} key the filter (and query-string) key to write
 * @param {number} delay debounce in milliseconds
 * @returns {[string, (value: string) => void]} the input value and its setter
 */
export function useSearchField(urlValue = "", setFilter, key = "search", delay = 350) {
  const [value, setValue] = useState(urlValue);
  const [seenUrlValue, setSeenUrlValue] = useState(urlValue);
  const debounced = useDebouncedValue(value, delay);

  if (seenUrlValue !== urlValue) {
    setSeenUrlValue(urlValue);
    setValue(urlValue);
  }

  useEffect(() => {
    if (debounced !== value) return; // still typing — the timer has not caught up
    if (debounced === urlValue) return; // already in sync (mount, reset, back button)
    setFilter(key, debounced);
  }, [debounced, value, urlValue, setFilter, key]);

  return [value, setValue];
}
