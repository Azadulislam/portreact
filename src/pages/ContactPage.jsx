/**
 * ContactPage — the public contact form plus the owner's published details.
 *
 * Submission is throttled to 3/hour per IP, so a 429 is an expected outcome
 * rather than a bug: the form states the limit up front and renders the
 * throttling copy when it happens (F-11).
 */

import { useRef, useState } from "react";

import { PageContainer } from "../components/layout/PageContainer";
import { Button } from "../components/ui/Button";
import { Card, CardBody, CardHeader } from "../components/ui/Card";
import { Icon } from "../components/ui/Icon";
import { Input, Textarea } from "../components/ui/Input";
import { Skeleton, SkeletonGroup } from "../components/ui/Skeleton";
import { useDocumentTitle, useProfile, useSubmitContactMessage } from "../hooks";
import { parseApiError } from "../utils/errors";

const EMPTY = { name: "", email: "", subject: "", message: "" };

// The client rules mirror the backend serializer (`apps/contact`), so a bad
// submission is caught before the round trip: `name`/`subject` copy the model
// max lengths and `message` copies MESSAGE_MIN/MAX_LENGTH from the serializer.
const FIELD_ORDER = ["name", "email", "subject", "message"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_MAX_LENGTH = 120;
const SUBJECT_MAX_LENGTH = 160;
const MESSAGE_MIN_LENGTH = 10;
const MESSAGE_MAX_LENGTH = 2000;

function validate(values) {
  const errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (!name) {
    errors.name = "Name is required.";
  } else if (name.length > NAME_MAX_LENGTH) {
    errors.name = `Name must be at most ${NAME_MAX_LENGTH} characters.`;
  }

  if (!email) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!subject) {
    errors.subject = "Subject is required.";
  } else if (subject.length > SUBJECT_MAX_LENGTH) {
    errors.subject = `Subject must be at most ${SUBJECT_MAX_LENGTH} characters.`;
  }

  if (!message) {
    errors.message = "Message is required.";
  } else if (message.length < MESSAGE_MIN_LENGTH || message.length > MESSAGE_MAX_LENGTH) {
    errors.message = `Message must be between ${MESSAGE_MIN_LENGTH} and ${MESSAGE_MAX_LENGTH} characters.`;
  }

  return errors;
}

const SOCIAL_FIELDS = [
  { key: "github_url", label: "GitHub", icon: "github" },
  { key: "linkedin_url", label: "LinkedIn", icon: "linkedin" },
  { key: "x_url", label: "X", icon: "x" },
  { key: "website_url", label: "Website", icon: "globe" },
];

export function ContactPage() {
  useDocumentTitle("Contact");

  const profile = useProfile();
  const submit = useSubmitContactMessage();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState("");
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const subjectRef = useRef(null);
  const messageRef = useRef(null);
  const fieldRefs = { name: nameRef, email: emailRef, subject: subjectRef, message: messageRef };

  const error = submit.isError ? parseApiError(submit.error) : null;
  const fieldErrors = error?.fieldErrors ?? {};
  // Local rules and the server's `fieldErrors` are merged for display, but a
  // field the server rejected wins so the user sees why the API refused it.
  const displayErrors = { ...errors, ...fieldErrors };

  function update(key) {
    return (event) => {
      setValues((current) => ({ ...current, [key]: event.target.value }));
      // Clear the field's message as soon as it is edited again.
      setErrors((current) => {
        if (!current[key]) return current;
        const next = { ...current };
        delete next[key];
        return next;
      });
    };
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validate(values);
    setErrors(nextErrors);

    const firstInvalid = FIELD_ORDER.find((key) => nextErrors[key]);
    if (firstInvalid) {
      fieldRefs[firstInvalid].current?.focus();
      return;
    }

    submit.mutate(
      {
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      },
      {
        onSuccess: (result) => {
          setSent(result?.detail ?? "Thanks! Your message has been sent.");
          setValues(EMPTY);
        },
      },
    );
  }

  const contact = profile.data;

  return (
    <PageContainer
      eyebrow="Say hello"
      title="Contact"
      lead="Have a project, a question or a role in mind? Send a message and I will get back to you."
    >
      <div className="grid items-start gap-4 [grid-template-columns:minmax(0,1.4fr)_minmax(0,1fr)] max-lg:[grid-template-columns:minmax(0,1fr)]">
        <Card>
          <CardHeader
            title="Send a message"
            description="Three messages per hour from the same connection, so make them count."
          />
          <CardBody>
            {sent ? (
              <div className="flex items-start gap-1 rounded-sm border border-transparent bg-success-soft p-2 text-sm text-success" role="status">
                {sent}
              </div>
            ) : (
              <form className="grid gap-2" onSubmit={handleSubmit} noValidate>
                {error && !Object.keys(fieldErrors).length && (
                  // `parseApiError` already maps 429 to the friendly throttling
                  // copy, so the message is never invented here.
                  <p className="flex items-start gap-1 rounded-sm border border-transparent bg-danger-soft p-2 text-sm text-danger" role="alert">
                    {error.message}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2 max-md:grid-cols-1">
                  <Input
                    label="Name"
                    name="name"
                    ref={nameRef}
                    required
                    autoComplete="name"
                    value={values.name}
                    onChange={update("name")}
                    error={displayErrors.name}
                  />
                  <Input
                    label="Email"
                    name="email"
                    ref={emailRef}
                    type="email"
                    required
                    autoComplete="email"
                    value={values.email}
                    onChange={update("email")}
                    error={displayErrors.email}
                  />
                </div>

                <Input
                  label="Subject"
                  name="subject"
                  ref={subjectRef}
                  required
                  value={values.subject}
                  onChange={update("subject")}
                  error={displayErrors.subject}
                />

                <Textarea
                  label="Message"
                  name="message"
                  ref={messageRef}
                  required
                  rows={6}
                  value={values.message}
                  onChange={update("message")}
                  error={displayErrors.message}
                  hint="Between 10 and 2000 characters."
                />

                <div className="flex flex-wrap justify-end gap-1 pt-1">
                  <Button type="submit" icon="send" loading={submit.isPending}>
                    Send message
                  </Button>
                </div>
              </form>
            )}
          </CardBody>
        </Card>

        <aside aria-labelledby="contact-details">
          <Card>
            <CardHeader title="Direct" />
            <CardBody>
              {profile.isPending ? (
                <SkeletonGroup label="Loading contact details">
                  <Skeleton height={16} width="70%" />
                  <Skeleton height={16} width="55%" />
                </SkeletonGroup>
              ) : (
                <ul className="m-0 grid list-none gap-2 p-0" id="contact-details">
                  {contact?.email && (
                    <li className="flex items-start gap-1 text-sm text-ink-secondary [&_strong]:block [&_strong]:text-xs [&_strong]:tracking-wide [&_strong]:uppercase [&_strong]:text-ink">
                      <Icon name="mail" size={18} />
                      <span>
                        <strong>Email</strong>
                        <a href={`mailto:${contact.email}`}>{contact.email}</a>
                      </span>
                    </li>
                  )}
                  {contact?.phone && (
                    <li className="flex items-start gap-1 text-sm text-ink-secondary [&_strong]:block [&_strong]:text-xs [&_strong]:tracking-wide [&_strong]:uppercase [&_strong]:text-ink">
                      <Icon name="phone" size={18} />
                      <span>
                        <strong>Phone</strong>
                        <a href={`tel:${contact.phone}`}>{contact.phone}</a>
                      </span>
                    </li>
                  )}
                  {contact?.location && (
                    <li className="flex items-start gap-1 text-sm text-ink-secondary [&_strong]:block [&_strong]:text-xs [&_strong]:tracking-wide [&_strong]:uppercase [&_strong]:text-ink">
                      <Icon name="map-pin" size={18} />
                      <span>
                        <strong>Location</strong>
                        {contact.location}
                      </span>
                    </li>
                  )}
                  {SOCIAL_FIELDS.filter((field) => contact?.[field.key]).map((field) => (
                    <li className="flex items-start gap-1 text-sm text-ink-secondary [&_strong]:block [&_strong]:text-xs [&_strong]:tracking-wide [&_strong]:uppercase [&_strong]:text-ink" key={field.key}>
                      <Icon name={field.icon} size={18} />
                      <span>
                        <strong>{field.label}</strong>
                        <a href={contact[field.key]} target="_blank" rel="noreferrer noopener">
                          {contact[field.key].replace(/^https?:\/\//, "")}
                        </a>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </aside>
      </div>
    </PageContainer>
  );
}

export default ContactPage;
