/**
 * TaxonomyPage (dashboard) — blog categories and tags.
 *
 * `posts_count` counts published posts only. Deleting a category that a post
 * still uses is refused with a `400` and a readable message rather than a
 * server error; `DeleteAction` keeps its dialog open and hands that message to
 * this page, which renders it instead of failing silently.
 */

import { useState } from "react";

import { DashboardHeader, DataTable, DeleteAction, FormModal } from "../../components/dashboard";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Input, Textarea } from "../../components/ui/Input";
import {
  useCategories,
  useDocumentTitle,
  useForm,
  useTags,
  useTaxonomyMutations,
} from "../../hooks";
import { parseApiError } from "../../utils/errors";

const EMPTY_CATEGORY = { name: "", description: "" };
const EMPTY_TAG = { name: "" };

const ALERT_TONES = {
  success:
    "flex items-start gap-1 rounded-sm border border-transparent bg-success-soft p-2 text-sm text-success",
  danger:
    "flex items-start gap-1 rounded-sm border border-transparent bg-danger-soft p-2 text-sm text-danger",
  warning:
    "flex items-start gap-1 rounded-sm border border-transparent bg-warning-soft p-2 text-sm text-warning",
  info: "flex items-start gap-1 rounded-sm border border-transparent bg-info-soft p-2 text-sm text-info",
};

function CategorySection() {
  const { data, isPending, isError, error, refetch } = useCategories();
  const { createCategory, updateCategory, removeCategory } = useTaxonomyMutations();

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState(null);

  const form = useForm(EMPTY_CATEGORY);
  const submitting = createCategory.isPending || updateCategory.isPending;

  function openCreate() {
    form.reset(EMPTY_CATEGORY);
    setEditingId(null);
    setNotice(null);
    setOpen(true);
  }

  function openEdit(row) {
    form.reset({ name: row.name ?? "", description: row.description ?? "" });
    setEditingId(row.id);
    setNotice(null);
    setOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = {
      name: form.values.name.trim(),
      description: form.values.description.trim(),
    };

    try {
      if (editingId) await updateCategory.mutateAsync({ id: editingId, payload });
      else await createCategory.mutateAsync(payload);
      setOpen(false);
      setNotice({
        tone: "success",
        message: editingId ? "Category updated." : "Category created.",
      });
    } catch (failure) {
      form.handleError(failure);
    }
  }

  const columns = [
    {
      key: "name",
      header: "Category",
      render: (row) => (
        <span className="grid gap-[6px]">
          <strong>{row.name}</strong>
          <span className="flex flex-wrap items-center gap-[6px] text-xs tracking-wide uppercase text-ink-muted">/{row.slug}</span>
        </span>
      ),
    },
    {
      key: "description",
      header: "Description",
      render: (row) => row.description || "—",
    },
    {
      key: "count",
      header: "Published posts",
      render: (row) => <Badge tone={row.posts_count ? "neutral" : "warning"}>{row.posts_count}</Badge>,
    },
    {
      key: "actions",
      render: (row) => (
        <>
          <Button variant="ghost" size="sm" icon="edit" onClick={() => openEdit(row)}>
            Edit
          </Button>
          <DeleteAction
            label={`Delete ${row.name}`}
            title="Delete this category?"
            description="Posts in this category must be moved first, or the server refuses the delete."
            onConfirm={() => removeCategory.mutateAsync(row.id)}
            onSuccess={() => setNotice({ tone: "success", message: "Category deleted." })}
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
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="mt-1">Categories</h2>
        </div>
        <Button size="sm" icon="plus" onClick={openCreate}>
          New category
        </Button>
      </div>

      {notice && (
        <p className={ALERT_TONES[notice.tone]} role="status">
          {notice.message}
        </p>
      )}

      <DataTable
        caption="Categories"
        columns={columns}
        rows={data ?? []}
        isLoading={isPending}
        error={isError ? error : null}
        onRetry={refetch}
        emptyIcon="tag"
        emptyTitle="No categories yet"
        emptyDescription="Categories group your posts and power the blog filter."
        emptyAction={
          <Button size="sm" icon="plus" onClick={openCreate}>
            New category
          </Button>
        }
      />

      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        title={editingId ? "Edit category" : "New category"}
        description="The slug is generated from the name and cannot be edited."
        submitLabel={editingId ? "Save changes" : "Create category"}
        loading={submitting}
        error={form.formError}
      >
        <Input
          label="Name"
          required
          value={form.values.name}
          onChange={(event) => form.setValue("name", event.target.value)}
          error={form.errors.name}
        />
        <Textarea
          label="Description"
          rows={3}
          value={form.values.description}
          onChange={(event) => form.setValue("description", event.target.value)}
          error={form.errors.description}
        />
      </FormModal>
    </>
  );
}

function TagSection() {
  const { data, isPending, isError, error, refetch } = useTags();
  const { createTag, updateTag, removeTag } = useTaxonomyMutations();

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState(null);

  const form = useForm(EMPTY_TAG);
  const submitting = createTag.isPending || updateTag.isPending;

  function openCreate() {
    form.reset(EMPTY_TAG);
    setEditingId(null);
    setNotice(null);
    setOpen(true);
  }

  function openEdit(row) {
    form.reset({ name: row.name ?? "" });
    setEditingId(row.id);
    setNotice(null);
    setOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = { name: form.values.name.trim() };

    try {
      if (editingId) await updateTag.mutateAsync({ id: editingId, payload });
      else await createTag.mutateAsync(payload);
      setOpen(false);
      setNotice({
        tone: "success",
        message: editingId ? "Tag updated." : "Tag created.",
      });
    } catch (failure) {
      form.handleError(failure);
    }
  }

  const columns = [
    {
      key: "name",
      header: "Tag",
      render: (row) => (
        <span className="grid gap-[6px]">
          <strong>{row.name}</strong>
          <span className="flex flex-wrap items-center gap-[6px] text-xs tracking-wide uppercase text-ink-muted">/{row.slug}</span>
        </span>
      ),
    },
    {
      key: "count",
      header: "Published posts",
      render: (row) => <Badge tone={row.posts_count ? "neutral" : "warning"}>{row.posts_count}</Badge>,
    },
    {
      key: "actions",
      render: (row) => (
        <>
          <Button variant="ghost" size="sm" icon="edit" onClick={() => openEdit(row)}>
            Edit
          </Button>
          <DeleteAction
            label={`Delete ${row.name}`}
            title="Delete this tag?"
            description="It is removed from every post that carries it."
            onConfirm={() => removeTag.mutateAsync(row.id)}
            onSuccess={() => setNotice({ tone: "success", message: "Tag deleted." })}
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
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="mt-1">Tags</h2>
        </div>
        <Button size="sm" icon="plus" onClick={openCreate}>
          New tag
        </Button>
      </div>

      {notice && (
        <p className={ALERT_TONES[notice.tone]} role="status">
          {notice.message}
        </p>
      )}

      <DataTable
        caption="Tags"
        columns={columns}
        rows={data ?? []}
        isLoading={isPending}
        error={isError ? error : null}
        onRetry={refetch}
        emptyIcon="tag"
        emptyTitle="No tags yet"
        emptyDescription="Tags are the finer-grained labels on a post."
        emptyAction={
          <Button size="sm" icon="plus" onClick={openCreate}>
            New tag
          </Button>
        }
      />

      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        title={editingId ? "Edit tag" : "New tag"}
        description="The slug is generated from the name and cannot be edited."
        submitLabel={editingId ? "Save changes" : "Create tag"}
        loading={submitting}
        error={form.formError}
      >
        <Input
          label="Name"
          required
          value={form.values.name}
          onChange={(event) => form.setValue("name", event.target.value)}
          error={form.errors.name}
        />
      </FormModal>
    </>
  );
}

export function DashboardTaxonomyPage() {
  useDocumentTitle("Taxonomy");

  return (
    <>
      <DashboardHeader
        title="Taxonomy"
        subtitle="The categories and tags that organise your writing."
      />

      <CategorySection />
      <TagSection />
    </>
  );
}

export default DashboardTaxonomyPage;
