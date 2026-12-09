/**
 * Client-side guards for the dashboard forms.
 *
 * The server stays the source of truth: it re-validates every write and its
 * messages are what the fields render. This only spares the owner a round trip
 * when a control marked `required` is obviously empty, and it reports that
 * through the same form-level banner the server errors use.
 */

export const REQUIRED_FIELDS_MESSAGE =
  "Fill in every required field before saving.";

/**
 * The first empty, enabled control marked `required` inside `formElement`, or
 * `null` when every one of them carries a value.
 *
 * Whitespace counts as empty; a `0` does not, so "Years of experience: 0" and
 * "Display order: 0" stay submittable.
 */
export function findEmptyRequiredField(formElement) {
  if (!formElement) return null;

  for (const control of formElement.querySelectorAll("[required]")) {
    if (control.disabled) continue;
    const value = typeof control.value === "string" ? control.value.trim() : "";
    if (value === "") return control;
  }

  return null;
}
