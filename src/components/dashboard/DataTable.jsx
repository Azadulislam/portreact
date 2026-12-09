/**
 * DataTable — the list surface shared by every dashboard queue.
 *
 * It owns the four states a table can be in (loading, error, empty, data) and
 * the DRF pagination control, so each dashboard page only declares its columns
 * and its row actions.
 */

import { EmptyState } from "../ui/EmptyState";
import { ErrorState } from "../ui/ErrorState";
import { Pagination } from "../ui/Pagination";
import { Skeleton } from "../ui/Skeleton";

export function DataTable({
  columns = [],
  rows = [],
  rowKey = (row) => row.id,
  caption,
  isLoading = false,
  error = null,
  onRetry,
  emptyIcon = "inbox",
  emptyTitle = "Nothing here yet",
  emptyDescription,
  emptyAction,
  page,
  count,
  pageSize,
  onPageChange,
  actionsHeader = "Actions",
}) {
  if (isLoading) {
    return (
      <div className="grid gap-2" role="status" aria-live="polite">
        <span className="visually-hidden">Loading rows</span>
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} height={44} radius="md" />
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorState error={error} onRetry={onRetry} />;
  }

  if (!rows.length) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <>
      <div className="overflow-x-auto rounded-sm border border-line bg-surface">
        <table className="w-full border-collapse text-sm">
          {caption && <caption className="visually-hidden">{caption}</caption>}
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className="whitespace-nowrap border-b border-line bg-surface-sunken px-2 py-1 text-left align-middle text-xs font-semibold tracking-wide text-ink-secondary uppercase"
                >
                  {column.key === "actions" ? actionsHeader : column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="[&>tr:last-child>td]:border-b-0">
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                className="transition-colors duration-150 ease-standard hover:bg-surface-sunken"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className="border-b border-line px-2 py-1 text-left align-middle"
                  >
                    {column.key === "actions" ? (
                      <div className="flex justify-end gap-[6px]">{column.render(row)}</div>
                    ) : (
                      column.render(row)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {onPageChange && count > pageSize && (
        <Pagination
          page={page}
          count={count}
          pageSize={pageSize}
          onChange={onPageChange}
          label={caption ? `${caption} pagination` : "Table pagination"}
        />
      )}
    </>
  );
}

export default DataTable;
