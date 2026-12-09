/**
 * CommentsPage (dashboard) — comment moderation.
 *
 * The moderation representation is the only place an email address is
 * available (contract §2.9), which is why the owner gets a mailto link here.
 * Content is read-only on this endpoint — the server only accepts `is_approved`
 * — so the actions are approve/unapprove and delete.
 */

import { useState } from "react";
import { Link } from "react-router-dom";

import { DashboardHeader, DataTable, DeleteAction } from "../../components/dashboard";
import { ApprovalBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Select } from "../../components/ui/Input";
import {
  useDocumentTitle,
  useModerationComments,
  useModerationMutation,
  useUrlFilters,
} from "../../hooks";
import { PAGE_SIZE } from "../../utils/constants";
import { parseApiError } from "../../utils/errors";
import { formatDateTime, truncate } from "../../utils/format";

const FILTER_DEFAULTS = { is_approved: "false" };

const APPROVAL_OPTIONS = [
  { value: "false", label: "Pending approval" },
  { value: "true", label: "Approved" },
];

const ALERT_TONES = {
  success:
    "flex items-start gap-1 rounded-sm border border-transparent bg-success-soft p-2 text-sm text-success",
  danger:
    "flex items-start gap-1 rounded-sm border border-transparent bg-danger-soft p-2 text-sm text-danger",
  warning:
    "flex items-start gap-1 rounded-sm border border-transparent bg-warning-soft p-2 text-sm text-warning",
  info: "flex items-start gap-1 rounded-sm border border-transparent bg-info-soft p-2 text-sm text-info",
};

export function DashboardCommentsPage() {
  useDocumentTitle("Comments");

  const { filters, page, params, setFilter } = useUrlFilters(FILTER_DEFAULTS);

  const { data, isPending, isError, error, refetch } = useModerationComments(params);
  const { setApproval, remove } = useModerationMutation();
  const [notice, setNotice] = useState(null);

  async function toggleApproval(row) {
    const nextApproved = !row.is_approved;
    setNotice(null);
    try {
      await setApproval.mutateAsync({ id: row.id, isApproved: nextApproved });
      setNotice({
        tone: "success",
        message: nextApproved
          ? `Comment by ${row.name} is now public.`
          : `Comment by ${row.name} is hidden again.`,
      });
    } catch (failure) {
      setNotice({ tone: "danger", message: parseApiError(failure).message });
    }
  }

  const columns = [
    {
      key: "author",
      header: "Commenter",
      render: (row) => (
        <span className="grid gap-[6px]">
          <strong>{row.name}</strong>
          <a href={`mailto:${row.email}`} className="text-sm text-ink-secondary no-underline hover:text-accent-hover hover:underline active:text-accent-active">
            {row.email}
          </a>
          {row.website && (
            <a
              href={row.website}
              className="text-sm text-ink-secondary no-underline hover:text-accent-hover hover:underline active:text-accent-active"
              target="_blank"
              rel="noreferrer noopener"
            >
              {row.website}
            </a>
          )}
        </span>
      ),
    },
    {
      key: "content",
      header: "Comment",
      render: (row) => (
        <span className="grid gap-[6px]">
          <span>{truncate(row.content, 180)}</span>
          {row.parent && <span className="flex flex-wrap items-center gap-[6px] text-xs tracking-wide uppercase text-ink-muted">Reply to #{row.parent}</span>}
        </span>
      ),
    },
    {
      key: "post",
      header: "Post",
      render: (row) => (
        <Link to={`/blog/${row.post.slug}`}>{truncate(row.post.title, 40)}</Link>
      ),
    },
    {
      key: "received",
      header: "Received",
      render: (row) => formatDateTime(row.created_at),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <ApprovalBadge isApproved={row.is_approved} />,
    },
    {
      key: "actions",
      render: (row) => (
        <>
          <Button
            variant="ghost"
            size="sm"
            icon={row.is_approved ? "eye-off" : "check"}
            onClick={() => toggleApproval(row)}
            disabled={setApproval.isPending}
          >
            {row.is_approved ? "Unapprove" : "Approve"}
          </Button>
          <DeleteAction
            label={`Delete the comment by ${row.name}`}
            title="Delete this comment?"
            description="Replies to it stay, but lose their parent and become top-level comments."
            onConfirm={() => remove.mutateAsync(row.id)}
            onSuccess={() => setNotice({ tone: "success", message: "Comment deleted." })}
            onError={(failure) =>
              setNotice({ tone: "danger", message: parseApiError(failure).message })
            }
          />
        </>
      ),
    },
  ];

  const showingPending = filters.is_approved !== "true";

  return (
    <>
      <DashboardHeader
        title="Comments"
        subtitle="Nothing appears on the site until you approve it."
      />

      {notice && (
        <p className={ALERT_TONES[notice.tone]} role="status">
          {notice.message}
        </p>
      )}

      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div className="flex flex-wrap items-end gap-1 [&>*]:min-w-[176px]">
          <Select
            label="Show"
            value={filters.is_approved ?? FILTER_DEFAULTS.is_approved}
            onChange={(event) => setFilter("is_approved", event.target.value)}
            options={APPROVAL_OPTIONS}
          />
        </div>
      </div>

      <DataTable
        caption="Comments"
        columns={columns}
        rows={data?.results ?? []}
        isLoading={isPending}
        error={isError ? error : null}
        onRetry={refetch}
        emptyIcon="message"
        emptyTitle={showingPending ? "Nothing waiting for approval" : "No approved comments yet"}
        emptyDescription={
          showingPending
            ? "New comments land here the moment a visitor submits one."
            : "Approved comments are visible on the blog."
        }
        page={page}
        count={data?.count ?? 0}
        pageSize={PAGE_SIZE.comments}
        onPageChange={(next) => setFilter("page", next)}
      />
    </>
  );
}

export default DashboardCommentsPage;
