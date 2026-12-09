/**
 * MobileMenu — the drawer that replaces the desktop nav under 900px.
 *
 * It is a real modal-ish surface: it portals to `document.body`, traps focus
 * between its first and last control, closes on Escape or a backdrop click,
 * locks the page scroll while open and returns focus to the toggle that
 * opened it.
 */

import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { NavLink } from "react-router-dom";

import { Icon } from "../ui/Icon";

const FOCUSABLE =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const DRAWER = "fixed inset-0 z-[300]";
const DRAWER_BACKDROP = "absolute inset-0 bg-overlay animate-fade-in";
const DRAWER_PANEL =
  "absolute inset-y-0 end-0 flex w-[min(22rem,88vw)] flex-col gap-2 overflow-y-auto border-s border-line bg-surface p-2 shadow-lg animate-slide-in";
const DRAWER_HEADER =
  "flex items-center justify-between gap-2 border-b border-line pb-2";
const DRAWER_LINKS = "grid gap-[6px] m-0 list-none p-0";
const DRAWER_LINK =
  "flex min-h-[44px] items-center justify-between gap-1 rounded-sm px-1 text-lg font-medium text-ink no-underline transition-colors duration-150 ease-standard hover:bg-surface-sunken active:bg-line focus-visible:outline-offset-[-2px]";
const DRAWER_LINK_ACTIVE = "text-accent";
const DRAWER_FOOTER = "mt-auto border-t border-line pt-2";
const EYEBROW = "text-xs font-semibold tracking-wide uppercase text-ink-muted";
const ICON_BTN =
  "grid size-[36px] cursor-pointer place-items-center rounded-sm border border-line bg-surface text-ink-secondary transition-colors duration-150 ease-standard hover:border-accent hover:text-accent-hover active:bg-surface-sunken";

export function MobileMenu({ open, onClose, links, footer }) {
  const panelRef = useRef(null);
  const triggerRef = useRef(null);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const nodes = Array.from(panel.querySelectorAll(FOCUSABLE));
      if (!nodes.length) return;

      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (!open) return undefined;

    triggerRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    const timer = window.setTimeout(() => {
      panelRef.current?.querySelector(FOCUSABLE)?.focus?.();
    }, 0);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus?.();
    };
  }, [open, handleKeyDown]);

  if (!open) return null;

  return createPortal(
    <div className={DRAWER}>
      <div className={DRAWER_BACKDROP} onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        className={DRAWER_PANEL}
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
      >
        <div className={DRAWER_HEADER}>
          <span className={EYEBROW}>Menu</span>
          <button
            type="button"
            className={ICON_BTN}
            onClick={onClose}
            aria-label="Close navigation"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <nav aria-label="Mobile">
          <ul className={DRAWER_LINKS}>
            {links.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.end}
                  onClick={onClose}
                  className={({ isActive }) =>
                    [DRAWER_LINK, isActive && DRAWER_LINK_ACTIVE]
                      .filter(Boolean)
                      .join(" ")
                  }
                >
                  {link.icon && <Icon name={link.icon} size={18} />}
                  <span>{link.label}</span>
                  <Icon name="chevron-right" size={16} />
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {footer && <div className={DRAWER_FOOTER}>{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export default MobileMenu;
