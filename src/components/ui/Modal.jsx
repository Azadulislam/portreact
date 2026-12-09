/**
 * Modal — an accessible dialog rendered into `document.body`.
 *
 * Behaviour it owns:
 *   * `role="dialog"` + `aria-modal` + a labelled heading;
 *   * Escape closes it;
 *   * focus moves into the panel on open and returns to the trigger on close;
 *   * Tab is trapped inside the panel;
 *   * page scroll is locked while it is open.
 *
 * `closeOnBackdrop` is false for destructive confirmations, where an accidental
 * click outside must not dismiss the dialog silently.
 */

import { useCallback, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

import { Icon } from "./Icon";

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

const MODAL_BASE =
  "relative z-[1] flex w-full flex-col max-h-[calc(100dvh-32px)] overflow-hidden rounded-sm border border-line bg-surface shadow-lg animate-fade-in focus-visible:outline-none max-md:max-h-[calc(100dvh-16px)]";

const MODAL_SIZE_CLASSES = {
  sm: "max-w-[360px]",
  md: "max-w-narrow",
  lg: "max-w-[1072px]",
};

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  closeOnBackdrop = true,
  hideCloseButton = false,
  className = "",
}) {
  const panelRef = useRef(null);
  const triggerRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose?.();
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const nodes = Array.from(panel.querySelectorAll(FOCUSABLE)).filter(
        (node) => node.offsetParent !== null || node === document.activeElement,
      );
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

  // The keydown listener follows `onClose`, which callers hand over as an inline
  // arrow, so it may re-subscribe on every render. It lives apart from the
  // focus/scroll effect below: that one must run only when the dialog opens or
  // closes, never on a re-render, or it would yank focus out of the field the
  // owner is typing in.
  useEffect(() => {
    if (!open) return undefined;
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, handleKeyDown]);

  useEffect(() => {
    if (!open) return undefined;

    triggerRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Focus the first meaningful control, never the backdrop.
    const timer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const target = panel.querySelector("[data-autofocus]") ?? panel;
      target.focus?.();
    }, 0);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[400] grid place-items-center p-2">
      <div
        className="absolute inset-0 bg-overlay animate-fade-in"
        onClick={closeOnBackdrop ? onClose : undefined}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        className={[MODAL_BASE, MODAL_SIZE_CLASSES[size], className].filter(Boolean).join(" ")}
        tabIndex={-1}
      >
        {(title || !hideCloseButton) && (
          <header className="flex items-start justify-between gap-2 border-b border-line p-3">
            <div>
              {title && (
                <h2 className="font-display text-xl font-semibold leading-snug" id={titleId}>
                  {title}
                </h2>
              )}
              {description && (
                <p className="mt-1 text-sm text-ink-secondary" id={descriptionId}>
                  {description}
                </p>
              )}
            </div>
            {!hideCloseButton && (
              <button
                type="button"
                className="grid size-[36px] shrink-0 place-items-center -mt-1 -mr-1 rounded-sm border border-transparent bg-transparent text-ink-secondary cursor-pointer transition-colors duration-150 ease-standard hover:bg-surface-sunken hover:text-ink active:bg-line"
                onClick={onClose}
                aria-label="Close dialog"
              >
                <Icon name="close" size={18} />
              </button>
            )}
          </header>
        )}

        <div className="flex-1 overflow-y-auto p-3">{children}</div>

        {footer && (
          <footer className="flex items-center justify-end gap-1 border-t border-line bg-surface-sunken px-3 py-2">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default Modal;
