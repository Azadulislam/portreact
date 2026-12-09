/**
 * OverviewPage — the owner's landing screen.
 *
 * Every number here comes from the single `/api/dashboard/stats/` payload,
 * which the backend computes with ORM aggregation. This page does no counting
 * of its own: it formats and lays out.
 */

import { Link } from "react-router-dom";

import { DashboardHeader, PostActivityChart, StatGrid } from "../../components/dashboard";
import { ApprovalBadge } from "../../components/ui/Badge";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { ErrorState } from "../../components/ui/ErrorState";
import { Icon } from "../../components/ui/Icon";
import { Skeleton, SkeletonGroup } from "../../components/ui/Skeleton";
import { useDashboardStats, useDocumentTitle } from "../../hooks";
import { formatDateTime, formatNumber } from "../../utils/format";

const BTN_SECONDARY_SM =
  "inline-flex items-center justify-center gap-1 min-h-4 rounded-sm border border-line-strong bg-surface px-[12px] text-sm font-body font-medium leading-none tracking-normal text-center text-ink no-underline whitespace-nowrap select-none cursor-pointer transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-standard hover:border-accent hover:text-accent-hover active:bg-surface-sunken active:translate-y-px";

const BTN_GHOST_SM =
  "inline-flex items-center justify-center gap-1 min-h-4 rounded-sm border border-transparent bg-transparent px-[12px] text-sm font-body font-medium leading-none tracking-normal text-center text-ink-secondary no-underline whitespace-nowrap select-none cursor-pointer transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-standard hover:bg-surface-sunken hover:text-ink active:bg-line active:translate-y-px";

export function OverviewPage() {
  useDocumentTitle("Dashboard");

  const { data, isPending, isError, error, refetch } = useDashboardStats();

  if (isPending) {
    return (
      <>
        <DashboardHeader title="Overview" subtitle="Everything at a glance." />
        <SkeletonGroup label="Loading statistics">
          <div className="grid gap-2 [grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr))]">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} height={112} radius="lg" />
            ))}
          </div>
          <Skeleton height={200} radius="lg" />
        </SkeletonGroup>
      </>
    );
  }

  if (isError) {
    return (
      <>
        <DashboardHeader title="Overview" />
        <ErrorState error={error} title="Statistics could not be loaded" onRetry={refetch} />
      </>
    );
  }

  const stats = [
    {
      label: "Posts",
      value: formatNumber(data.total_posts),
      hint: `${data.published_posts} published · ${data.draft_posts} draft`,
      icon: "file",
    },
    {
      label: "Projects",
      value: formatNumber(data.total_projects),
      icon: "folder",
    },
    {
      label: "Skills",
      value: formatNumber(data.total_skills),
      icon: "star",
    },
    {
      label: "Comments",
      value: formatNumber(data.total_comments),
      hint: data.pending_comments ? `${data.pending_comments} awaiting approval` : "All reviewed",
      icon: "message",
    },
    {
      label: "Likes",
      value: formatNumber(data.total_likes),
      icon: "heart",
    },
    {
      label: "Views",
      value: formatNumber(data.total_views),
      icon: "eye",
    },
    {
      label: "Unread messages",
      value: formatNumber(data.unread_messages),
      icon: "inbox",
    },
  ];

  return (
    <>
      <DashboardHeader
        title="Overview"
        subtitle="Everything at a glance."
        actions={
          <Link className={BTN_SECONDARY_SM} to="/dashboard/posts/new">
            <Icon name="plus" size={16} />
            <span className="inline-block">New post</span>
          </Link>
        }
      />

      <div className="grid gap-3">
        <StatGrid items={stats} />

        <Card>
          <CardHeader title="Publishing activity" />
          <CardBody>
            <PostActivityChart data={data.posts_per_month ?? []} />
          </CardBody>
        </Card>

        <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr))]">
          <Card>
            <CardHeader
              title="Top posts"
              description="Most viewed published articles."
              actions={
                <Link className={BTN_GHOST_SM} to="/dashboard/posts">
                  Manage
                </Link>
              }
            />
            <CardBody>
              {data.top_posts?.length ? (
                <ul className="grid gap-2" role="list">
                  {data.top_posts.map((post) => (
                    <li key={post.slug} className="flex flex-wrap items-center gap-1">
                      <span className="flex-1">
                        <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                      </span>
                      <span className="inline-flex items-center gap-[6px]">
                        <Icon name="eye" size={16} />
                        {formatNumber(post.views)}
                      </span>
                      <span className="inline-flex items-center gap-[6px]">
                        <Icon name="heart" size={16} />
                        {formatNumber(post.likes)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  compact
                  icon="file"
                  title="No published posts yet"
                  description="Publish an article and it will show up here."
                />
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Recent comments"
              description="Latest submissions, approved or not."
              actions={
                <Link className={BTN_GHOST_SM} to="/dashboard/comments">
                  Moderate
                </Link>
              }
            />
            <CardBody>
              {data.recent_comments?.length ? (
                <ul className="grid gap-2" role="list">
                  {data.recent_comments.map((comment) => (
                    <li key={comment.id} className="grid gap-[6px]">
                      <span className="flex flex-wrap items-center gap-1">
                        <strong>{comment.name}</strong>
                        <ApprovalBadge isApproved={comment.is_approved} />
                        <span className="inline-flex items-center gap-[6px]">
                          {formatDateTime(comment.created_at)}
                        </span>
                      </span>
                      <span className="text-sm text-ink-secondary">{comment.content}</span>
                      <Link to={`/blog/${comment.post}`}>{comment.post_title}</Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  compact
                  icon="message"
                  title="No comments yet"
                  description="New submissions land here for review."
                />
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  );
}

export default OverviewPage;
