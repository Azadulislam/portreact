/**
 * FormModal — the owner create/edit dialog.
 *
 * Every dashboard form is the same shape: a modal, one DRF error banner, the
 * fields, and a cancel/save pair whose save button is a real submit so Enter
 * works. The form lives in the modal body and the actions in the footer, which
 * is why they are linked by `form` id rather than by nesting the buttons.
 *
 * The empty-and-`required` check runs before the request, so an owner who
 * leaves a mandatory field blank is told immediately and focus lands on the
 * control that needs attention. `noValidate` stays on the form: the message
 * belongs in the same banner as the server's, not in a browser bubble.
 */

import { useId, useState } from "react";

import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";
import {
  REQUIRED_FIELDS_MESSAGE,
  findEmptyRequiredField,
} from "../../utils/validation";

export function FormModal({
  open,
  onClose,
  onSubmit,
  title,
  description,
  children,
  submitLabel = "Save",
  cancelLabel = "Cancel",
  loading = false,
  error = null,
  size = "md",
  headerActions = null,
}) {
  const generated = useId();
  const formId = `resource-form-${generated}`;
  const [requiredError, setRequiredError] = useState("");

  // Closing the dialog must not leave the message behind for the next open.
  function handleClose() {
    setRequiredError("");
    onClose?.();
  }

  function handleSubmit(event) {
    const missing = findEmptyRequiredField(event.currentTarget);
    if (missing) {
      event.preventDefault();
      setRequiredError(REQUIRED_FIELDS_MESSAGE);
      missing.focus();
      return;
    }

    // Cleared first, so a rejected submit shows the server's message alone.
    setRequiredError("");
    onSubmit?.(event);
  }

  const banner = requiredError || error;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={title}
      description={description}
      size={size}
      footer={
        <>
          {headerActions}
          <Button variant="ghost" onClick={handleClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button type="submit" form={formId} loading={loading}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <form id={formId} className="grid gap-2" onSubmit={handleSubmit} noValidate>
        {banner && (
          <p
            className="flex items-start gap-1 rounded-sm border border-transparent bg-danger-soft p-2 text-sm text-danger"
            role="alert"
          >
            {banner}
          </p>
        )}
        {children}
      </form>
    </Modal>
  );
}

export default FormModal;
