/**
 * Hero — the top of the home page.
 *
 * Everything it shows comes from `GET /api/profile/`; it renders a neutral
 * fallback rather than inventing placeholder copy when the profile is empty.
 */

import { truncate } from "../../utils/format";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

/** Every profile URL the hero can surface, in the order they are shown. */
const SOCIAL_FIELDS = [
  { key: "github_url", label: "GitHub", icon: "github" },
  { key: "linkedin_url", label: "LinkedIn", icon: "linkedin" },
  { key: "x_url", label: "X", icon: "x" },
  { key: "website_url", label: "Website", icon: "globe" },
];

const ICON_LINK =
  "inline-flex size-4 items-center justify-center rounded-full border border-line bg-surface text-ink-secondary no-underline transition-colors duration-150 ease-standard hover:border-accent hover:text-accent-hover active:bg-accent-soft";

export function Hero({ profile, stats = [] }) {
  // `||` rather than `??`: an unsaved profile returns `""`, not `null`, and an
  // empty `<h1>` would be a heading with no accessible name.
  const name = profile?.full_name?.trim() || "Your name";

  // The pitch is the opening paragraph of the biography, cut short so the hero
  // stays a summary rather than a second copy of the about page.
  const pitch = truncate((profile?.bio ?? "").split(/\n{2,}/)[0], 220);

  const socials = SOCIAL_FIELDS.filter((field) => profile?.[field.key]).map((field) => ({
    ...field,
    href: profile[field.key],
  }));
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <section className="pt-6 pb-5">
      <div className="mx-auto grid w-full max-w-default items-center gap-4 px-3 [grid-template-columns:minmax(0,1.5fr)_minmax(0,1fr)] max-lg:[grid-template-columns:minmax(0,1fr)]">
        <div>
          <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">
            {profile?.is_available_for_hire ? "Available for work" : "Portfolio"}
          </p>
          <h1 className="mt-1">{name}</h1>
          {profile?.headline && (
            <p className="mt-1 text-accent font-display text-xl font-medium">{profile.headline}</p>
          )}
          {pitch && <p className="max-w-[58ch] mt-2 text-ink-secondary text-lg">{pitch}</p>}

          <div className="flex flex-wrap gap-1 mt-3">
            <Button to="/projects" icon="folder">
              View Projects
            </Button>
            {profile?.resume && (
              <Button href={profile.resume} variant="secondary" icon="download">
                Download Resume
              </Button>
            )}
          </div>

          <ul className="flex flex-wrap gap-2 mt-2 text-ink-muted text-sm list-none p-0 [&>li]:inline-flex [&>li]:items-center [&>li]:gap-[6px]">
            {profile?.location && (
              <li>
                <Icon name="map-pin" size={16} />
                {profile.location}
              </li>
            )}
            {profile?.email && (
              <li>
                <Icon name="mail" size={16} />
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </li>
            )}
          </ul>

          {socials.length > 0 && (
            <ul className="flex flex-wrap gap-1 mt-2 list-none p-0">
              {socials.map((social) => (
                <li key={social.key}>
                  <a
                    className={ICON_LINK}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={social.label}
                  >
                    <Icon name={social.icon} size={18} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="grid justify-items-center gap-2 max-lg:order-[-1]">
          {profile?.avatar ? (
            <img
              className="size-15 rounded-full border border-line bg-surface-sunken object-cover"
              src={profile.avatar}
              alt={`Portrait of ${name}`}
            />
          ) : (
            <span
              className="grid size-15 place-items-center rounded-full border border-line bg-surface-sunken font-display text-2xl text-ink-muted"
              aria-hidden="true"
            >
              {initials || "DF"}
            </span>
          )}

          {stats.length > 0 && (
            <dl className="grid w-full gap-2 text-center [grid-template-columns:repeat(3,minmax(0,1fr))]">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-ink-muted text-xs tracking-wide uppercase">{stat.label}</dt>
                  <dd className="block font-display text-2xl font-semibold tabular-nums">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}

export default Hero;
