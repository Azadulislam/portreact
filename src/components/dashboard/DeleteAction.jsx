/**
 * DeleteAction — the standard destructive affordance.
 *
 * Owns its own confirmation dialog so no page has to remember to ask, and
 * keeps the button in a pending state until the mutation settles.
 */

import { useState } from "react";

import { Icon } from "../ui/Icon";
import { ConfirmModal } from "../ui/ConfirmModal";

export function DeleteAction({
  onConfirm,
  onSuccess,
  onError,
  title = "Delete this item?",
  description = "This cannot be undone.",
  confirmLabel = "Delete",
  label = "Delete",
  variant = "icon",
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleConfirm() {
    setLoading(true);
    try {
      await onConfirm();
      setOpen(false);
      // The caller owns the notice, so a finished delete is announced through
      // the same channel as a refused one.
      onSuccess?.();
    } catch (error) {
      // A refused delete (e.g. a category still in use answers 400) keeps the
      // dialog open and hands the readable message to the caller.
      onError?.(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          className="grid size-[36px] cursor-pointer place-items-center rounded-sm border border-line bg-surface text-ink-secondary transition-colors duration-150 ease-standard hover:border-accent hover:text-accent-hover active:bg-surface-sunken"
          onClick={() => setOpen(true)}
          disabled={disabled}
          aria-label={label}
          title={label}
        >
          <Icon name="trash" size={16} />
        </button>
      ) : (
        <button
          type="button"
          className="inline-flex h-4 cursor-pointer items-center justify-center gap-1 rounded-sm border border-transparent bg-transparent px-1.5 text-sm font-medium leading-none whitespace-nowrap text-ink-secondary select-none transition duration-150 ease-standard hover:bg-surface-sunken hover:text-ink active:translate-y-px active:bg-line disabled:cursor-not-allowed disabled:opacity-55"
          onClick={() => setOpen(true)}
          disabled={disabled}
        >
          <Icon name="trash" size={16} />
          <span className="inline-block">{label}</span>
        </button>
      )}

      <ConfirmModal
        open={open}
        onCancel={() => setOpen(false)}
        onConfirm={handleConfirm}
        title={title}
        description={description}
        confirmLabel={confirmLabel}
        loading={loading}
      />
    </>
  );
}

export default DeleteAction;
