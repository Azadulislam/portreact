/**
 * ProjectDetailPage — one project, looked up by slug.
 *
 * An unknown slug is a 404 from the API; the page renders the friendly
 * `parseApiError` message and a way back rather than an empty shell.
 */

import { Link, useParams } from "react-router-dom";

import { PageContainer } from "../components/layout/PageContainer";
import { PostBody } from "../components/blog/PostBody";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { ErrorState } from "../components/ui/ErrorState";
import { Icon } from "../components/ui/Icon";
import { Skeleton, SkeletonGroup } from "../components/ui/Skeleton";
import { useDocumentTitle, useProject } from "../hooks";
import { formatDate } from "../utils/format";

export function ProjectDetailPage() {
  const { slug } = useParams();
  const { data: project, isPending, isError, error, refetch } = useProject(slug);

  useDocumentTitle(project?.title ?? "Project");

  if (isPending) {
    return (
      <PageContainer>
        <SkeletonGroup label="Loading the project">
          <Skeleton height={320} radius="lg" />
          <Skeleton height={24} width="50%" />
        </SkeletonGroup>
      </PageContainer>
    );
  }

  if (isError) {
    return (
      <PageContainer>
        <ErrorState
          error={error}
          title="That project is not available"
          onRetry={refetch}
        />
        <p className="mt-2">
          <Button to="/projects" variant="secondary" icon="arrow-left">
            All projects
          </Button>
        </p>
      </PageContainer>
    );
  }

  return (
    <PageContainer width="wide">
      <nav className="mb-2" aria-label="Breadcrumb">
        <ol className="m-0 flex list-none flex-wrap items-center gap-[6px] p-0 text-xs text-ink-muted [&_a]:text-ink-secondary [&_a]:no-underline [&_a]:hover:text-accent-hover [&_a]:hover:underline">
          <li>
            <Link to="/projects">Projects</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{project.title}</li>
        </ol>
      </nav>

      <div className="grid items-start gap-3 py-4 [grid-template-columns:minmax(0,1fr)_minmax(0,1fr)] max-lg:[grid-template-columns:minmax(0,1fr)]">
        <div className="overflow-hidden rounded-sm border border-line [&_img]:w-full [&_img]:aspect-[3/2] [&_img]:object-cover">
          {project.cover_image ? (
            <img src={project.cover_image} alt={`Cover image for ${project.title}`} />
          ) : (
            <span className="grid h-full place-items-center text-ink-muted" aria-hidden="true">
              <Icon name="layout" size={32} />
            </span>
          )}
        </div>

        <div>
          <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">{project.category_display ?? project.category}</p>
          <h1>{project.title}</h1>
          {project.summary && <p className="mt-1 text-lg text-ink-secondary">{project.summary}</p>}

          <ul className="m-0 mt-2 grid list-none gap-1 p-0">
            {project.completed_date && (
              <li className="flex gap-1 text-sm text-ink-secondary">
                <span className="min-w-[7rem] text-ink-muted">Completed</span>
                <span>{formatDate(project.completed_date)}</span>
              </li>
            )}
            {project.tech_stack?.length > 0 && (
              <li className="flex gap-1 text-sm text-ink-secondary">
                <span className="min-w-[7rem] text-ink-muted">Built with</span>
                <span className="flex flex-wrap items-center gap-1">
                  {project.tech_stack.map((tech) => (
                    <span className="inline-flex items-center gap-[6px] rounded-sm border border-line bg-surface px-1 py-[6px] text-xs font-medium text-ink-secondary no-underline transition-[border-color,color] duration-150 ease-standard hover:border-accent hover:text-accent-hover active:bg-accent-soft" key={tech.id}>
                      {tech.name}
                    </span>
                  ))}
                </span>
              </li>
            )}
          </ul>

          {project.is_featured && (
            <p className="mt-2">
              <Badge tone="accent">Featured</Badge>
            </p>
          )}

          <div className="flex flex-wrap gap-1 pt-2">
            {project.live_url && (
              <Button href={project.live_url} icon="external-link">
                Visit live site
              </Button>
            )}
            {project.github_url && (
              <Button href={project.github_url} variant="secondary" icon="github">
                Source code
              </Button>
            )}
          </div>
        </div>
      </div>

      {project.description && (
        <section className="py-4" aria-labelledby="project-description">
          <h2 className="mt-1" id="project-description">
            About this project
          </h2>
          <PostBody content={project.description} />
        </section>
      )}
    </PageContainer>
  );
}

export default ProjectDetailPage;
