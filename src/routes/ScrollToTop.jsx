/**
 * ScrollToTop — restores the expected scroll position on navigation.
 *
 * A `PUSH` lands at the top of the new screen; a `POP` (browser back/forward)
 * leaves the position alone so returning to a long list keeps your place.
 */

import { useEffect } from "react";
import { useNavigationType, useLocation } from "react-router-dom";

export function ScrollToTop() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === "POP") return;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, navigationType]);

  return null;
}

export default ScrollToTop;
