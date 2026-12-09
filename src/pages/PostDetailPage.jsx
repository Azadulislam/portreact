/**
 * PostDetailPage — one published post, its comments and its like toggle.
 *
 * Comments are paginated 10 at a time over top-level comments; the page number
 * lives in the query string so paginating never loses the post's own URL, and
 * the comment query key carries it so React Query caches each page separately.
 *
 * A draft slug answers 404 for a visitor (`isNotFound`), which is the API's
 * intended behaviour — this page renders that as "not available", not as an
 * error the visitor should retry.
 */

import { Link, useParams } from "react-router-dom";

import { CommentThread } from "../components/blog/CommentThread";
import { LikeButton } from "../components/blog/LikeButton";
import { PostBody } from "../components/blog/PostBody";
import { ShareControls } from "../components/blog/ShareControls";
import { PageContainer } from "../components/layout/PageContainer";
import { Button } from "../components/ui/Button";
import { ErrorState } from "../components/ui/ErrorState";
import { Icon } from "../components/ui/Icon";
import { Skeleton, SkeletonGroup } from "../components/ui/Skeleton";
import {
  useDocumentTitle,
  usePost,
  usePostComments,
  useUrlFilters,
} from "../hooks";
import { PAGE_SIZE } from "../utils/constants";
import { parseApiError } from "../utils/errors";
import { formatDate, readingTimeLabel } from "../utils/format";

/** `page` is the only filter this screen has, and it belongs in the URL. */
const COMMENT_FILTER_DEFAULTS = {};

export function PostDetailPage() {
  const { slug } = useParams();
  const { page, setFilter } = useUrlFilters(COMMENT_FILTER_DEFAULTS);

  const { data: post, isPending, isError, error, refetch } = usePost(slug);
  const comments = usePostComments(slug, page > 1 ? { page } : {});

  useDocumentTitle(post?.title ?? "Post");

  if (isPending) {
    return (
      <PageContainer width="narrow">
        <SkeletonGroup label="Loading the post">
          <Skeleton height={320} radius="lg" />
          <Skeleton height={32} width="70%" />
          <Skeleton height={14} width="40%" />
        </SkeletonGroup>
      </PageContainer>
    );
  }

  if (isError) {
    const parsed = parseApiError(error);
    return (
      <PageContainer width="narrow">
        <ErrorState
          error={parsed}
          title={parsed.isNotFound ? "That post is not available" : "The post could not be loaded"}
          onRetry={parsed.isNotFound ? undefined : refetch}
        />
        <p className="mt-2">
          <Button to="/blog" variant="secondary" icon="arrow-left">
            Back to the blog
          </Button>
        </p>
      </PageContainer>
    );
  }

  return (
    <PageContainer width="narrow">
      <nav className="mb-2" aria-label="Breadcrumb">
        <ol className="m-0 flex list-none flex-wrap items-center gap-[6px] p-0 text-xs text-ink-muted [&_a]:text-ink-secondary [&_a]:no-underline [&_a]:hover:text-accent-hover [&_a]:hover:underline">
          <li>
            <Link to="/blog">Blog</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{post.title}</li>
        </ol>
      </nav>

      <header className="pt-5 pb-3">
        <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">
          {post.category?.name ? (
            <Link to={`/blog?category=${post.category.slug}`}>{post.category.name}</Link>
          ) : (
            "Article"
          )}
        </p>
        <h1 className="mt-1 max-w-[30ch]">{post.title}</h1>
        {post.excerpt && (
          <p className="mt-2 max-w-[68ch] text-lg text-ink-secondary">{post.excerpt}</p>
        )}
        <ul className="m-0 mt-2 flex list-none flex-wrap items-center gap-2 p-0 text-sm text-ink-muted [&_li]:inline-flex [&_li]:items-center [&_li]:gap-[6px]">
          <li>
            <Icon name="calendar" size={16} />
            <time dateTime={post.published_at ?? undefined}>
              {post.published_at ? formatDate(post.published_at) : "Unpublished"}
            </time>
          </li>
          <li>
            <Icon name="clock" size={16} />
            {readingTimeLabel(post.reading_time)}
          </li>
          <li>
            <Icon name="eye" size={16} />
            {post.views_count ?? 0} views
          </li>
          {post.tags?.length > 0 && (
            <li>
              <Icon name="tag" size={16} />
              {post.tags.map((tag) => (
                <Link key={tag.id} to={`/blog?tag=${tag.slug}`}>
                  {tag.name}
                </Link>
              ))}
            </li>
          )}
        </ul>
      </header>

      {post.cover_image && (
        <figure className="my-3 overflow-hidden rounded-sm border border-line [&_img]:w-full [&_img]:aspect-[16/9] [&_img]:object-cover">
          <img src={post.cover_image} alt={post.title} />
        </figure>
      )}

      <PostBody content={post.content} className="mt-2" />

      <div className="my-4 flex flex-wrap items-center justify-between gap-2 border-y border-line py-2">
        <LikeButton
          slug={post.slug}
          isLiked={post.is_liked}
          likesCount={post.likes_count ?? 0}
        />
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-[6px]">
            <Icon name="message" size={16} />
            {post.comments_count ?? 0} comments
          </span>
          <ShareControls title={post.title} />
        </div>
      </div>

      {post.related_posts?.length > 0 && (
        <section className="mt-4" aria-labelledby="related-heading">
          <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
            <div>
              <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">Keep reading</p>
              <h2 className="mt-1" id="related-heading">
                Related posts
              </h2>
            </div>
          </div>
          <ul className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]" role="list">
            {post.related_posts.map((related) => (
              <li className="flex h-full flex-col overflow-hidden rounded-sm border border-line bg-surface transition-[transform,box-shadow,border-color] duration-200 ease-standard hover:-translate-y-[2px] hover:border-line-strong hover:shadow-md focus-within:border-accent" key={related.id}>
                <div className="flex flex-1 flex-col gap-1 p-3">
                  <p className="flex flex-wrap items-center gap-[6px] text-xs tracking-wide uppercase text-ink-muted">
                    <time dateTime={related.published_at ?? undefined}>
                      {related.published_at ? formatDate(related.published_at) : "Unpublished"}
                    </time>
                  </p>
                  <h3 className="font-display text-xl font-semibold leading-snug text-balance [&_a]:text-ink [&_a]:no-underline [&_a]:hover:text-accent-hover [&_a]:active:text-accent-active">
                    <Link to={`/blog/${related.slug}`}>{related.title}</Link>
                  </h3>
                  <div className="flex flex-wrap items-center justify-between gap-1 mt-auto pt-2 text-xs text-ink-muted">
                    <span>{readingTimeLabel(related.reading_time)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <CommentThread
        slug={post.slug}
        data={comments.data}
        isLoading={comments.isPending}
        isError={comments.isError}
        error={comments.error}
        onRetry={comments.refetch}
        page={page}
        pageSize={PAGE_SIZE.comments}
        onPageChange={(next) => setFilter("page", next)}
      />
    </PageContainer>
  );
}

export default PostDetailPage;
