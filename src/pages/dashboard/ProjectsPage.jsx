/**
 * ProjectsPage (dashboard) — the project CRUD table.
 *
 * A project must link to at least one live artefact; the server answers that
 * rule through `non_field_errors`, which `parseApiError` lifts into the form
 * banner. The cover image is optional and switches the request to multipart.
 *
 * The list payload carries no `description` (contract §2.5) — only the detail
 * endpoint does. So "edit" loads the detail first and only then mounts the
 * form, which reads its initial values straight from props. Keying the form on
 * the slug is what makes that safe, and it removes the need for an effect that
 * writes server data into form state after the fact.
 */

import { useState } from "react";

import {
  DashboardHeader,
  DataTable,
  DeleteAction,
  FormModal,
  OptionChips,
} from "../../components/dashboard";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Checkbox, Input, Select, Textarea } from "../../components/ui/Input";
import { ImageUploader } from "../../components/ui/ImageUploader";
import { Modal } from "../../components/ui/Modal";
import { Skeleton, SkeletonGroup } from "../../components/ui/Skeleton";
import {
  useDocumentTitle,
  useForm,
  useProject,
  useProjectMutations,
  useProjects,
  useSearchField,
  useSkills,
  useUrlFilters,
} from "../../hooks";
import { PAGE_SIZE, PROJECT_CATEGORIES } from "../../utils/constants";
import { parseApiError } from "../../utils/errors";
import { formatDate } from "../../utils/format";

const FILTER_DEFAULTS = { search: "" };

const EMPTY_PROJECT = {
  title: "",
  summary: "",
  description: "",
  category: PROJECT_CATEGORIES[0].value,
  live_url: "",
  github_url: "",
  completed_date: "",
  display_order: 0,
  is_featured: false,
};

const ALERT_TONES = {
  success:
    "flex items-start gap-1 rounded-sm border border-transparent bg-success-soft p-2 text-sm text-success",
  danger:
    "flex items-start gap-1 rounded-sm border border-transparent bg-danger-soft p-2 text-sm text-danger",
  warning:
    "flex items-start gap-1 rounded-sm border border-transparent bg-warning-soft p-2 text-sm text-warning",
  info: "flex items-start gap-1 rounded-sm border border-transparent bg-info-soft p-2 text-sm text-info",
};

/** Every field the list row can supply — `description` needs the detail call. */
function rowToValues(row) {
  return {
    title: row?.title ?? "",
    summary: row?.summary ?? "",
    description: "",
    category: row?.category ?? PROJECT_CATEGORIES[0].value,
    live_url: row?.live_url ?? "",
    github_url: row?.github_url ?? "",
    completed_date: row?.completed_date ?? "",
    display_order: row?.display_order ?? 0,
    is_featured: Boolean(row?.is_featured),
  };
}

export function DashboardProjectsPage() {
  useDocumentTitle("Projects");

  const { filters, page, params, setFilter, resetFilters } = useUrlFilters(FILTER_DEFAULTS);
  const [search, setSearch] = useSearchField(filters.search ?? "", setFilter);

  const { data, isPending, isError, error, refetch } = useProjects(params);
  const skills = useSkills();
  const { remove } = useProjectMutations();

  /** `null` closes the dialog; `{ slug: null }` opens it in "create" mode. */
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState(null);

  const columns = [
    {
      key: "title",
      header: "Project",
      render: (row) => (
        <span className="grid gap-[6px]">
          <strong>{row.title}</strong>
          <span className="flex flex-wrap items-center gap-[6px] text-xs tracking-wide uppercase text-ink-muted">
            <span>/{row.slug}</span>
            {row.is_featured && <Badge tone="accent">Featured</Badge>}
          </span>
        </span>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (row) => row.category_display ?? row.category,
    },
    {
      key: "tech",
      header: "Tech",
      render: (row) =>
        row.tech_stack?.length ? (
          <span className="flex flex-wrap items-center gap-1">
            {row.tech_stack.slice(0, 4).map((tech) => (
              <span
                className="inline-flex items-center gap-[6px] rounded-sm border border-line bg-surface px-1 py-[6px] text-xs font-medium text-ink-secondary no-underline transition-[border-color,color] duration-150 ease-standard hover:border-accent hover:text-accent-hover active:bg-accent-soft"
                key={tech.id}
              >
                {tech.name}
              </span>
            ))}
          </span>
        ) : (
          "—"
        ),
    },
    {
      key: "completed",
      header: "Completed",
      render: (row) => (row.completed_date ? formatDate(row.completed_date) : "—"),
    },
    {
      key: "actions",
      render: (row) => (
        <>
          <Button
            variant="ghost"
            size="sm"
            icon="edit"
            onClick={() => setEditing({ slug: row.slug, row })}
          >
            Edit
          </Button>
          <DeleteAction
            label={`Delete ${row.title}`}
            title="Delete this project?"
            description="The project and its cover image are removed. This cannot be undone."
            onConfirm={() => remove.mutateAsync(row.slug)}
            onSuccess={() => setNotice({ tone: "success", message: "Project deleted." })}
            onError={(failure) =>
              setNotice({ tone: "danger", message: parseApiError(failure).message })
            }
          />
        </>
      ),
    },
  ];

  return (
    <>
      <DashboardHeader
        title="Projects"
        subtitle="The work you want people to see."
        actions={
          <Button size="sm" icon="plus" onClick={() => setEditing({ slug: null, row: null })}>
            New project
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
            placeholder="Title, summary or description"
          />
        </div>
        {filters.search && (
          <Button variant="ghost" size="sm" icon="close" onClick={resetFilters}>
            Clear search
          </Button>
        )}
      </div>

      <DataTable
        caption="Projects"
        columns={columns}
        rows={data?.results ?? []}
        isLoading={isPending}
        error={isError ? error : null}
        onRetry={refetch}
        emptyIcon="folder"
        emptyTitle={filters.search ? "No projects match that search" : "No projects yet"}
        emptyDescription="Add a project to build out your portfolio."
        emptyAction={
          <Button size="sm" icon="plus" onClick={() => setEditing({ slug: null, row: null })}>
            New project
          </Button>
        }
        page={page}
        count={data?.count ?? 0}
        pageSize={PAGE_SIZE.projects}
        onPageChange={(next) => setFilter("page", next)}
      />

      {editing && (
        <ProjectFormModal
          // Remounting on a slug change is what lets the form read its initial
          // values from props instead of syncing them with an effect.
          key={editing.slug ?? "new"}
          slug={editing.slug}
          row={editing.row}
          skills={skills.data ?? []}
          onClose={() => setEditing(null)}
          onSaved={(message) => {
            setEditing(null);
            setNotice({ tone: "success", message });
          }}
        />
      )}
    </>
  );
}

/**
 * Loads the detail an edit needs, then hands it to the form as props. Until it
 * arrives there is nothing safe to edit: a half-populated form would save an
 * empty description over the stored one.
 */
function ProjectFormModal({ slug, row, skills, onClose, onSaved }) {
  const isEdit = Boolean(slug);
  const detail = useProject(slug ?? "", { enabled: isEdit });

  if (isEdit && detail.isPending) {
    return (
      <Modal
        open
        onClose={onClose}
        title="Edit project"
        size="lg"
        footer={
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
        }
      >
        <SkeletonGroup label="Loading the project">
          <Skeleton height={40} />
          <Skeleton height={96} />
          <Skeleton height={40} width="60%" />
        </SkeletonGroup>
      </Modal>
    );
  }

  if (isEdit && detail.isError) {
    return (
      <Modal
        open
        onClose={onClose}
        title="Edit project"
        size="lg"
        footer={
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        }
      >
        <p
          className="flex items-start gap-1 rounded-sm border border-transparent bg-danger-soft p-2 text-sm text-danger"
          role="alert"
        >
          {parseApiError(detail.error).message}
        </p>
        <p className="mt-1 text-sm text-ink-secondary">
          The saved description could not be loaded, so saving from here could
          overwrite it. Close this dialog and try again.
        </p>
      </Modal>
    );
  }

  return (
    <ProjectForm
      slug={slug}
      skills={skills}
      initial={
        isEdit
          ? { ...rowToValues(row), description: detail.data?.description ?? "" }
          : EMPTY_PROJECT
      }
      initialTechStack={isEdit ? (row?.tech_stack ?? []).map((tech) => tech.id) : []}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

function ProjectForm({ slug, skills, initial, initialTechStack, onClose, onSaved }) {
  const { create, update } = useProjectMutations();

  const form = useForm(initial);
  const [techStack, setTechStack] = useState(initialTechStack);
  const [coverFile, setCoverFile] = useState(null);

  const submitting = create.isPending || update.isPending;

  async function handleSubmit(event) {
    event.preventDefault();

    const fields = {
      title: form.values.title.trim(),
      summary: form.values.summary.trim(),
      description: form.values.description,
      category: form.values.category,
      tech_stack: techStack,
      live_url: form.values.live_url.trim(),
      github_url: form.values.github_url.trim(),
      completed_date: form.values.completed_date || null,
      display_order: Number(form.values.display_order) || 0,
      is_featured: form.values.is_featured,
    };

    // JSON unless a cover image is being uploaded, which has to be multipart.
    let payload = fields;
    if (coverFile) {
      const multipart = new FormData();
      Object.entries(fields).forEach(([key, value]) => {
        if (value === null || value === undefined) return;
        if (Array.isArray(value)) value.forEach((entry) => multipart.append(key, entry));
        else multipart.append(key, value);
      });
      multipart.append("cover_image", coverFile);
      payload = multipart;
    }

    try {
      if (slug) await update.mutateAsync({ slug, payload });
      else await create.mutateAsync(payload);
      onSaved(slug ? "Project updated." : "Project created.");
    } catch (failure) {
      form.handleError(failure);
    }
  }

  return (
    <FormModal
      open
      onClose={onClose}
      onSubmit={handleSubmit}
      title={slug ? "Edit project" : "New project"}
      description="At least one of the live or source URL is required."
      submitLabel={slug ? "Save changes" : "Create project"}
      loading={submitting}
      error={form.formError}
      size="lg"
    >
      <Input
        label="Title"
        required
        value={form.values.title}
        onChange={(event) => form.setValue("title", event.target.value)}
        error={form.errors.title}
      />

      <Textarea
        label="Summary"
        rows={2}
        value={form.values.summary}
        onChange={(event) => form.setValue("summary", event.target.value)}
        error={form.errors.summary}
        hint="One or two lines for the project cards."
      />

      <Textarea
        label="Description"
        rows={8}
        value={form.values.description}
        onChange={(event) => form.setValue("description", event.target.value)}
        error={form.errors.description}
        hint="Markdown is supported."
      />

      <div className="grid gap-2 [grid-template-columns:repeat(2,minmax(0,1fr))] max-md:[grid-template-columns:minmax(0,1fr)]">
        <Select
          label="Category"
          value={form.values.category}
          onChange={(event) => form.setValue("category", event.target.value)}
          options={PROJECT_CATEGORIES}
          error={form.errors.category}
        />
        <Input
          label="Completed"
          type="date"
          value={form.values.completed_date ?? ""}
          onChange={(event) => form.setValue("completed_date", event.target.value)}
          error={form.errors.completed_date}
        />
        <Input
          label="Live URL"
          type="url"
          placeholder="https://"
          value={form.values.live_url}
          onChange={(event) => form.setValue("live_url", event.target.value)}
          error={form.errors.live_url}
        />
        <Input
          label="Source URL"
          type="url"
          placeholder="https://github.com/…"
          value={form.values.github_url}
          onChange={(event) => form.setValue("github_url", event.target.value)}
          error={form.errors.github_url}
        />
        <Input
          label="Display order"
          type="number"
          value={form.values.display_order}
          onChange={(event) => form.setValue("display_order", event.target.value)}
          error={form.errors.display_order}
          hint="Lower numbers come first."
        />
      </div>

      <OptionChips
        legend="Tech stack"
        options={skills.map((skill) => ({ value: skill.id, label: skill.name }))}
        value={techStack}
        onChange={setTechStack}
        error={form.errors.tech_stack}
        emptyLabel="No skills yet — add some under Skills."
      />

      <ImageUploader
        label="Cover image"
        currentUrl={null}
        onSelect={setCoverFile}
        onClear={() => setCoverFile(null)}
        error={form.errors.cover_image}
      />

      <Checkbox
        label="Feature this project"
        checked={form.values.is_featured}
        onChange={(event) => form.setValue("is_featured", event.target.checked)}
        hint="Featured projects appear on the home page."
      />
    </FormModal>
  );
}

export default DashboardProjectsPage;
