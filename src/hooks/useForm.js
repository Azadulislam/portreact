/**
 * Controlled-form state for the owner CRUD screens.
 *
 * Server validation is the source of truth: `parseApiError` keys DRF's native
 * field errors by the field name the backend used, so `{"end_date": ["…"]}`
 * lands under the `end_date` control with no translation layer. This hook only
 * owns the client-side half — the values, the per-field messages and the
 * form-level banner.
 */

import { useCallback, useState } from "react";

import { parseApiError } from "../utils/errors";

export function useForm(initialValues = {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  const setValue = useCallback((name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    // Clear the field's error as soon as the owner edits it again.
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }, []);

  /** For `<input onChange={handleChange}>` style bindings. */
  const handleChange = useCallback(
    (event) => {
      const { name, type, value, checked } = event.target;
      setValue(name, type === "checkbox" ? checked : value);
    },
    [setValue],
  );

  /** Replace every value (used when opening the modal in "edit" mode). */
  const reset = useCallback((next = initialValues) => {
    setValues(next);
    setErrors({});
    setFormError("");
  }, [initialValues]);

  const clearErrors = useCallback(() => {
    setErrors({});
    setFormError("");
  }, []);

  /** Feed a rejected mutation in; returns the parsed error for extra handling. */
  const handleError = useCallback((error) => {
    const parsed = parseApiError(error);
    setErrors(parsed.fieldErrors);
    setFormError(parsed.message);
    return parsed;
  }, []);

  return {
    values,
    setValues,
    setValue,
    handleChange,
    errors,
    formError,
    setFormError,
    reset,
    clearErrors,
    handleError,
  };
}

export default useForm;
