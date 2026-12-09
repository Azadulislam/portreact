/**
 * ProfilePage (dashboard) — the singleton profile plus the password form.
 *
 * The profile is a partial update: the request stays JSON until an avatar or a
 * résumé is chosen, at which point it becomes multipart. `full_name` is the one
 * field the server requires, and every validation message it returns arrives
 * keyed by field name, so the form renders them inline.
 */

import { useState } from "react";

import { DashboardHeader } from "../../components/dashboard";
import { Button } from "../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../components/ui/Card";
import { Checkbox, Field, Input, Textarea } from "../../components/ui/Input";
import { ImageUploader } from "../../components/ui/ImageUploader";
import {
  useChangePassword,
  useDocumentTitle,
  useForm,
  useProfile,
  useUpdateProfile,
} from "../../hooks";
import { UPLOAD_RULES } from "../../utils/constants";
import { parseApiError } from "../../utils/errors";
import {
  REQUIRED_FIELDS_MESSAGE,
  findEmptyRequiredField,
} from "../../utils/validation";

const EMPTY_PASSWORDS = { old_password: "", new_password: "", confirm: "" };

const ALERT_TONES = {
  success:
    "flex items-start gap-1 rounded-sm border border-transparent bg-success-soft p-2 text-sm text-success",
  danger:
    "flex items-start gap-1 rounded-sm border border-transparent bg-danger-soft p-2 text-sm text-danger",
  warning:
    "flex items-start gap-1 rounded-sm border border-transparent bg-warning-soft p-2 text-sm text-warning",
  info: "flex items-start gap-1 rounded-sm border border-transparent bg-info-soft p-2 text-sm text-info",
};

function profileToForm(profile) {
  return {
    full_name: profile.full_name ?? "",
    headline: profile.headline ?? "",
    bio: profile.bio ?? "",
    email: profile.email ?? "",
    phone: profile.phone ?? "",
    location: profile.location ?? "",
    github_url: profile.github_url ?? "",
    linkedin_url: profile.linkedin_url ?? "",
    x_url: profile.x_url ?? "",
    website_url: profile.website_url ?? "",
    years_of_experience: profile.years_of_experience ?? 0,
    is_available_for_hire: Boolean(profile.is_available_for_hire),
  };
}

export function DashboardProfilePage() {
  useDocumentTitle("Profile");

  const { data: profile, isPending, isError, error, refetch } = useProfile();
  const loadError = isError ? parseApiError(error).message : "";

  if (isPending) {
    return (
      <>
        <DashboardHeader title="Profile" subtitle="How you appear on the public site." />
        <Card>
          <CardBody>
            <p className="text-xs leading-normal text-ink-muted" role="status">
              Loading your profile…
            </p>
          </CardBody>
        </Card>
      </>
    );
  }

  if (isError) {
    return (
      <>
        <DashboardHeader title="Profile" subtitle="How you appear on the public site." />
        <Card>
          <CardBody>
            <p className={ALERT_TONES.danger} role="alert">
              {loadError}
            </p>
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Try again
            </Button>
          </CardBody>
        </Card>
      </>
    );
  }

  // Mounted only once the profile has loaded, so the form's initial state is
  // the server's — and a background refetch can never discard unsaved edits.
  return <ProfileForm profile={profile} />;
}

function ProfileForm({ profile }) {
  const update = useUpdateProfile();
  const changePassword = useChangePassword();

  const form = useForm(profileToForm(profile));
  const passwords = useForm(EMPTY_PASSWORDS);

  const [avatarFile, setAvatarFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [notice, setNotice] = useState(null);
  const [passwordNotice, setPasswordNotice] = useState(null);
  // Bumped by Cancel so the file controls remount and drop a chosen-but-unsaved
  // file along with its object-URL preview.
  const [uploadKey, setUploadKey] = useState(0);

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice(null);
    form.clearErrors();

    const missing = findEmptyRequiredField(event.currentTarget);
    if (missing) {
      form.setFormError(REQUIRED_FIELDS_MESSAGE);
      missing.focus();
      return;
    }

    const fields = {
      full_name: form.values.full_name.trim(),
      headline: form.values.headline.trim(),
      bio: form.values.bio,
      email: form.values.email.trim(),
      phone: form.values.phone.trim(),
      location: form.values.location.trim(),
      github_url: form.values.github_url.trim(),
      linkedin_url: form.values.linkedin_url.trim(),
      x_url: form.values.x_url.trim(),
      website_url: form.values.website_url.trim(),
      years_of_experience: Number(form.values.years_of_experience) || 0,
      is_available_for_hire: form.values.is_available_for_hire,
    };

    let payload = fields;
    if (avatarFile || resumeFile) {
      const multipart = new FormData();
      Object.entries(fields).forEach(([key, value]) => multipart.append(key, value));
      if (avatarFile) multipart.append("avatar", avatarFile);
      if (resumeFile) multipart.append("resume", resumeFile);
      payload = multipart;
    }

    try {
      await update.mutateAsync(payload);
      setAvatarFile(null);
      setResumeFile(null);
      // The chosen files are now the server's, so the controls start clean.
      setUploadKey((value) => value + 1);
      setNotice({ tone: "success", message: "Profile saved." });
    } catch (failure) {
      form.handleError(failure);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordNotice(null);
    passwords.clearErrors();

    const missing = findEmptyRequiredField(event.currentTarget);
    if (missing) {
      passwords.setFormError(REQUIRED_FIELDS_MESSAGE);
      missing.focus();
      return;
    }

    if (passwords.values.new_password !== passwords.values.confirm) {
      passwords.setFormError("The two new password entries do not match.");
      return;
    }

    try {
      const result = await changePassword.mutateAsync({
        oldPassword: passwords.values.old_password,
        newPassword: passwords.values.new_password,
      });
      passwords.reset();
      setPasswordNotice({
        tone: "success",
        message: result?.detail ?? "Password updated successfully.",
      });
    } catch (failure) {
      passwords.handleError(failure);
    }
  }

  // Cancel restores every value to the server's and drops the pending files.
  function handleReset() {
    form.reset(profileToForm(profile));
    setAvatarFile(null);
    setResumeFile(null);
    setNotice(null);
    setUploadKey((value) => value + 1);
  }

  function handlePasswordReset() {
    passwords.reset();
    setPasswordNotice(null);
  }

  return (
    <>
      <DashboardHeader title="Profile" subtitle="How you appear on the public site." />

      {notice && (
        <p className={ALERT_TONES[notice.tone]} role="status">
          {notice.message}
        </p>
      )}

      <form className="grid gap-2" onSubmit={handleSubmit} noValidate>
        <Card>
          <CardHeader
            title="Identity"
            description="Your name, title and the short introduction on the home page."
          />
          <CardBody>
            <div className="grid gap-2 [grid-template-columns:repeat(2,minmax(0,1fr))] max-md:[grid-template-columns:minmax(0,1fr)]">
              <Input
                label="Full name"
                required
                value={form.values.full_name}
                onChange={(event) => form.setValue("full_name", event.target.value)}
                error={form.errors.full_name}
              />
              <Input
                label="Headline"
                value={form.values.headline}
                onChange={(event) => form.setValue("headline", event.target.value)}
                error={form.errors.headline}
                hint="One line, e.g. Full-Stack Developer."
              />
            </div>

            <Textarea
              label="Bio"
              rows={6}
              value={form.values.bio}
              onChange={(event) => form.setValue("bio", event.target.value)}
              error={form.errors.bio}
              hint="Markdown is supported."
            />

            <Input
              label="Location"
              value={form.values.location}
              onChange={(event) => form.setValue("location", event.target.value)}
              error={form.errors.location}
              hint="Free text, e.g. Dhaka, Bangladesh."
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Contact details"
            description="Shown on the contact page. Nothing here is exposed on any other screen."
          />
          <CardBody>
            <div className="grid gap-2 [grid-template-columns:repeat(2,minmax(0,1fr))] max-md:[grid-template-columns:minmax(0,1fr)]">
              <Input
                label="Email"
                type="email"
                value={form.values.email}
                onChange={(event) => form.setValue("email", event.target.value)}
                error={form.errors.email}
              />
              <Input
                label="Phone"
                value={form.values.phone}
                onChange={(event) => form.setValue("phone", event.target.value)}
                error={form.errors.phone}
              />
            </div>

            <div className="grid gap-2 [grid-template-columns:repeat(2,minmax(0,1fr))] max-md:[grid-template-columns:minmax(0,1fr)]">
              <Input
                label="GitHub URL"
                type="url"
                placeholder="https://github.com/…"
                value={form.values.github_url}
                onChange={(event) => form.setValue("github_url", event.target.value)}
                error={form.errors.github_url}
              />
              <Input
                label="LinkedIn URL"
                type="url"
                placeholder="https://linkedin.com/in/…"
                value={form.values.linkedin_url}
                onChange={(event) => form.setValue("linkedin_url", event.target.value)}
                error={form.errors.linkedin_url}
              />
              <Input
                label="X URL"
                type="url"
                placeholder="https://x.com/…"
                value={form.values.x_url}
                onChange={(event) => form.setValue("x_url", event.target.value)}
                error={form.errors.x_url}
              />
              <Input
                label="Website URL"
                type="url"
                placeholder="https://"
                value={form.values.website_url}
                onChange={(event) => form.setValue("website_url", event.target.value)}
                error={form.errors.website_url}
              />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Files and availability"
            description="The avatar is square-cropped in the header; the résumé is downloadable from the About page."
          />
          <CardBody>
            <ImageUploader
              key={`avatar-${uploadKey}`}
              label="Avatar"
              currentUrl={profile.avatar}
              onSelect={setAvatarFile}
              onClear={() => setAvatarFile(null)}
              error={form.errors.avatar}
            />

            <Field
              label="Résumé"
              htmlFor="profile-resume"
              hint={UPLOAD_RULES.document.hint}
              error={form.errors.resume}
            >
              <input
                key={`resume-${uploadKey}`}
                id="profile-resume"
                className="w-full min-h-[44px] rounded-sm border border-line-strong bg-surface px-[12px] py-[10px] font-body text-base leading-normal text-ink transition-[border-color,box-shadow,background-color] duration-150 ease-standard enabled:hover:border-ink-muted focus-visible:border-accent focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:text-ink-muted"
                type="file"
                accept={UPLOAD_RULES.document.accept}
                onChange={(event) => setResumeFile(event.target.files?.[0] ?? null)}
              />
            </Field>
            {profile.resume && (
              <p className="text-xs leading-normal text-ink-muted">
                Current résumé:{" "}
                <a href={profile.resume} target="_blank" rel="noreferrer noopener">
                  download
                </a>
                . Choosing a new file replaces it.
              </p>
            )}

            <div className="grid gap-2 [grid-template-columns:repeat(2,minmax(0,1fr))] max-md:[grid-template-columns:minmax(0,1fr)]">
              <Input
                label="Years of experience"
                type="number"
                min={0}
                value={form.values.years_of_experience}
                onChange={(event) => form.setValue("years_of_experience", event.target.value)}
                error={form.errors.years_of_experience}
              />
            </div>

            <Checkbox
              label="I am available for hire"
              checked={form.values.is_available_for_hire}
              onChange={(event) =>
                form.setValue("is_available_for_hire", event.target.checked)
              }
              hint="Toggles the availability badge on the home page."
              error={form.errors.is_available_for_hire}
            />
          </CardBody>
        </Card>

        {form.formError && (
          <p className={ALERT_TONES.danger} role="alert">
            {form.formError}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-1 pt-1">
          <Button
            type="button"
            variant="ghost"
            onClick={handleReset}
            disabled={update.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            icon="check"
            loading={update.isPending}
            disabled={update.isPending}
          >
            Save profile
          </Button>
        </div>
      </form>

      <Card>
        <CardHeader
          title="Password"
          description="Changing the password does not sign out existing sessions."
        />
        <CardBody>
          {passwordNotice && (
            <p className={ALERT_TONES[passwordNotice.tone]} role="status">
              {passwordNotice.message}
            </p>
          )}

          <form className="grid gap-2" onSubmit={handlePasswordSubmit} noValidate>
            {passwords.formError && (
              <p className={ALERT_TONES.danger} role="alert">
                {passwords.formError}
              </p>
            )}

            <div className="grid gap-2 [grid-template-columns:repeat(2,minmax(0,1fr))] max-md:[grid-template-columns:minmax(0,1fr)]">
              <Input
                label="Current password"
                type="password"
                autoComplete="current-password"
                required
                value={passwords.values.old_password}
                onChange={(event) => passwords.setValue("old_password", event.target.value)}
                error={passwords.errors.old_password}
              />
              <Input
                label="New password"
                type="password"
                autoComplete="new-password"
                required
                value={passwords.values.new_password}
                onChange={(event) => passwords.setValue("new_password", event.target.value)}
                error={passwords.errors.new_password}
              />
              <Input
                label="Repeat new password"
                type="password"
                autoComplete="new-password"
                required
                value={passwords.values.confirm}
                onChange={(event) => passwords.setValue("confirm", event.target.value)}
                error={passwords.errors.confirm}
              />
            </div>

            <div className="flex flex-wrap justify-end gap-1 pt-1">
              <Button
                type="button"
                variant="ghost"
                onClick={handlePasswordReset}
                disabled={changePassword.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="secondary"
                icon="lock"
                loading={changePassword.isPending}
                disabled={changePassword.isPending}
              >
                Change password
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </>
  );
}

export default DashboardProfilePage;
