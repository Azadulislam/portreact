/**
 * PostsPage (dashboard) — every post, drafts included.
 *
 * `?status=all` is what makes drafts visible, and the backend only honours it
 * for the owner. Publishing from this table can be refused (a post needs a
 * category and 100 characters of content to go live), so the refusal is
 * surfaced as the server's own readable message instead of a silent failure.
 */

import { useState } from "react";
import { Link } from "react-router-dom";

import { DashboardHeader, DataTable, DeleteAction } from "../../components/dashboard";
import { Badge, StatusBadge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Icon } from "../../components/ui/Icon";
import { Input, Select } from "../../components/ui/Input";
import {
  useDeletePost,
  useDocumentTitle,
  usePosts,
  useSearchField,
  useUpdatePost,
  useUrlFilters,
} from "../../hooks";
import { PAGE_SIZE } from "../../utils/constants";
import { parseApiError } from "../../utils/errors";
import { formatDate, formatNumber } from "../../utils/format";

const FILTER_DEFAULTS = { search: "", status: "all" };

const STATUS_OPTIONS = [
  { value: "all", label: "All posts" },
  { value: "PUBLISHED", label: "Published" },
  { value: "DRAFT", label: "Drafts" },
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

export function DashboardPostsPage() {
  useDocumentTitle("Posts");

  const { filters, page, params, setFilter, resetFilters } = useUrlFilters(FILTER_DEFAULTS);
  const [search, setSearch] = useSearchField(filters.search ?? "", setFilter);
  const [notice, setNotice] = useState(null);

  const { data, isPending, isError, error, refetch } = usePosts(params);
  const update = useUpdatePost();
  const remove = useDeletePost();

  async function toggleStatus(row) {
    const next = row.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    setNotice(null);
    try {
      await update.mutateAsync({ slug: row.slug, payload: { status: next } });
      setNotice({
        tone: "success",
        message: next === "PUBLISHED" ? `“${row.title}” is published.` : `“${row.title}” moved to drafts.`,
      });
    } catch (failure) {
      setNotice({ tone: "danger", message: parseApiError(failure).message });
    }
  }

  const columns = [
    {
      key: "title",
      header: "Post",
      render: (row) => (
        <span className="grid gap-[6px]">
          <Link to={`/dashboard/posts/${row.slug}/edit`}>{row.title}</Link>
          <span className="flex flex-wrap items-center gap-[6px] text-xs tracking-wide uppercase text-ink-muted">
            <span>/{row.slug}</span>
            {row.is_featured && <Badge tone="accent">Featured</Badge>}
          </span>
        </span>
      ),
    },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
    {
      key: "published",
      header: "Published",
      render: (row) => (row.published_at ? formatDate(row.published_at) : "—"),
    },
    {
      key: "engagement",
      header: "Engagement",
      render: (row) => (
        <span className="flex flex-wrap items-center gap-1">
          <span className="inline-flex items-center gap-[6px]">
            <Icon name="eye" size={16} />
            {formatNumber(row.views_count)}
          </span>
          <span className="inline-flex items-center gap-[6px]">
            <Icon name="heart" size={16} />
            {formatNumber(row.likes_count)}
          </span>
          <span className="inline-flex items-center gap-[6px]">
            <Icon name="message" size={16} />
            {formatNumber(row.comments_count)}
          </span>
        </span>
      ),
    },
    {
      key: "actions",
      render: (row) => (
        <>
          <Button
            to={`/dashboard/posts/${row.slug}/edit`}
            variant="ghost"
            size="sm"
            icon="edit"
            aria-label={`Edit ${row.title}`}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={row.status === "PUBLISHED" ? "eye-off" : "check"}
            onClick={() => toggleStatus(row)}
            disabled={update.isPending}
          >
            {row.status === "PUBLISHED" ? "Unpublish" : "Publish"}
          </Button>
          <DeleteAction
            label={`Delete ${row.title}`}
            title="Delete this post?"
            description="The post and its comments are removed. This cannot be undone."
            onConfirm={() => remove.mutateAsync(row.slug)}
            onSuccess={() => setNotice({ tone: "success", message: "Post deleted." })}
            onError={(failure) => setNotice({ tone: "danger", message: parseApiError(failure).message })}
          />
        </>
      ),
    },
  ];

  const hasFilters = Boolean(filters.search || filters.status !== FILTER_DEFAULTS.status);

  return (
    <>
      <DashboardHeader
        title="Posts"
        subtitle="Create, edit and publish your writing."
        actions={
          <Button to="/dashboard/posts/new" size="sm" icon="plus">
            New post
          </Button>
        }
      />

      {notice && (
        <p className={ALERT_TONES[notice.tone]} role="status">
          {notice.message}
        </p>
      )}

      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div className="flex flex-wrap items-end gap-1 [&>*]:min-w-[176px]">
          <Input
            label="Search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Title or content"
          />
          <Select
            label="Status"
            value={filters.status ?? FILTER_DEFAULTS.status}
            onChange={(event) => setFilter("status", event.target.value)}
            options={STATUS_OPTIONS}
          />
        </div>
        {hasFilters && (
          <Button variant="ghost" size="sm" icon="close" onClick={resetFilters}>
            Clear filters
          </Button>
        )}
      </div>

      <DataTable
        caption="Posts"
        columns={columns}
        rows={data?.results ?? []}
        isLoading={isPending}
        error={isError ? error : null}
        onRetry={refetch}
        emptyIcon="file"
        emptyTitle={hasFilters ? "No posts match those filters" : "No posts yet"}
        emptyDescription={
          hasFilters
            ? "Try a different search term or status."
            : "Write your first article to see it here."
        }
        emptyAction={
          <Button to="/dashboard/posts/new" size="sm" icon="plus">
            New post
          </Button>
        }
        page={page}
        count={data?.count ?? 0}
        pageSize={PAGE_SIZE.posts}
        onPageChange={(next) => setFilter("page", next)}
      />
    </>
  );
}

export default DashboardPostsPage;
