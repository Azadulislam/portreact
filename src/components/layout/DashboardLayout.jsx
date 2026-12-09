/**
 * DashboardLayout — the owner-only shell.
 *
 * The sidebar is the navigation; the same links render as a horizontal
 * scroller on narrow screens. Counts for the two moderation queues come from
 * the cached `/dashboard/stats/` payload, so the owner can see that something
 * is waiting without opening the page.
 */

import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useDashboardStats } from "../../hooks";
import { DASHBOARD_NAV_LINKS } from "../../utils/constants";
import { Button } from "../ui/Button";
import { Footer } from "./Footer";
import { Icon } from "../ui/Icon";

const NAV =
  "sticky top-0 z-[200] border-b border-line bg-[color-mix(in_srgb,var(--df-canvas)_88%,transparent)] backdrop-blur-[10px] backdrop-saturate-150";
const NAV_INNER =
  "mx-auto flex min-h-[72px] w-full max-w-wide items-center justify-between gap-2 px-3";
const NAV_BRAND =
  "inline-flex items-center gap-1 font-display text-lg font-semibold tracking-tight text-ink no-underline";
const NAV_BRAND_MARK =
  "grid size-4 place-items-center rounded-sm bg-accent text-sm text-on-accent";
const NAV_ACTIONS = "flex items-center gap-[6px]";
const OWNER_BADGE =
  "inline-flex items-center gap-1 whitespace-nowrap rounded-sm border border-accent-soft-line bg-accent-soft px-1 py-[6px] text-xs font-semibold uppercase leading-none tracking-wide text-accent";
const SHELL =
  "mx-auto grid w-full max-w-wide gap-3 p-3 [grid-template-columns:176px_minmax(0,1fr)] max-xl:[grid-template-columns:minmax(0,1fr)]";
const SHELL_SIDEBAR =
  "sticky top-[96px] flex flex-col gap-2 rounded-sm border border-line bg-surface p-2 max-xl:hidden";
const SHELL_NAV = "grid gap-[2px] m-0 list-none p-0";
const SHELL_NAV_LINK =
  "flex min-h-4 items-center gap-1 rounded-sm px-1 text-sm font-medium text-ink-secondary no-underline transition-colors duration-150 ease-standard hover:bg-surface-sunken hover:text-ink active:bg-line focus-visible:outline-offset-[-2px]";
const SHELL_NAV_LINK_ACTIVE = "bg-accent-soft text-accent";
const SHELL_BADGE =
  "ms-auto rounded-sm bg-warning-soft px-[6px] py-[2px] text-xs font-semibold text-warning";
const SHELL_MOBILE_NAV = "mb-2 hidden gap-[6px] overflow-x-auto pb-1 max-xl:flex";

function useBadgeCounts() {
  const { isOwner } = useAuth();
  const { data } = useDashboardStats({ enabled: isOwner });
  return {
    "/dashboard/comments": data?.pending_comments ?? 0,
    "/dashboard/messages": data?.unread_messages ?? 0,
  };
}

function NavItems({ badges, onNavigate }) {
  return DASHBOARD_NAV_LINKS.map((link) => {
    const count = badges[link.to] ?? 0;
    return (
      <li key={link.to}>
        <NavLink
          to={link.to}
          end={link.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            [SHELL_NAV_LINK, isActive && SHELL_NAV_LINK_ACTIVE]
              .filter(Boolean)
              .join(" ")
          }
        >
          <Icon name={link.icon} size={18} />
          <span>{link.label}</span>
          {count > 0 && (
            <span className={SHELL_BADGE} aria-label={`${count} waiting`}>
              {count}
            </span>
          )}
        </NavLink>
      </li>
    );
  });
}

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const badges = useBadgeCounts();

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <>
      <header className={NAV}>
        <div className={NAV_INNER}>
          <NavLink to="/" className={NAV_BRAND}>
            <span className={NAV_BRAND_MARK} aria-hidden="true">
              DF
            </span>
            <span>DevFolio</span>
            <span className={OWNER_BADGE}>Owner</span>
          </NavLink>

          <div className={NAV_ACTIONS}>
            <Button to="/" size="sm" variant="ghost" icon="globe">
              View site
            </Button>
            <Button
              size="sm"
              variant="secondary"
              icon="log-out"
              onClick={handleLogout}
            >
              Log out
            </Button>
          </div>
        </div>
      </header>

      <div className={SHELL}>
        <aside className={SHELL_SIDEBAR} aria-label="Dashboard">
          <div>
            <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">
              Signed in as
            </p>
            <p className="text-sm font-medium text-ink">
              {user?.username}
            </p>
          </div>
          <nav aria-label="Dashboard sections">
            <ul className={SHELL_NAV}>
              <NavItems badges={badges} />
            </ul>
          </nav>
        </aside>

        <main id="main" className="min-w-0">
          <nav className={SHELL_MOBILE_NAV} aria-label="Dashboard sections">
            <NavItems badges={badges} />
          </nav>
          <Outlet />
        </main>
      </div>

      <Footer />
    </>
  );
}

export default DashboardLayout;
