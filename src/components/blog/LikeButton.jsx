/**
 * LikeButton — the public like toggle.
 *
 * The count updates optimistically through `useToggleLike` and rolls back if
 * the request fails, so the button never disagrees with the server for longer
 * than one round-trip. The `X-Visitor-Id` header the endpoint requires is
 * attached by the Axios request interceptor, not here.
 */

import { useToggleLike } from "../../hooks";
import { Icon } from "../ui/Icon";

const LIKE_BASE =
  "inline-flex h-4 items-center gap-[6px] rounded-sm border border-line-strong bg-surface px-[12px] text-sm font-medium tabular-nums text-ink-secondary transition-colors duration-150 ease-standard hover:not-disabled:border-danger hover:not-disabled:text-danger active:not-disabled:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60";
const LIKE_ACTIVE = "border-danger bg-danger-soft text-danger";

export function LikeButton({ slug, isLiked = false, likesCount = 0, disabled = false }) {
  const toggle = useToggleLike(slug);

  return (
    <button
      type="button"
      className={[LIKE_BASE, isLiked && LIKE_ACTIVE].filter(Boolean).join(" ")}
      onClick={() => toggle.mutate()}
      disabled={disabled || toggle.isPending}
      aria-pressed={isLiked}
      aria-label={isLiked ? "Remove your like" : "Like this post"}
      title={isLiked ? "Remove your like" : "Like this post"}
    >
      <Icon name="heart" size={16} filled={isLiked} />
      <span>{likesCount}</span>
    </button>
  );
}

export default LikeButton;
