/**
 * Footer — brand, the public link groups and the profile's social links.
 *
 * Social links come from `GET /api/profile/` (already cached by the home page),
 * so the footer never hard-codes a handle that the owner later changes.
 */

import { NavLink } from "react-router-dom";

import { useProfile } from "../../hooks";
import { PUBLIC_NAV_LINKS } from "../../utils/constants";
import { Icon } from "../ui/Icon";

const SOCIAL_FIELDS = [
  { key: "github_url", label: "GitHub", icon: "github" },
  { key: "linkedin_url", label: "LinkedIn", icon: "linkedin" },
  { key: "x_url", label: "X", icon: "x" },
  { key: "website_url", label: "Website", icon: "globe" },
];

const FOOTER = "mt-7 border-t border-line bg-surface";
const FOOTER_INNER =
  "mx-auto grid w-full max-w-wide gap-4 bg-transparent px-3 pt-5 pb-4 [grid-template-columns:minmax(0,1.4fr)_repeat(2,minmax(0,1fr))] max-md:[grid-template-columns:minmax(0,1fr)] max-md:gap-3";
const NAV_BRAND =
  "inline-flex items-center gap-1 font-display text-lg font-semibold tracking-tight text-ink no-underline";
const NAV_BRAND_MARK =
  "grid size-4 place-items-center rounded-sm bg-accent text-sm text-on-accent";
const FOOTER_TAGLINE = "mt-1 max-w-[40ch] text-sm text-ink-secondary";
const FOOTER_HEADING = "mb-1 text-xs font-semibold tracking-wide uppercase text-ink";
const FOOTER_LIST = "grid gap-[6px] m-0 list-none p-0";
const FOOTER_LINK =
  "text-sm text-ink-secondary no-underline hover:text-accent-hover hover:underline active:text-accent-active";
const FOOTER_BOTTOM =
  "mx-auto flex w-full max-w-wide flex-wrap items-center justify-between gap-1 border-t border-line px-3 py-2 text-xs text-ink-muted";
const FOOTER_SOCIAL = "flex gap-[6px] m-0 list-none p-0";
const CLUSTER = "flex flex-wrap items-center gap-1";

export function Footer() {
  const { data: profile } = useProfile();
  const socials = SOCIAL_FIELDS.filter((field) => profile?.[field.key]);
  const year = new Date().getFullYear();

  return (
    <footer className={FOOTER}>
      <div className={FOOTER_INNER}>
        <div>
          <p className={NAV_BRAND}>
            <span className={NAV_BRAND_MARK} aria-hidden="true">
              DF
            </span>
            <span>DevFolio</span>
          </p>
          <p className={FOOTER_TAGLINE}>
            {profile?.headline?.trim() ||
              "A portfolio and blog built with Django REST Framework and React."}
          </p>
        </div>

        <div>
          <h2 className={FOOTER_HEADING}>Explore</h2>
          <ul className={FOOTER_LIST}>
            {PUBLIC_NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} className={FOOTER_LINK}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className={FOOTER_HEADING}>Elsewhere</h2>
          {socials.length ? (
            <ul className={FOOTER_LIST}>
              {socials.map((field) => (
                <li key={field.key}>
                  <a
                    className={FOOTER_LINK}
                    href={profile[field.key]}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {field.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className={FOOTER_LINK}>No links published yet.</p>
          )}
        </div>
      </div>

      <div className={FOOTER_BOTTOM}>
        <span>© {year} {profile?.full_name?.trim() || "DevFolio"}. All rights reserved.</span>
        <ul className={FOOTER_SOCIAL}>
          {profile?.email && (
            <li>
              <a className={FOOTER_LINK} href={`mailto:${profile.email}`}>
                <span className={CLUSTER}>
                  <Icon name="mail" size={16} />
                  Email
                </span>
              </a>
            </li>
          )}
        </ul>
      </div>
    </footer>
  );
}

export default Footer;
