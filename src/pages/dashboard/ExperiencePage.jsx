/**
 * ExperiencePage (dashboard) — work history and education.
 *
 * Both collections are unpaginated arrays, so each section owns its own table,
 * its own dialog and its own mutation set. The two validation rules the server
 * enforces are mirrored in the form: an end date is required unless the role is
 * current (and forbidden when it is), and an end year cannot precede the start
 * year. The messages still come from the server, keyed by field.
 */

import { useState } from "react";

import { DashboardHeader, DataTable, DeleteAction, FormModal } from "../../components/dashboard";
import { Button } from "../../components/ui/Button";
import { Checkbox, Input, Select, Textarea } from "../../components/ui/Input";
import {
  useDocumentTitle,
  useEducation,
  useEducationMutations,
  useExperienceMutations,
  useExperiences,
  useForm,
} from "../../hooks";
import { EMPLOYMENT_TYPES } from "../../utils/constants";
import { parseApiError } from "../../utils/errors";
import { formatDate } from "../../utils/format";

const ALERT_TONES = {
  success:
    "flex items-start gap-1 rounded-sm border border-transparent bg-success-soft p-2 text-sm text-success",
  danger:
    "flex items-start gap-1 rounded-sm border border-transparent bg-danger-soft p-2 text-sm text-danger",
  warning:
    "flex items-start gap-1 rounded-sm border border-transparent bg-warning-soft p-2 text-sm text-warning",
  info: "flex items-start gap-1 rounded-sm border border-transparent bg-info-soft p-2 text-sm text-info",
};

// ── Experience ──────────────────────────────────────────────────────────────

const EMPTY_EXPERIENCE = {
  company: "",
  role: "",
  employment_type: EMPLOYMENT_TYPES[0].value,
  location: "",
  start_date: "",
  end_date: "",
  is_current: false,
  description: "",
  company_url: "",
  display_order: 0,
};

function ExperienceSection() {
  const { data, isPending, isError, error, refetch } = useExperiences();
  const { create, update, remove } = useExperienceMutations();

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState(null);

  const form = useForm(EMPTY_EXPERIENCE);
  const submitting = create.isPending || update.isPending;

  function openCreate() {
    form.reset(EMPTY_EXPERIENCE);
    setEditingId(null);
    setNotice(null);
    setOpen(true);
  }

  function openEdit(row) {
    form.reset({
      company: row.company ?? "",
      role: row.role ?? "",
      employment_type: row.employment_type ?? EMPLOYMENT_TYPES[0].value,
      location: row.location ?? "",
      start_date: row.start_date ?? "",
      end_date: row.end_date ?? "",
      is_current: Boolean(row.is_current),
      description: row.description ?? "",
      company_url: row.company_url ?? "",
      display_order: row.display_order ?? 0,
    });
    setEditingId(row.id);
    setNotice(null);
    setOpen(true);
  }

  function toggleCurrent(checked) {
    form.setValue("is_current", checked);
    // A current role must not carry an end date — the server rejects both.
    if (checked) form.setValue("end_date", "");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const payload = {
      company: form.values.company.trim(),
      role: form.values.role.trim(),
      employment_type: form.values.employment_type,
      location: form.values.location.trim(),
      start_date: form.values.start_date || null,
      end_date: form.values.is_current ? null : form.values.end_date || null,
      is_current: form.values.is_current,
      description: form.values.description,
      company_url: form.values.company_url.trim(),
      display_order: Number(form.values.display_order) || 0,
    };

    try {
      if (editingId) await update.mutateAsync({ id: editingId, payload });
      else await create.mutateAsync(payload);
      setOpen(false);
      setNotice({
        tone: "success",
        message: editingId ? "Role updated." : "Role added.",
      });
    } catch (failure) {
      form.handleError(failure);
    }
  }

  const columns = [
    {
      key: "role",
      header: "Role",
      render: (row) => (
        <span className="grid gap-[6px]">
          <strong>{row.role}</strong>
          <span className="flex flex-wrap items-center gap-[6px] text-xs tracking-wide uppercase text-ink-muted">{row.company}</span>
        </span>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (row) => row.employment_type_display ?? row.employment_type,
    },
    {
      key: "period",
      header: "Period",
      render: (row) =>
        `${formatDate(row.start_date)} — ${row.is_current ? "Present" : formatDate(row.end_date) || "—"}`,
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
            label={`Delete the ${row.role} role`}
            title="Delete this role?"
            description="It disappears from the timeline on the About page."
            onConfirm={() => remove.mutateAsync(row.id)}
            onSuccess={() => setNotice({ tone: "success", message: "Role deleted." })}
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
          <h2 className="mt-1">Work experience</h2>
        </div>
        <Button size="sm" icon="plus" onClick={openCreate}>
          New role
        </Button>
      </div>

      {notice && (
        <p className={ALERT_TONES[notice.tone]} role="status">
          {notice.message}
        </p>
      )}

      <DataTable
        caption="Work experience"
        columns={columns}
        rows={data ?? []}
        isLoading={isPending}
        error={isError ? error : null}
        onRetry={refetch}
        emptyIcon="briefcase"
        emptyTitle="No roles yet"
        emptyDescription="Add the positions you want on your timeline."
        emptyAction={
          <Button size="sm" icon="plus" onClick={openCreate}>
            New role
          </Button>
        }
      />

      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        title={editingId ? "Edit role" : "New role"}
        description="Ordered by start date on the public timeline."
        submitLabel={editingId ? "Save changes" : "Add role"}
        loading={submitting}
        error={form.formError}
        size="lg"
      >
        <div className="grid gap-2 [grid-template-columns:repeat(2,minmax(0,1fr))] max-md:[grid-template-columns:minmax(0,1fr)]">
          <Input
            label="Company"
            required
            value={form.values.company}
            onChange={(event) => form.setValue("company", event.target.value)}
            error={form.errors.company}
          />
          <Input
            label="Role"
            required
            value={form.values.role}
            onChange={(event) => form.setValue("role", event.target.value)}
            error={form.errors.role}
          />
          <Select
            label="Employment type"
            value={form.values.employment_type}
            onChange={(event) => form.setValue("employment_type", event.target.value)}
            options={EMPLOYMENT_TYPES}
            error={form.errors.employment_type}
          />
          <Input
            label="Location"
            value={form.values.location}
            onChange={(event) => form.setValue("location", event.target.value)}
            error={form.errors.location}
          />
          <Input
            label="Start date"
            type="date"
            required
            value={form.values.start_date ?? ""}
            onChange={(event) => form.setValue("start_date", event.target.value)}
            error={form.errors.start_date}
          />
          <Input
            label="End date"
            type="date"
            value={form.values.end_date ?? ""}
            onChange={(event) => form.setValue("end_date", event.target.value)}
            disabled={form.values.is_current}
            error={form.errors.end_date}
            hint={form.values.is_current ? "Not needed for a current role." : undefined}
          />
          <Input
            label="Company URL"
            type="url"
            placeholder="https://"
            value={form.values.company_url}
            onChange={(event) => form.setValue("company_url", event.target.value)}
            error={form.errors.company_url}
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
          label="This is my current role"
          checked={form.values.is_current}
          onChange={(event) => toggleCurrent(event.target.checked)}
          hint="Clears the end date, which must stay empty while the role is current."
        />

        <Textarea
          label="Description"
          rows={5}
          value={form.values.description}
          onChange={(event) => form.setValue("description", event.target.value)}
          error={form.errors.description}
          hint="Markdown is supported."
        />
      </FormModal>
    </>
  );
}

// ── Education ───────────────────────────────────────────────────────────────

const EMPTY_EDUCATION = {
  institution: "",
  degree: "",
  field_of_study: "",
  start_year: "",
  end_year: "",
  grade: "",
  description: "",
};

function EducationSection() {
  const { data, isPending, isError, error, refetch } = useEducation();
  const { create, update, remove } = useEducationMutations();

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState(null);

  const form = useForm(EMPTY_EDUCATION);
  const submitting = create.isPending || update.isPending;

  function openCreate() {
    form.reset(EMPTY_EDUCATION);
    setEditingId(null);
    setNotice(null);
    setOpen(true);
  }

  function openEdit(row) {
    form.reset({
      institution: row.institution ?? "",
      degree: row.degree ?? "",
      field_of_study: row.field_of_study ?? "",
      start_year: row.start_year ?? "",
      end_year: row.end_year ?? "",
      grade: row.grade ?? "",
      description: row.description ?? "",
    });
    setEditingId(row.id);
    setNotice(null);
    setOpen(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const payload = {
      institution: form.values.institution.trim(),
      degree: form.values.degree.trim(),
      field_of_study: form.values.field_of_study.trim(),
      start_year: form.values.start_year === "" ? null : Number(form.values.start_year),
      end_year: form.values.end_year === "" ? null : Number(form.values.end_year),
      grade: form.values.grade.trim(),
      description: form.values.description,
    };

    try {
      if (editingId) await update.mutateAsync({ id: editingId, payload });
      else await create.mutateAsync(payload);
      setOpen(false);
      setNotice({
        tone: "success",
        message: editingId ? "Education updated." : "Education added.",
      });
    } catch (failure) {
      form.handleError(failure);
    }
  }

  const columns = [
    {
      key: "institution",
      header: "Institution",
      render: (row) => (
        <span className="grid gap-[6px]">
          <strong>{row.institution}</strong>
          <span className="flex flex-wrap items-center gap-[6px] text-xs tracking-wide uppercase text-ink-muted">{row.degree}</span>
        </span>
      ),
    },
    { key: "field", header: "Field", render: (row) => row.field_of_study || "—" },
    {
      key: "years",
      header: "Years",
      render: (row) => `${row.start_year ?? "—"} – ${row.end_year ?? "Present"}`,
    },
    { key: "grade", header: "Grade", render: (row) => row.grade || "—" },
    {
      key: "actions",
      render: (row) => (
        <>
          <Button variant="ghost" size="sm" icon="edit" onClick={() => openEdit(row)}>
            Edit
          </Button>
          <DeleteAction
            label={`Delete ${row.institution}`}
            title="Delete this entry?"
            description="It disappears from the education list on the About page."
            onConfirm={() => remove.mutateAsync(row.id)}
            onSuccess={() =>
              setNotice({ tone: "success", message: "Education entry deleted." })
            }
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
          <h2 className="mt-1">Education</h2>
        </div>
        <Button size="sm" icon="plus" onClick={openCreate}>
          New education
        </Button>
      </div>

      {notice && (
        <p className={ALERT_TONES[notice.tone]} role="status">
          {notice.message}
        </p>
      )}

      <DataTable
        caption="Education"
        columns={columns}
        rows={data ?? []}
        isLoading={isPending}
        error={isError ? error : null}
        onRetry={refetch}
        emptyIcon="graduation"
        emptyTitle="No education yet"
        emptyDescription="Add the degrees and courses worth listing."
        emptyAction={
          <Button size="sm" icon="plus" onClick={openCreate}>
            New education
          </Button>
        }
      />

      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        title={editingId ? "Edit education" : "New education"}
        submitLabel={editingId ? "Save changes" : "Add education"}
        loading={submitting}
        error={form.formError}
        size="lg"
      >
        <div className="grid gap-2 [grid-template-columns:repeat(2,minmax(0,1fr))] max-md:[grid-template-columns:minmax(0,1fr)]">
          <Input
            label="Institution"
            required
            value={form.values.institution}
            onChange={(event) => form.setValue("institution", event.target.value)}
            error={form.errors.institution}
          />
          <Input
            label="Degree"
            required
            value={form.values.degree}
            onChange={(event) => form.setValue("degree", event.target.value)}
            error={form.errors.degree}
          />
          <Input
            label="Field of study"
            value={form.values.field_of_study}
            onChange={(event) => form.setValue("field_of_study", event.target.value)}
            error={form.errors.field_of_study}
          />
          <Input
            label="Grade"
            value={form.values.grade}
            onChange={(event) => form.setValue("grade", event.target.value)}
            error={form.errors.grade}
            hint="Free text, e.g. 3.7/4.0."
          />
          <Input
            label="Start year"
            type="number"
            min={1950}
            max={2100}
            value={form.values.start_year}
            onChange={(event) => form.setValue("start_year", event.target.value)}
            error={form.errors.start_year}
          />
          <Input
            label="End year"
            type="number"
            min={1950}
            max={2100}
            value={form.values.end_year}
            onChange={(event) => form.setValue("end_year", event.target.value)}
            error={form.errors.end_year}
            hint="Leave empty if still studying."
          />
        </div>

        <Textarea
          label="Description"
          rows={4}
          value={form.values.description}
          onChange={(event) => form.setValue("description", event.target.value)}
          error={form.errors.description}
          hint="Markdown is supported."
        />
      </FormModal>
    </>
  );
}

// ── Page ────────────────────────────────────────────────────────────────────

export function DashboardExperiencePage() {
  useDocumentTitle("Experience");

  return (
    <>
      <DashboardHeader
        title="Experience"
        subtitle="Your work history and education, as visitors see them."
      />

      <ExperienceSection />
      <EducationSection />
    </>
  );
}

export default DashboardExperiencePage;
