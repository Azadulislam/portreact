/**
 * PostCard — one post in a list or grid.
 *
 * The whole title is the link, so the card is keyboard-navigable without
 * nesting an anchor inside another interactive element.
 */

import { Link } from "react-router-dom";

import { formatDate, readingTimeLabel } from "../../utils/format";
import { Icon } from "../ui/Icon";

const BADGE_BASE =
  "inline-flex items-center gap-1 px-1 py-[6px] border rounded-sm text-xs font-semibold leading-none tracking-wide uppercase whitespace-nowrap";
const BADGE_STATUS = {
  PUBLISHED: "border-transparent bg-success-soft text-success",
  DRAFT: "border-transparent bg-warning-soft text-warning",
};
const BADGE_ACCENT = "border-accent-soft-line bg-accent-soft text-accent";

export function PostCard({ post, showStatus = false }) {
  const published = post.published_at ? formatDate(post.published_at) : "Unpublished";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-line bg-surface transition-[transform,box-shadow,border-color] duration-200 ease-standard hover:-translate-y-[2px] hover:border-line-strong hover:shadow-md focus-within:border-accent">
      <div className="aspect-[16/9] bg-surface-sunken overflow-hidden">
        {post.cover_image ? (
          <img
            className="size-full object-cover transition-transform duration-250 ease-standard group-hover:scale-[1.03]"
            src={post.cover_image}
            alt={post.title}
            loading="lazy"
          />
        ) : (
          <span className="grid place-items-center h-full text-ink-muted" aria-hidden="true">
            <Icon name="file" size={28} />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="flex flex-wrap items-center gap-[6px] text-ink-muted text-xs tracking-wide uppercase">
          {post.category?.name && <span>{post.category.name}</span>}
          {post.category?.name && <span aria-hidden="true">·</span>}
          <time dateTime={post.published_at ?? undefined}>{published}</time>
        </p>

        <h3 className="font-display text-xl font-semibold leading-snug">
          <Link className="text-ink no-underline hover:text-accent-hover active:text-accent-active" to={`/blog/${post.slug}`}>
            {post.title}
          </Link>
        </h3>

        {post.excerpt && <p className="text-ink-secondary text-sm">{post.excerpt}</p>}

        <div className="flex flex-wrap items-center justify-between gap-1 mt-auto pt-2 text-ink-muted text-xs">
          <span>{readingTimeLabel(post.reading_time)}</span>

          <span className="flex items-center gap-1 tabular-nums">
            <span className="inline-flex items-center gap-[6px]">
              <Icon name="eye" size={16} />
              {post.views_count ?? 0}
            </span>
            <span className="inline-flex items-center gap-[6px]">
              <Icon name="heart" size={16} />
              {post.likes_count ?? 0}
            </span>
            <span className="inline-flex items-center gap-[6px]">
              <Icon name="message" size={16} />
              {post.comments_count ?? 0}
            </span>
          </span>
        </div>

        {showStatus && (
          <p className="flex flex-wrap items-center gap-1">
            <span
              className={[
                BADGE_BASE,
                post.status === "PUBLISHED" ? BADGE_STATUS.PUBLISHED : BADGE_STATUS.DRAFT,
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {post.status === "PUBLISHED" ? "Published" : "Draft"}
            </span>
            {post.is_featured && (
              <span className={[BADGE_BASE, BADGE_ACCENT].filter(Boolean).join(" ")}>Featured</span>
            )}
          </p>
        )}
      </div>
    </article>
  );
}

export default PostCard;
