/**
 * ShareControls — the copy-link and native-share affordances for a post.
 *
 * Copying goes through the Clipboard API when the page is on a secure origin
 * and falls back to the legacy `execCommand` path otherwise; both attempts
 * swallow their errors, because a refused clipboard permission is not a failure
 * the reader needs to see. The transient confirmation is exposed through a
 * `role="status"` region so it is announced, and its timer is cleared on
 * unmount so nothing sets state after teardown.
 */

import { useEffect, useState } from "react";

import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

const COPIED_NOTICE_MS = 2000;

function legacyCopy(text) {
  try {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "-1000px";
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(field);
    return copied;
  } catch {
    return false;
  }
}

function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => legacyCopy(text));
  }
  return Promise.resolve(legacyCopy(text));
}

export function ShareControls({ url, title }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = url ?? (typeof window !== "undefined" ? window.location.href : "");
  const canShare = typeof navigator !== "undefined" && Boolean(navigator.share);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), COPIED_NOTICE_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(shareUrl);
    if (ok) setCopied(true);
  };

  const handleShare = async () => {
    try {
      await navigator.share({ title, url: shareUrl });
    } catch {
      // Dismissing the native sheet rejects with AbortError; there is nothing
      // to report to the reader in that case, so no follow-up UI is needed.
    }
  };

  return (
    <div className="flex items-center gap-1">
      <span
        role="status"
        className="inline-flex items-center gap-[6px] text-xs text-ink-muted"
      >
        {copied && (
          <>
            <Icon name="check" size={14} />
            Link copied
          </>
        )}
      </span>
      {canShare && (
        <Button
          variant="ghost"
          size="sm"
          icon="send"
          onClick={handleShare}
          aria-label="Share this post"
        >
          Share
        </Button>
      )}
      <Button
        variant="ghost"
        size="sm"
        icon="link"
        onClick={handleCopy}
        aria-label="Copy link to this post"
      >
        Copy link
      </Button>
    </div>
  );
}

export default ShareControls;
