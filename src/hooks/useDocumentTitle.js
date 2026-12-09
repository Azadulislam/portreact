import { useEffect } from "react";

const SUFFIX = "DevFolio";

/** Set `document.title` for the current screen (SEO / accessibility). */
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${SUFFIX}` : SUFFIX;
  }, [title]);
}
