/**
 * DRF error normalisation.
 *
 * The backend returns DRF's native shapes and never wraps them, so a single
 * parser has to understand all of them:
 *   { "detail": "…" }                       → a toast / banner
 *   { "field": ["msg"], "other": ["msg"] }  → per-field inline errors
 *   { "non_field_errors": ["msg"] }         → a form-level message
 *   [ "msg" ]                               → a generic list error
 * Status codes that need special copy: 401, 403, 404, 429, 500, network.
 */

export const DEFAULT_ERROR_MESSAGE =
  "Something went wrong. Please try again in a moment.";

export const THROTTLED_MESSAGE = "Too many attempts, please try later.";

export const NON_FIELD_KEY = "_form";

function firstString(value) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    for (const entry of value) {
      const found = firstString(entry);
      if (found) return found;
    }
    return "";
  }
  if (value && typeof value === "object") {
    for (const entry of Object.values(value)) {
      const found = firstString(entry);
      if (found) return found;
    }
  }
  return "";
}

function toMessageList(value) {
  if (Array.isArray(value)) return value.map((entry) => firstString(entry)).filter(Boolean);
  const single = firstString(value);
  return single ? [single] : [];
}

/**
 * @returns {{
 *   status: number|null,
 *   message: string,
 *   fieldErrors: Record<string, string>,
 *   isNetworkError: boolean,
 *   isThrottled: boolean,
 *   isAuthError: boolean,
 *   isNotFound: boolean,
 * }}
 */
export function parseApiError(error) {
  const status = error?.response?.status ?? null;
  const data = error?.response?.data;

  const result = {
    status,
    message: "",
    fieldErrors: {},
    isNetworkError: false,
    isThrottled: status === 429,
    isAuthError: status === 401 || status === 403,
    isNotFound: status === 404,
  };

  if (!error?.response) {
    result.isNetworkError = true;
    result.message = "Cannot reach the server. Check your connection and try again.";
    return result;
  }

  if (status === 429) {
    const detail = firstString(data?.detail);
    result.message = detail || THROTTLED_MESSAGE;
    return result;
  }

  if (Array.isArray(data)) {
    const list = toMessageList(data);
    result.fieldErrors[NON_FIELD_KEY] = list.join(" ");
    result.message = list[0] || DEFAULT_ERROR_MESSAGE;
    return result;
  }

  if (data && typeof data === "object") {
    Object.entries(data).forEach(([key, value]) => {
      const messages = toMessageList(value);
      if (!messages.length) return;
      const target = key === "non_field_errors" ? NON_FIELD_KEY : key;
      result.fieldErrors[target] = messages.join(" ");
    });

    const detail = firstString(data.detail);
    if (detail && !result.fieldErrors[NON_FIELD_KEY]) {
      result.fieldErrors[NON_FIELD_KEY] = detail;
    }
    result.message =
      detail || Object.values(result.fieldErrors)[0] || fallbackMessageFor(status);
    return result;
  }

  result.message = fallbackMessageFor(status);
  return result;
}

function fallbackMessageFor(status) {
  switch (status) {
    case 400:
      return "Please check the highlighted fields.";
    case 401:
      return "Your session has expired. Please log in again.";
    case 403:
      return "You do not have permission to do that.";
    case 404:
      return "We could not find what you were looking for.";
    case 405:
      return "That action is not supported here.";
    case 500:
      return "The server hit an unexpected error. Please try again.";
    default:
      return DEFAULT_ERROR_MESSAGE;
  }
}

export const isNotFoundError = (error) => error?.response?.status === 404;
