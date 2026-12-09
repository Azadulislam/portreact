/**
 * CommentThread — the approved comments on a post, plus the submission form.
 *
 * Only approved comments ever reach this component: the endpoint filters them
 * server-side, so there is no client-side approval logic to get wrong (and no
 * `email` field in the payload to accidentally render).
 */

import { useState } from "react";

import { formatDate, initials } from "../../utils/format";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";
import { ErrorState } from "../ui/ErrorState";
import { Pagination } from "../ui/Pagination";
import { SkeletonGroup, Skeleton } from "../ui/Skeleton";
import { CommentForm } from "./CommentForm";

function CommentItem({ comment, onReply }) {
  return (
    <li className="grid gap-2 [grid-template-columns:44px_minmax(0,1fr)]">
      <span
        className="grid size-[44px] place-items-center rounded-full bg-accent-soft font-display text-base font-semibold text-accent"
        aria-hidden="true"
      >
        {initials(comment.name) || "?"}
      </span>

      <div>
        <div className="flex flex-wrap items-baseline gap-[6px]">
          <span className="text-sm font-semibold">
            {comment.website ? (
              <a href={comment.website} target="_blank" rel="noreferrer noopener nofollow">
                {comment.name}
              </a>
            ) : (
              comment.name
            )}
          </span>
          <time className="text-ink-muted text-xs" dateTime={comment.created_at}>
            {formatDate(comment.created_at)}
          </time>
        </div>

        <p className="mt-[6px] whitespace-pre-line text-sm text-ink-secondary">{comment.content}</p>

        <div className="flex gap-1 mt-1">
          <Button variant="link" size="sm" onClick={() => onReply(comment.id)}>
            Reply
          </Button>
        </div>

        {comment.replies?.length > 0 && (
          <ul className="grid gap-2 mt-2 mb-0 ms-0 list-none border-s-2 border-line px-0 pt-0 pb-0 ps-2">
            {comment.replies.map((reply) => (
              <li className="grid gap-2 [grid-template-columns:44px_minmax(0,1fr)]" key={reply.id}>
                <span
                  className="grid size-[44px] place-items-center rounded-full bg-accent-soft font-display text-base font-semibold text-accent"
                  aria-hidden="true"
                >
                  {initials(reply.name) || "?"}
                </span>
                <div>
                  <div className="flex flex-wrap items-baseline gap-[6px]">
                    <span className="text-sm font-semibold">{reply.name}</span>
                    <time className="text-ink-muted text-xs" dateTime={reply.created_at}>
                      {formatDate(reply.created_at)}
                    </time>
                  </div>
                  <p className="mt-[6px] whitespace-pre-line text-sm text-ink-secondary">
                    {reply.content}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

export function CommentThread({
  slug,
  data,
  isLoading,
  isError = false,
  error,
  onRetry,
  page = 1,
  pageSize = 10,
  onPageChange,
}) {
  const [replyTo, setReplyTo] = useState(null);
  const comments = data?.results ?? [];
  const count = data?.count ?? 0;

  return (
    <section className="grid gap-3" aria-labelledby="comments-heading">
      <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
        <div>
          <h2 className="mt-1" id="comments-heading">
            Comments
          </h2>
          <p className="max-w-[68ch] mt-1 text-ink-secondary">
            {count} approved {count === 1 ? "comment" : "comments"}. New comments appear
            once the owner approves them.
          </p>
        </div>
      </div>

      {!replyTo && <CommentForm slug={slug} />}

      {replyTo && (
        <CommentForm slug={slug} parentId={replyTo} onCancel={() => setReplyTo(null)} />
      )}

      {isError ? (
        <ErrorState
          error={error}
          title="The comments could not be loaded"
          onRetry={onRetry}
        />
      ) : isLoading ? (
        <SkeletonGroup label="Loading comments">
          <Skeleton height={72} radius="md" />
          <Skeleton height={72} radius="md" />
        </SkeletonGroup>
      ) : comments.length ? (
        <>
          <ul className="grid gap-3 list-none m-0 p-0">
            {comments.map((comment) => (
              <CommentItem key={comment.id} comment={comment} onReply={setReplyTo} />
            ))}
          </ul>
          <Pagination
            page={page}
            count={count}
            pageSize={pageSize}
            onChange={onPageChange}
            label="Comments pagination"
          />
        </>
      ) : (
        <EmptyState
          compact
          icon="message"
          title="No comments yet"
          description="Be the first to comment — approved comments show up here."
        />
      )}
    </section>
  );
}

export default CommentThread;
