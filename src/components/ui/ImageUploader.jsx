/**
 * ImageUploader — a drop zone with a preview and client-side pre-validation.
 *
 * The rules mirror the server-side validators exactly (2 MB, JPG/PNG/WebP), so
 * an oversized or unsupported file is rejected before the request is made. The
 * server still re-validates; this only makes the failure immediate. The server's
 * message is what the field falls back to when it arrives (`error` prop).
 */

import { useEffect, useId, useRef, useState } from "react";

import { UPLOAD_RULES } from "../../utils/constants";
import { Button } from "./Button";
import { Field } from "./Input";
import { Icon } from "./Icon";

function formatBytes(bytes) {
  const mb = bytes / (1024 * 1024);
  return `${mb % 1 === 0 ? mb : mb.toFixed(1)} MB`;
}

const UPLOAD_BASE =
  "grid gap-2 rounded-sm border border-dashed p-2 transition-[border-color,background-color] duration-150 ease-standard";

export function ImageUploader({
  id,
  name = "image",
  label = "Image",
  hint,
  error,
  currentUrl = null,
  accept = UPLOAD_RULES.image.accept,
  maxBytes = UPLOAD_RULES.image.maxBytes,
  onSelect,
  onClear,
  disabled = false,
}) {
  const generated = useId();
  const fieldId = id ?? `upload-${generated}`;
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [localError, setLocalError] = useState("");
  const [dragging, setDragging] = useState(false);

  // Object URLs must be revoked or the blob leaks for the tab's lifetime.
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const allowedTypes = accept.split(",").map((type) => type.trim());

  function validate(file) {
    if (!file) return "Choose a file to upload.";
    if (allowedTypes.length && !allowedTypes.includes(file.type)) {
      return "That file type is not supported. Use a JPG, PNG or WebP image.";
    }
    if (file.size > maxBytes) {
      return `File size must not exceed ${formatBytes(maxBytes)}.`;
    }
    return "";
  }

  function acceptFile(file) {
    const problem = validate(file);
    setLocalError(problem);
    if (problem) return;

    setPreview((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return URL.createObjectURL(file);
    });
    onSelect?.(file);
  }

  function handleInputChange(event) {
    acceptFile(event.target.files?.[0]);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    acceptFile(event.dataTransfer.files?.[0]);
  }

  function clear() {
    setLocalError("");
    setPreview((previous) => {
      if (previous) URL.revokeObjectURL(previous);
      return null;
    });
    if (inputRef.current) inputRef.current.value = "";
    onClear?.();
  }

  const shownUrl = preview ?? currentUrl;
  const message = localError || error;

  return (
    <Field label={label} htmlFor={fieldId} hint={hint ?? UPLOAD_RULES.image.hint} error={message}>
      <div
        className={[
          UPLOAD_BASE,
          dragging ? "border-accent bg-accent-soft" : "border-line-strong bg-surface-sunken",
          disabled ? "pointer-events-none opacity-60" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        {shownUrl ? (
          <img className="w-full max-h-[224px] rounded-sm border border-line bg-surface object-cover" src={shownUrl} alt="" />
        ) : (
          <span
            className="grid h-7 place-items-center rounded-sm border border-dashed border-line bg-surface text-ink-muted"
            aria-hidden="true"
          >
            <Icon name="image" size={26} />
          </span>
        )}

        <div className="flex flex-wrap gap-1">
          <input
            ref={inputRef}
            id={fieldId}
            name={name}
            type="file"
            accept={accept}
            className="visually-hidden"
            onChange={handleInputChange}
            disabled={disabled}
          />
          <Button
            variant="secondary"
            size="sm"
            icon="upload"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            {shownUrl ? "Replace" : "Choose file"}
          </Button>
          {shownUrl && (
            <Button variant="ghost" size="sm" icon="trash" disabled={disabled} onClick={clear}>
              Remove
            </Button>
          )}
        </div>
      </div>
    </Field>
  );
}

export default ImageUploader;
