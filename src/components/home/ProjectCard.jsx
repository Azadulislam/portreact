/**
 * ProjectCard — one project in a list or grid.
 *
 * `tech_stack` is a list of `{id, name, category}` objects, not strings, so it
 * is mapped explicitly rather than rendered directly.
 */

import { Link } from "react-router-dom";

import { formatDate, truncate } from "../../utils/format";
import { Icon } from "../ui/Icon";

export function ProjectCard({ project }) {
  const summary = project.summary ?? truncate(project.description, 140);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-line bg-surface transition-[transform,box-shadow,border-color] duration-200 ease-standard hover:-translate-y-[2px] hover:border-line-strong hover:shadow-md focus-within:border-accent">
      <div className="aspect-[3/2] bg-surface-sunken overflow-hidden">
        {project.cover_image ? (
          <img
            className="size-full object-cover transition-transform duration-250 ease-standard group-hover:scale-[1.03]"
            src={project.cover_image}
            alt={project.title}
            loading="lazy"
          />
        ) : (
          <span className="grid place-items-center h-full text-ink-muted" aria-hidden="true">
            <Icon name="layout" size={28} />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="flex flex-wrap items-center gap-[6px] text-ink-muted text-xs tracking-wide uppercase">
          <span>{project.category_display ?? project.category}</span>
          {project.completed_date && (
            <>
              <span aria-hidden="true">·</span>
              <time dateTime={project.completed_date}>
                {formatDate(project.completed_date)}
              </time>
            </>
          )}
          {project.is_featured && (
            <span className="inline-flex items-center gap-1 px-1 py-[6px] border border-accent-soft-line rounded-sm bg-accent-soft text-xs font-semibold leading-none tracking-wide uppercase whitespace-nowrap text-accent">
              Featured
            </span>
          )}
        </p>

        <h3 className="font-display text-xl font-semibold">
          <Link
            className="text-ink no-underline hover:text-accent-hover"
            to={`/projects/${project.slug}`}
          >
            {project.title}
          </Link>
        </h3>

        {summary && <p className="text-ink-secondary text-sm">{summary}</p>}

        {project.tech_stack?.length > 0 && (
          <ul className="flex flex-wrap gap-[6px] list-none m-0 mt-auto p-0 pt-2">
            {project.tech_stack.slice(0, 5).map((tech) => (
              <li
                key={tech.id}
                className="inline-flex items-center gap-[6px] px-1 py-[6px] border border-line rounded-sm bg-surface text-xs font-medium text-ink-secondary no-underline transition-colors duration-150 ease-standard hover:border-accent hover:text-accent-hover active:bg-accent-soft"
              >
                {tech.name}
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap gap-1 pt-2">
          {project.live_url && (
            <a
              className="inline-flex items-center gap-[6px] px-1 py-[6px] border border-line rounded-sm bg-surface text-xs font-medium text-ink-secondary no-underline transition-colors duration-150 ease-standard hover:border-accent hover:text-accent-hover active:bg-accent-soft"
              href={project.live_url}
              target="_blank"
              rel="noreferrer noopener"
            >
              <Icon name="external-link" size={14} />
              Live
            </a>
          )}
          {project.github_url && (
            <a
              className="inline-flex items-center gap-[6px] px-1 py-[6px] border border-line rounded-sm bg-surface text-xs font-medium text-ink-secondary no-underline transition-colors duration-150 ease-standard hover:border-accent hover:text-accent-hover active:bg-accent-soft"
              href={project.github_url}
              target="_blank"
              rel="noreferrer noopener"
            >
              <Icon name="github" size={14} />
              Source
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;
