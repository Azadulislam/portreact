/**
 * ContactCta — the closing call to action on the home page.
 *
 * It links to `/contact` rather than embedding a second copy of the form: one
 * contact form means one place where throttling and validation behave in a way
 * a visitor can predict.
 */

import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

export function ContactCta({ profile }) {
  const available = Boolean(profile?.is_available_for_hire);

  return (
    <section className="pt-4 pb-6" aria-labelledby="contact-cta-heading">
      <div className="mx-auto w-full max-w-default px-3">
        <div className="grid gap-1 rounded-sm border border-line bg-surface-sunken p-4">
          <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">Contact</p>
          <h2 className="mt-1" id="contact-cta-heading">
            {available ? "Let's work together" : "Get in touch"}
          </h2>
          <p className="max-w-[68ch] text-ink-secondary">
            {available
              ? "I am open to new projects and roles. Tell me what you are building and I will get back to you."
              : "Have a question or an idea worth discussing? Send a note and I will get back to you."}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Button to="/contact" icon="send">
              Contact me
            </Button>
            {profile?.email && (
              <a
                className="inline-flex items-center gap-[6px] text-sm text-ink-secondary"
                href={`mailto:${profile.email}`}
              >
                <Icon name="mail" size={16} />
                {profile.email}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ContactCta;
