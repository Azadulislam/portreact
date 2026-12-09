/**
 * SkillsPage (dashboard) — skill CRUD.
 *
 * `/skills/` answers an unpaginated array, so this table has no pagination
 * control and renders a single row per skill. `proficiency` is the one field
 * with a server-side range rule (1..100); the message arrives under
 * `proficiency` and is rendered inline by the form.
 */

import { useState } from "react";

import { DashboardHeader, DataTable, DeleteAction, FormModal } from "../../components/dashboard";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Checkbox, Input, Select } from "../../components/ui/Input";
import {
  useDocumentTitle,
  useForm,
  useSearchField,
  useSkillMutations,
  useSkills,
  useUrlFilters,
} from "../../hooks";
import { SKILL_CATEGORIES, SKILL_ORDERINGS } from "../../utils/constants";
import { parseApiError } from "../../utils/errors";

const FILTER_DEFAULTS = {
  search: "",
  category: "",
  ordering: SKILL_ORDERINGS[0].value,
};

const CATEGORY_OPTIONS = [{ value: "", label: "All categories" }, ...SKILL_CATEGORIES];

const EMPTY_SKILL = {
  name: "",
  category: SKILL_CATEGORIES[0].value,
  proficiency: 80,
  icon: "",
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

export function DashboardSkillsPage() {
  useDocumentTitle("Skills");

  const { filters, params, setFilter, resetFilters } = useUrlFilters(FILTER_DEFAULTS);
  const [search, setSearch] = useSearchField(filters.search ?? "", setFilter);

  const { data, isPending, isError, error, refetch } = useSkills(params);
  const { create, update, remove } = useSkillMutations();

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState(null);

  const form = useForm(EMPTY_SKILL);
  const submitting = create.isPending || update.isPending;

  function openCreate() {
    form.reset(EMPTY_SKILL);
    setEditingId(null);
    setNotice(null);
    setOpen(true);
  }

  function openEdit(row) {
    form.reset({
      name: row.name ?? "",
      category: row.category ?? SKILL_CATEGORIES[0].value,
      proficiency: row.proficiency ?? 80,
      icon: row.icon ?? "",
      display_order: row.display_order ?? 0,
      is_featured: Boolean(row.is_featured),
    });
    setEditingId(row.id);
    setNotice(null);
    setOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const payload = {
      name: form.values.name.trim(),
      category: form.values.category,
      proficiency: Number(form.values.proficiency),
      icon: form.values.icon.trim(),
      display_order: Number(form.values.display_order) || 0,
      is_featured: form.values.is_featured,
    };

    try {
      if (editingId) await update.mutateAsync({ id: editingId, payload });
      else await create.mutateAsync(payload);
      setOpen(false);
      setNotice({
        tone: "success",
        message: editingId ? "Skill updated." : "Skill added.",
      });
    } catch (failure) {
      form.handleError(failure);
    }
  }

  const columns = [
    {
      key: "name",
      header: "Skill",
      render: (row) => (
        <span className="grid gap-[6px]">
          <strong>{row.name}</strong>
          {row.icon && <span className="flex flex-wrap items-center gap-[6px] text-xs tracking-wide uppercase text-ink-muted">icon: {row.icon}</span>}
        </span>
      ),
    },
    {
      key: "category",
      header: "Category",
      render: (row) => row.category_display ?? row.category,
    },
    { key: "proficiency", header: "Proficiency", render: (row) => `${row.proficiency}%` },
    {
      key: "featured",
      header: "Featured",
      render: (row) => (row.is_featured ? <Badge tone="accent">Featured</Badge> : "—"),
    },
    { key: "order", header: "Order", render: (row) => row.display_order },
    {
      key: "actions",
      render: (row) => (
        <>
          <Button variant="ghost" size="sm" icon="edit" onClick={() => openEdit(row)}>
            Edit
          </Button>
          <DeleteAction
            label={`Delete ${row.name}`}
            title="Delete this skill?"
            description="Projects that list this skill keep working — it is simply removed from their tech stack."
            onConfirm={() => remove.mutateAsync(row.id)}
            onSuccess={() => setNotice({ tone: "success", message: "Skill deleted." })}
            onError={(failure) =>
              setNotice({ tone: "danger", message: parseApiError(failure).message })
            }
          />
        </>
      ),
    },
  ];

  const hasFilters =
    Boolean(filters.search) ||
    Boolean(filters.category) ||
    filters.ordering !== FILTER_DEFAULTS.ordering;

  return (
    <>
      <DashboardHeader
        title="Skills"
        subtitle="What you work with, and how confident you are."
        actions={
          <Button size="sm" icon="plus" onClick={openCreate}>
            New skill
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
            placeholder="Skill name"
          />
          <Select
            label="Category"
            value={filters.category ?? ""}
            onChange={(event) => setFilter("category", event.target.value)}
            options={CATEGORY_OPTIONS}
          />
          <Select
            label="Order by"
            value={filters.ordering ?? FILTER_DEFAULTS.ordering}
            onChange={(event) => setFilter("ordering", event.target.value)}
            options={SKILL_ORDERINGS}
          />
        </div>
        {hasFilters && (
          <Button variant="ghost" size="sm" icon="close" onClick={resetFilters}>
            Clear filters
          </Button>
        )}
      </div>

      <DataTable
        caption="Skills"
        columns={columns}
        rows={data ?? []}
        isLoading={isPending}
        error={isError ? error : null}
        onRetry={refetch}
        emptyIcon="star"
        emptyTitle={hasFilters ? "No skills match those filters" : "No skills yet"}
        emptyDescription={
          hasFilters
            ? "Try a different search term or category."
            : "Add the technologies you want visitors to see."
        }
        emptyAction={
          <Button size="sm" icon="plus" onClick={openCreate}>
            New skill
          </Button>
        }
      />

      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        title={editingId ? "Edit skill" : "New skill"}
        description="Proficiency drives the bars on the public About page."
        submitLabel={editingId ? "Save changes" : "Add skill"}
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

        <div className="grid gap-2 [grid-template-columns:repeat(2,minmax(0,1fr))] max-md:[grid-template-columns:minmax(0,1fr)]">
          <Select
            label="Category"
            value={form.values.category}
            onChange={(event) => form.setValue("category", event.target.value)}
            options={SKILL_CATEGORIES}
            error={form.errors.category}
          />
          <Input
            label="Proficiency"
            type="number"
            min={1}
            max={100}
            value={form.values.proficiency}
            onChange={(event) => form.setValue("proficiency", event.target.value)}
            error={form.errors.proficiency}
            hint="A whole number from 1 to 100."
          />
          <Input
            label="Icon name"
            value={form.values.icon}
            onChange={(event) => form.setValue("icon", event.target.value)}
            error={form.errors.icon}
            hint="Optional label, e.g. atom or django."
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

        <Checkbox
          label="Feature this skill"
          checked={form.values.is_featured}
          onChange={(event) => form.setValue("is_featured", event.target.checked)}
          hint="Featured skills appear on the home page."
          error={form.errors.is_featured}
        />
      </FormModal>
    </>
  );
}

export default DashboardSkillsPage;
