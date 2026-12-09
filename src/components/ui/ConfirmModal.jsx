/**
 * ConfirmModal — the destructive-action dialog.
 *
 * A thin, opinionated wrapper over `Modal` so every delete in the app asks the
 * same question in the same way, with a danger-toned confirm button and the
 * pending state disabled while the request is in flight.
 */

import { Button } from "./Button";
import { Modal } from "./Modal";

export function ConfirmModal({
  open,
  onCancel,
  onConfirm,
  title = "Are you sure?",
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  loading = false,
  children,
}) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      description={description}
      size="sm"
      closeOnBackdrop={false}
      footer={
        <>
          <Button variant="ghost" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === "danger" ? "danger" : "primary"}
            onClick={onConfirm}
            loading={loading}
            data-autofocus
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}
    </Modal>
  );
}

export default ConfirmModal;
