/**
 * Navbar — the public header.
 *
 * Deliberately unremarkable in two ways:
 *   * `/login` is **not** in the link list (public navigation must not expose
 *     the owner door), and there is no signup link at all;
 *   * the owner-only "Dashboard" entry only renders once `isOwner` is true,
 *     which can only happen after `/auth/me/` has answered.
 *
 * Below 900px the links collapse into `MobileMenu`.
 */

import { useState } from "react";
import { NavLink } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { PUBLIC_NAV_LINKS } from "../../utils/constants";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { MobileMenu } from "./MobileMenu";

const NAV =
  "sticky top-0 z-[200] border-b border-line bg-[color-mix(in_srgb,var(--df-canvas)_88%,transparent)] backdrop-blur-[10px] backdrop-saturate-150";
const NAV_INNER =
  "mx-auto flex min-h-[72px] w-full max-w-wide items-center justify-between gap-2 px-3";
const NAV_BRAND =
  "inline-flex items-center gap-1 font-display text-lg font-semibold tracking-tight text-ink no-underline";
const NAV_BRAND_MARK =
  "grid size-4 place-items-center rounded-sm bg-accent text-sm text-on-accent";
const NAV_LINKS = "m-0 flex list-none items-center gap-1 p-0 max-lg:hidden";
const NAV_LINK =
  "relative inline-flex h-4 items-center rounded-sm px-[12px] text-sm font-medium text-ink-secondary no-underline transition-colors duration-150 ease-standard hover:bg-surface-sunken hover:text-ink active:bg-line";
const NAV_LINK_ACTIVE =
  "text-accent after:absolute after:inset-x-[12px] after:-bottom-1 after:h-[2px] after:rounded-full after:bg-accent after:content-['']";
const NAV_ACTIONS = "flex items-center gap-[6px]";
const NAV_ICON_BTN =
  "grid size-[36px] cursor-pointer place-items-center rounded-sm border border-line bg-surface text-ink-secondary transition-colors duration-150 ease-standard hover:border-accent hover:text-accent-hover active:bg-surface-sunken";
const NAV_TOGGLE = "hidden max-lg:grid";
const DRAWER_LINK =
  "flex min-h-[44px] items-center justify-between gap-1 rounded-sm px-1 text-lg font-medium text-ink no-underline transition-colors duration-150 ease-standard hover:bg-surface-sunken active:bg-line focus-visible:outline-offset-[-2px]";

export function Navbar() {
  const { isOwner, loading } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className={NAV}>
        <div className={NAV_INNER}>
          <NavLink to="/" className={NAV_BRAND} aria-label="DevFolio — home">
            <span className={NAV_BRAND_MARK} aria-hidden="true">
              DF
            </span>
            <span>DevFolio</span>
          </NavLink>

          <nav aria-label="Main">
            <ul className={NAV_LINKS}>
              {PUBLIC_NAV_LINKS.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                      [NAV_LINK, isActive && NAV_LINK_ACTIVE]
                        .filter(Boolean)
                        .join(" ")
                    }
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
              {/* No `/login` link by design; the owner entry replaces it. */}
              {!loading && isOwner && (
                <li>
                  <NavLink
                    to="/dashboard"
                    className={({ isActive }) =>
                      [NAV_LINK, isActive && NAV_LINK_ACTIVE]
                        .filter(Boolean)
                        .join(" ")
                    }
                  >
                    Dashboard
                  </NavLink>
                </li>
              )}
            </ul>
          </nav>

          <div className={NAV_ACTIONS}>
            <button
              type="button"
              className={NAV_ICON_BTN}
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
              aria-pressed={isDark}
            >
              <Icon name={isDark ? "sun" : "moon"} size={18} />
            </button>

            {!loading && isOwner && (
              <Button to="/dashboard" size="sm" variant="secondary" icon="layout">
                Dashboard
              </Button>
            )}

            <button
              type="button"
              className={[NAV_ICON_BTN, NAV_TOGGLE].join(" ")}
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation"
              aria-expanded={menuOpen}
            >
              <Icon name="menu" size={18} />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        links={[
          ...PUBLIC_NAV_LINKS,
          ...(isOwner ? [{ to: "/dashboard", label: "Dashboard", icon: "layout" }] : []),
        ]}
        footer={
          <button
            type="button"
            className={DRAWER_LINK}
            onClick={() => {
              toggleTheme();
              setMenuOpen(false);
            }}
          >
            <Icon name={isDark ? "sun" : "moon"} size={18} />
            <span>{isDark ? "Light theme" : "Dark theme"}</span>
          </button>
        }
      />
    </>
  );
}

export default Navbar;
