/**
 * PostFormPage — one screen for both "new post" and "edit post".
 *
 * The owner is the only author, so `author` is never sent: the backend assigns
 * it. `slug`, `published_at`, `views_count` and `reading_time` are read-only on
 * the server, and `status` is sent explicitly so a post can be saved as a draft
 * and published later. When the status is PUBLISHED the server enforces the
 * publication rules and its messages land under the offending field.
 */

import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { PostBody } from "../../components/blog/PostBody";
import { DashboardHeader, OptionChips } from "../../components/dashboard";
import { Button } from "../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import { ErrorState } from "../../components/ui/ErrorState";
import { ImageUploader } from "../../components/ui/ImageUploader";
import { Checkbox, Input, Select, Textarea } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { Skeleton, SkeletonGroup } from "../../components/ui/Skeleton";
import {
  useCategories,
  useCreatePost,
  useDocumentTitle,
  useForm,
  usePost,
  useTags,
  useUpdatePost,
} from "../../hooks";
import { POST_STATUSES } from "../../utils/constants";

export function PostFormPage() {
  const { slug } = useParams();
  const isEdit = Boolean(slug);

  useDocumentTitle(isEdit ? "Edit post" : "New post");

  const post = usePost(slug);

  if (isEdit && post.isPending) {
    return (
      <>
        <DashboardHeader title="Edit post" />
        <SkeletonGroup label="Loading the post">
          <Skeleton height={40} />
          <Skeleton height={200} />
          <Skeleton height={40} width="40%" />
        </SkeletonGroup>
      </>
    );
  }

  if (isEdit && post.isError) {
    return (
      <>
        <DashboardHeader title="Edit post" />
        <ErrorState
          error={post.error}
          title="That post could not be loaded"
          onRetry={post.refetch}
        />
        <p className="mt-2">
          <Button to="/dashboard/posts" variant="secondary" icon="arrow-left">
            All posts
          </Button>
        </p>
      </>
    );
  }

  // Remounting on a slug change keeps the fields in step with the loaded post
  // without an effect that would overwrite the owner's unsaved edits.
  return (
    <PostForm key={slug ?? "new"} slug={slug} isEdit={isEdit} post={post.data ?? null} />
  );
}

function PostForm({ slug, isEdit, post }) {
  const navigate = useNavigate();

  const categories = useCategories();
  const tags = useTags();

  const create = useCreatePost();
  const update = useUpdatePost();

  const { values, setValue, errors, formError, handleError } = useForm({
    title: post?.title ?? "",
    excerpt: post?.excerpt ?? "",
    content: post?.content ?? "",
    category: post?.category?.id ? String(post.category.id) : "",
    status: post?.status ?? "DRAFT",
    isFeatured: Boolean(post?.is_featured),
  });
  const [tagIds, setTagIds] = useState(() => (post?.tags ?? []).map((tag) => tag.id));
  const [coverFile, setCoverFile] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const submitting = create.isPending || update.isPending;

  /**
   * JSON for the common case; `FormData` only when a cover image is being
   * uploaded, because that request has to be multipart.
   */
  function buildPayload() {
    const fields = {
      title: values.title.trim(),
      excerpt: values.excerpt.trim(),
      content: values.content,
      category: values.category ? Number(values.category) : null,
      tags: tagIds,
      status: values.status,
      is_featured: values.isFeatured,
    };

    if (!coverFile) return fields;

    const form = new FormData();
    Object.entries(fields).forEach(([key, value]) => {
      if (value === null || value === undefined) return;
      if (Array.isArray(value)) value.forEach((entry) => form.append(key, entry));
      else form.append(key, value);
    });
    form.append("cover_image", coverFile);
    return form;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setPreviewOpen(false);
    try {
      const payload = buildPayload();
      if (isEdit) await update.mutateAsync({ slug, payload });
      else await create.mutateAsync(payload);
      navigate("/dashboard/posts", { replace: true });
    } catch (failure) {
      handleError(failure);
    }
  }

  const categoryOptions = (categories.data ?? []).map((category) => ({
    value: String(category.id),
    label: category.name,
  }));

  const tagOptions = (tags.data ?? []).map((tag) => ({
    value: tag.id,
    label: tag.name,
  }));

  return (
    <>
      <DashboardHeader
        title={isEdit ? "Edit post" : "New post"}
        subtitle={
          isEdit
            ? `Editing /${slug} · ${post?.reading_time ?? 0} min read`
            : "Save it as a draft now and publish when it is ready."
        }
        actions={
          <>
            {isEdit && (
              <Button to={`/blog/${slug}`} size="sm" variant="ghost" icon="external-link">
                View
              </Button>
            )}
            <Button to="/dashboard/posts" size="sm" variant="secondary" icon="arrow-left">
              All posts
            </Button>
          </>
        }
      />

      <form className="grid gap-2" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="flex items-start gap-1 rounded-sm border border-transparent bg-danger-soft p-2 text-sm text-danger" role="alert">
            {formError}
          </p>
        )}

        <Card>
          <CardHeader title="Content" />
          <CardBody>
            <div className="grid gap-2 [grid-template-columns:repeat(2,minmax(0,1fr))] max-md:[grid-template-columns:minmax(0,1fr)]">
              <Input
                label="Title"
                name="title"
                required
                className="col-span-full"
                value={values.title}
                onChange={(event) => setValue("title", event.target.value)}
                error={errors.title}
                hint="At least 5 characters. The slug is generated on the server."
              />

              <Textarea
                label="Excerpt"
                name="excerpt"
                rows={2}
                className="col-span-full"
                value={values.excerpt}
                onChange={(event) => setValue("excerpt", event.target.value)}
                error={errors.excerpt}
                hint="Shown in listings. Up to 300 characters."
              />

              <Textarea
                label="Content"
                name="content"
                rows={16}
                className="col-span-full"
                value={values.content}
                onChange={(event) => setValue("content", event.target.value)}
                error={errors.content}
                hint="Markdown. A published post needs at least 100 characters."
              />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Organisation" />
          <CardBody>
            <div className="grid gap-2 [grid-template-columns:repeat(2,minmax(0,1fr))] max-md:[grid-template-columns:minmax(0,1fr)]">
              <Select
                label="Category"
                name="category"
                placeholder="No category"
                value={values.category}
                onChange={(event) => setValue("category", event.target.value)}
                options={categoryOptions}
                error={errors.category}
                hint="Required before a post can be published."
              />

              <Select
                label="Status"
                name="status"
                value={values.status}
                onChange={(event) => setValue("status", event.target.value)}
                options={POST_STATUSES}
                error={errors.status}
              />

              <div className="col-span-full">
                <OptionChips
                  legend="Tags"
                  hint="Used for the public tag filter."
                  options={tagOptions}
                  value={tagIds}
                  onChange={setTagIds}
                  error={errors.tags}
                  emptyLabel="No tags exist yet — create some under Taxonomy."
                />
              </div>

              <div className="col-span-full">
                <ImageUploader
                  label="Cover image"
                  currentUrl={post?.cover_image ?? null}
                  onSelect={setCoverFile}
                  onClear={() => setCoverFile(null)}
                  error={errors.cover_image}
                />
              </div>

              <div className="col-span-full">
                <Checkbox
                  label="Feature this post"
                  checked={values.isFeatured}
                  onChange={(event) => setValue("isFeatured", event.target.checked)}
                  hint="Featured posts can be promoted on the home page."
                />
              </div>
            </div>
          </CardBody>
        </Card>

        <div className="flex flex-wrap justify-end gap-1 pt-1">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setPreviewOpen(true)}
            disabled={!values.content}
            icon="eye"
          >
            Preview content
          </Button>
          <Button to="/dashboard/posts" variant="secondary">
            Cancel
          </Button>
          <Button type="submit" loading={submitting} icon="check">
            {isEdit ? "Save changes" : "Create post"}
          </Button>
        </div>
      </form>

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Content preview"
        description="Exactly what a visitor will read, minus the page chrome."
        size="lg"
      >
        <PostBody content={values.content} />
      </Modal>
    </>
  );
}

export default PostFormPage;
