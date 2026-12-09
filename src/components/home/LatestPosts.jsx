/**
 * LatestPosts — the three most recent published posts on the home page.
 *
 * No `status` parameter is sent: omitting it is what keeps the visitor-safe
 * default (published only) in force.
 */

import { usePosts } from "../../hooks";
import { PostCard } from "../blog/PostCard";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";
import { ErrorState } from "../ui/ErrorState";
import { SkeletonGroup, Skeleton } from "../ui/Skeleton";

const QUERY = { ordering: "-published_at" };
const LIMIT = 3;

export function LatestPosts() {
  const { data, isPending, isError, error, refetch } = usePosts(QUERY);
  const posts = (data?.results ?? []).slice(0, LIMIT);

  return (
    <section
      className="py-6 bg-surface-sunken border-y border-line"
      aria-labelledby="latest-posts-heading"
    >
      <div className="mx-auto w-full max-w-default px-3">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
          <div>
            <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">Writing</p>
            <h2 className="mt-1" id="latest-posts-heading">
              Latest from the blog
            </h2>
          </div>
          <Button to="/blog" variant="ghost" iconRight="arrow-right">
            All posts
          </Button>
        </div>

        {isPending ? (
          <SkeletonGroup label="Loading latest posts">
            <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]">
              <Skeleton height={320} radius="lg" />
              <Skeleton height={320} radius="lg" />
              <Skeleton height={320} radius="lg" />
            </div>
          </SkeletonGroup>
        ) : isError ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : posts.length ? (
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="file"
            title="No posts published yet"
            description="Published posts appear here automatically."
          />
        )}
      </div>
    </section>
  );
}

export default LatestPosts;
