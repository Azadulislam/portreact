/**
 * FeaturedProjects — the first three curated projects on the home page.
 *
 * The endpoint is paginated at 9; the home page only shows the first slice of
 * page 1, and links to `/projects` for the rest.
 */

import { useProjects } from "../../hooks";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";
import { ErrorState } from "../ui/ErrorState";
import { SkeletonGroup, Skeleton } from "../ui/Skeleton";
import { ProjectCard } from "./ProjectCard";

const QUERY = { is_featured: "true", ordering: "display_order" };
const LIMIT = 3;

export function FeaturedProjects() {
  const { data, isPending, isError, error, refetch } = useProjects(QUERY);
  const projects = (data?.results ?? []).slice(0, LIMIT);

  return (
    <section className="py-6" aria-labelledby="featured-projects-heading">
      <div className="mx-auto w-full max-w-default px-3">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
          <div>
            <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">Selected work</p>
            <h2 className="mt-1" id="featured-projects-heading">
              Featured projects
            </h2>
          </div>
          <Button to="/projects" variant="ghost" iconRight="arrow-right">
            All projects
          </Button>
        </div>

        {isPending ? (
          <SkeletonGroup label="Loading featured projects">
            <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]">
              <Skeleton height={260} radius="lg" />
              <Skeleton height={260} radius="lg" />
              <Skeleton height={260} radius="lg" />
            </div>
          </SkeletonGroup>
        ) : isError ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : projects.length ? (
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="folder"
            title="No featured projects yet"
            description="Mark a project as featured in the dashboard and it will appear here."
          />
        )}
      </div>
    </section>
  );
}

export default FeaturedProjects;
