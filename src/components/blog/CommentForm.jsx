/**
 * CommentForm — public comment submission.
 *
 * The backend forces `is_approved: false` on every submission, so after a
 * successful POST the form is replaced by the server's own `detail`
 * ("Your comment is awaiting approval."). Nothing here may imply the comment
 * is already live.
 */

import { useState } from "react";

import { useCreateComment } from "../../hooks";
import { parseApiError } from "../../utils/errors";
import { Button } from "../ui/Button";
import { Input, Textarea } from "../ui/Input";

const EMPTY = { name: "", email: "", website: "", content: "" };

export function CommentForm({ slug, parentId = null, onCancel }) {
  const [values, setValues] = useState(EMPTY);
  const [submitted, setSubmitted] = useState(null);
  const create = useCreateComment(slug);

  const error = create.isError ? parseApiError(create.error) : null;
  const fieldErrors = error?.fieldErrors ?? {};

  function update(key) {
    return (event) => setValues((current) => ({ ...current, [key]: event.target.value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    create.mutate(
      {
        name: values.name.trim(),
        email: values.email.trim(),
        website: values.website.trim() || null,
        content: values.content.trim(),
        parent: parentId,
      },
      {
        onSuccess: (result) => {
          setSubmitted(result?.detail ?? "Your comment is awaiting approval.");
          setValues(EMPTY);
        },
      },
    );
  }

  if (submitted) {
    return (
      <div
        className="flex items-start gap-1 p-2 border border-transparent rounded-sm bg-success-soft text-sm text-success"
        role="status"
      >
        {submitted}
      </div>
    );
  }

  return (
    <form className="grid gap-2" onSubmit={handleSubmit} noValidate>
      {error && !Object.keys(fieldErrors).length && (
        <p
          className="flex items-start gap-1 p-2 border border-transparent rounded-sm bg-danger-soft text-sm text-danger"
          role="alert"
        >
          {error.message}
        </p>
      )}

      <div className="grid gap-2 [grid-template-columns:repeat(2,minmax(0,1fr))] max-md:[grid-template-columns:minmax(0,1fr)]">
        <Input
          label="Name"
          name="name"
          required
          autoComplete="name"
          value={values.name}
          onChange={update("name")}
          error={fieldErrors.name}
          hint="Shown publicly with your comment."
        />
        <Input
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
          value={values.email}
          onChange={update("email")}
          error={fieldErrors.email}
          hint="Never published — the owner needs it to reply."
        />
      </div>

      <Input
        label="Website"
        name="website"
        type="url"
        placeholder="https://"
        value={values.website}
        onChange={update("website")}
        error={fieldErrors.website}
      />

      <Textarea
        label="Comment"
        name="content"
        required
        rows={4}
        value={values.content}
        onChange={update("content")}
        error={fieldErrors.content}
        hint="Between 5 and 1000 characters."
      />

      <div className="flex flex-wrap justify-end gap-1 pt-1">
        {onCancel && (
          <Button variant="ghost" onClick={onCancel} disabled={create.isPending}>
            Cancel
          </Button>
        )}
        <Button type="submit" icon="send" loading={create.isPending}>
          {parentId ? "Post reply" : "Post comment"}
        </Button>
      </div>
    </form>
  );
}

export default CommentForm;
