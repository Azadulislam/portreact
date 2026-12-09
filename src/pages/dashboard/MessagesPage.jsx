/**
 * MessagesPage (dashboard) — the contact inbox.
 *
 * The list is enough to triage, but opening a message goes through
 * `/contact/<id>/` so the detail view is always the stored record rather than a
 * row that might have gone stale. Marking read is an explicit action: opening a
 * message while triaging must not silently clear the unread badge.
 */

import { useState } from "react";

import { DashboardHeader, DataTable, DeleteAction } from "../../components/dashboard";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Select } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { Skeleton, SkeletonGroup } from "../../components/ui/Skeleton";
import {
  useDocumentTitle,
  useMessage,
  useMessageMutations,
  useMessages,
  useUrlFilters,
} from "../../hooks";
import { PAGE_SIZE } from "../../utils/constants";
import { parseApiError } from "../../utils/errors";
import { formatDateTime } from "../../utils/format";

const FILTER_DEFAULTS = { is_read: "false" };

const READ_OPTIONS = [
  { value: "false", label: "Unread" },
  { value: "true", label: "Read" },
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

export function DashboardMessagesPage() {
  useDocumentTitle("Messages");

  const { filters, page, params, setFilter } = useUrlFilters(FILTER_DEFAULTS);

  const { data, isPending, isError, error, refetch } = useMessages(params);
  const { setRead, remove } = useMessageMutations();

  const [selectedId, setSelectedId] = useState(null);
  const [notice, setNotice] = useState(null);

  const detail = useMessage(selectedId);

  async function toggleRead(id, isRead) {
    setNotice(null);
    try {
      await setRead.mutateAsync({ id, isRead });
      setNotice({
        tone: "success",
        message: isRead ? "Marked as read." : "Marked as unread.",
      });
    } catch (failure) {
      setNotice({ tone: "danger", message: parseApiError(failure).message });
    }
  }

  const columns = [
    {
      key: "from",
      header: "From",
      render: (row) => (
        <span className="grid gap-[6px]">
          <strong>{row.name}</strong>
          <span className="flex flex-wrap items-center gap-[6px] text-xs tracking-wide uppercase text-ink-muted">{row.email}</span>
        </span>
      ),
    },
    { key: "subject", header: "Subject", render: (row) => row.subject },
    { key: "received", header: "Received", render: (row) => formatDateTime(row.created_at) },
    {
      key: "status",
      header: "Status",
      render: (row) =>
        row.is_read ? <Badge tone="neutral" icon>Read</Badge> : <Badge tone="accent" icon>Unread</Badge>,
    },
    {
      key: "actions",
      render: (row) => (
        <>
          <Button variant="ghost" size="sm" icon="eye" onClick={() => setSelectedId(row.id)}>
            Open
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={row.is_read ? "mail" : "check"}
            onClick={() => toggleRead(row.id, !row.is_read)}
            disabled={setRead.isPending}
          >
            {row.is_read ? "Unread" : "Read"}
          </Button>
          <DeleteAction
            label={`Delete the message from ${row.name}`}
            title="Delete this message?"
            description="The message is removed permanently. This cannot be undone."
            onConfirm={() => remove.mutateAsync(row.id)}
            onSuccess={() => setNotice({ tone: "success", message: "Message deleted." })}
            onError={(failure) =>
              setNotice({ tone: "danger", message: parseApiError(failure).message })
            }
          />
        </>
      ),
    },
  ];

  const showingUnread = filters.is_read !== "true";

  return (
    <>
      <DashboardHeader
        title="Messages"
        subtitle="Everything sent through the public contact form."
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
            value={filters.is_read ?? FILTER_DEFAULTS.is_read}
            onChange={(event) => setFilter("is_read", event.target.value)}
            options={READ_OPTIONS}
          />
        </div>
      </div>

      <DataTable
        caption="Messages"
        columns={columns}
        rows={data?.results ?? []}
        isLoading={isPending}
        error={isError ? error : null}
        onRetry={refetch}
        emptyIcon="inbox"
        emptyTitle={showingUnread ? "No unread messages" : "No read messages"}
        emptyDescription={
          showingUnread
            ? "New submissions from the contact form appear here."
            : "Messages you have opened and marked as read appear here."
        }
        page={page}
        count={data?.count ?? 0}
        pageSize={PAGE_SIZE.messages}
        onPageChange={(next) => setFilter("page", next)}
      />

      <Modal
        open={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        title={detail.data?.subject ?? "Message"}
        description={
          detail.data
            ? `${detail.data.name} · ${detail.data.email} · ${formatDateTime(detail.data.created_at)}`
            : undefined
        }
        size="lg"
        footer={
          <>
            {detail.data && (
              <Button
                variant="ghost"
                icon="send"
                href={`mailto:${detail.data.email}?subject=${encodeURIComponent(
                  `Re: ${detail.data.subject}`,
                )}`}
              >
                Reply by email
              </Button>
            )}
            <Button variant="ghost" onClick={() => setSelectedId(null)}>
              Close
            </Button>
          </>
        }
      >
        {detail.isPending ? (
          <SkeletonGroup label="Loading message">
            <span className="grid gap-2">
              <Skeleton height={16} />
              <Skeleton height={16} width="80%" />
              <Skeleton height={16} width="60%" />
            </span>
          </SkeletonGroup>
        ) : detail.isError ? (
          <p className={ALERT_TONES.danger} role="alert">
            {parseApiError(detail.error).message}
          </p>
        ) : (
          <p className="prose">{detail.data?.message}</p>
        )}
      </Modal>
    </>
  );
}

export default DashboardMessagesPage;
