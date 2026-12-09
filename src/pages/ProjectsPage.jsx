/**
 * ProjectsPage — the filterable project index.
 *
 * Filters live in the URL (`useUrlFilters`), the page lives in the same query
 * string, and the params object handed to React Query is already stripped of
 * empty values — so "all categories" is the absence of `?category=`, not an
 * empty one.
 */

import { PageContainer } from "../components/layout/PageContainer";
import { ProjectCard } from "../components/home/ProjectCard";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { Input, Select } from "../components/ui/Input";
import { Pagination } from "../components/ui/Pagination";
import { Skeleton, SkeletonGroup } from "../components/ui/Skeleton";
import { useDocumentTitle, useProjects, useSearchField, useSkills, useUrlFilters } from "../hooks";
import { PAGE_SIZE, PROJECT_CATEGORIES, PROJECT_ORDERINGS } from "../utils/constants";

/** Module-level so it stays referentially stable for `useUrlFilters`. */
const FILTER_DEFAULTS = {
  search: "",
  category: "",
  tech: "",
  ordering: PROJECT_ORDERINGS[0].value,
};

export function ProjectsPage() {
  useDocumentTitle("Projects");

  const { filters, page, params, setFilter, resetFilters } = useUrlFilters(FILTER_DEFAULTS);
  const [search, setSearch] = useSearchField(filters.search ?? "", setFilter);

  const { data, isPending, isError, error, refetch } = useProjects(params);
  const skills = useSkills();
  const projects = data?.results ?? [];
  const techOptions = (skills.data ?? []).map((skill) => ({
    value: skill.id,
    label: skill.name,
  }));
  const hasFilters = Boolean(filters.search || filters.category || filters.tech);

  return (
    <PageContainer
      eyebrow="Work"
      title="Projects"
      lead="Things I have designed, built and shipped."
    >
      <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-end gap-1">
          <Input
            label="Search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Title, summary or description"
          />
          <Select
            label="Category"
            placeholder="All categories"
            value={filters.category ?? ""}
            onChange={(event) => setFilter("category", event.target.value)}
            options={PROJECT_CATEGORIES}
          />
          <Select
            label="Technology"
            placeholder="All technologies"
            value={filters.tech ?? ""}
            onChange={(event) => setFilter("tech", event.target.value)}
            options={techOptions}
          />
          <Select
            label="Order by"
            value={filters.ordering ?? PROJECT_ORDERINGS[0].value}
            onChange={(event) => setFilter("ordering", event.target.value)}
            options={PROJECT_ORDERINGS}
          />
        </div>
        {hasFilters && (
          <Button variant="ghost" size="sm" icon="close" onClick={resetFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {isPending ? (
        <SkeletonGroup label="Loading projects">
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} height={280} radius="lg" />
            ))}
          </div>
        </SkeletonGroup>
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : projects.length ? (
        <>
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr))]">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
          <Pagination
            page={page}
            count={data.count}
            pageSize={PAGE_SIZE.projects}
            onChange={(next) => setFilter("page", next)}
            label="Projects pagination"
          />
        </>
      ) : (
        <EmptyState
          icon="folder"
          title="No projects match those filters"
          description="Try clearing the search box or picking a different category or technology."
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

export default ProjectsPage;
