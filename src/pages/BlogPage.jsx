/**
 * BlogPage — the filterable, paginated post index.
 *
 * Filters live in the URL, so a filtered view is shareable and survives a
 * reload; `useUrlFilters` hands React Query an already-cleaned param object, so
 * "no category" is the absence of `?category=` rather than an empty value that
 * django-filter would reject with a 400.
 */

import { BlogFilters } from "../components/blog/BlogFilters";
import { PostCard } from "../components/blog/PostCard";
import { PageContainer } from "../components/layout/PageContainer";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { Pagination } from "../components/ui/Pagination";
import { Skeleton, SkeletonGroup } from "../components/ui/Skeleton";
import { useCategories, useDocumentTitle, usePosts, useTags, useUrlFilters } from "../hooks";
import { PAGE_SIZE, POST_ORDERINGS } from "../utils/constants";

/** Module-level so it stays referentially stable for `useUrlFilters`. */
const FILTER_DEFAULTS = {
  search: "",
  category: "",
  tag: "",
  ordering: POST_ORDERINGS[0].value,
};

export function BlogPage() {
  useDocumentTitle("Blog");

  const { filters, page, params, setFilter, resetFilters } = useUrlFilters(FILTER_DEFAULTS);
  const { data, isPending, isError, error, refetch } = usePosts(params);
  const categories = useCategories();
  const tags = useTags();

  const posts = data?.results ?? [];
  const hasFilters = Boolean(filters.search || filters.category || filters.tag);

  return (
    <PageContainer
      eyebrow="Journal"
      title="Blog"
      lead="Notes on the things I build and the problems I run into building them."
    >
      <BlogFilters
        filters={filters}
        setFilter={setFilter}
        resetFilters={resetFilters}
        categories={categories.data ?? []}
        tags={tags.data ?? []}
      />

      {isPending ? (
        <SkeletonGroup label="Loading posts">
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} height={320} radius="lg" />
            ))}
          </div>
        </SkeletonGroup>
      ) : isError ? (
        <ErrorState error={error} title="The posts could not be loaded" onRetry={refetch} />
      ) : posts.length ? (
        <>
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
          <Pagination
            page={page}
            count={data.count}
            pageSize={PAGE_SIZE.posts}
            onChange={(next) => setFilter("page", next)}
            label="Posts pagination"
          />
        </>
      ) : (
        <EmptyState
          icon="file"
          title="No posts match those filters"
          description="Try a different search term, category or tag."
          action={
            hasFilters ? (
              <Button variant="secondary" size="sm" onClick={resetFilters}>
                Clear filters
              </Button>
            ) : null
          }
        />
      )}
    </PageContainer>
  );
}

export default BlogPage;
