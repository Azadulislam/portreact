# DevFolio — Frontend (React + Vite)

The React client for **DevFolio**, a single-owner portfolio + blog. Visitors can
browse the portfolio, read published posts, search/filter/sort, like a post, post
a moderated comment, and send a contact message. The owner — the site's only
account — additionally gets a protected dashboard to manage every resource.

Every piece of content on the site is fetched from the Django REST API; nothing
is hard-coded in the React source. Hiding the owner UI is a convenience only —
all authorization is enforced by the backend.

## Tech stack

| Package | Version | Role |
|---|---|---|
| `react` / `react-dom` | 18.3 | UI runtime |
| `vite` | 8.3 | Dev server + production build |
| `react-router-dom` | 6.30 | Routing (`PublicLayout` / `DashboardLayout`) |
| `@tanstack/react-query` | 5.62 | All server state (queries + mutations, cache invalidation) |
| `axios` | 1.7 | Single configured HTTP instance (`src/api/axios.js`) |
| `tailwindcss` + `@tailwindcss/vite` | 4.3 | Styling; design tokens live in `@theme` |
| `react-markdown` + `remark-gfm` | 9.0 / 4.0 | Renders post Markdown (no `rehype-raw`, no raw HTML) |
| `eslint` | 10.10 | Linting (`npm run lint`) |

## Getting started

```powershell
# 1. Install dependencies
npm install

# 2. Create your local environment file
copy .env.example .env
# VITE_API_URL must point at the backend, including the /api prefix:
#   VITE_API_URL=http://127.0.0.1:8000/api

# 3. Run the dev server
npm run dev        # http://localhost:5173
```

The backend must be running at `VITE_API_URL` and its `CORS_ALLOWED_ORIGINS`
must list this frontend origin (`http://localhost:5173`, `http://127.0.0.1:5173`).

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint across the project |

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | Yes | Base URL of the DevFolio API, including `/api` and with **no** trailing slash. Read once in `src/api/axios.js`; never hard-coded in a component. |

`.env` is git-ignored; `.env.example` documents the key.

## Routes

### Public

| Route | Page |
|---|---|
| `/` | Home — hero, about preview, skills, experience timeline, 3 featured projects, 3 latest posts, contact CTA |
| `/projects` | Projects list — search, category filter, sort, pagination |
| `/projects/:slug` | Project detail |
| `/blog` | Blog list — search, category chips, tag filter, sort, pagination |
| `/blog/:slug` | Blog detail — content, like, share, comments, related posts |
| `/about` | Full bio, education, experience, skills, résumé download |
| `/contact` | Contact form |
| `*` | Styled 404 with a link home |
| `/login` | Owner sign-in — **not linked from any public UI**; reachable only by typing the URL |

### Protected (owner only, wrapped in `ProtectedRoute`)

| Route | Page |
|---|---|
| `/dashboard` | Stats overview |
| `/dashboard/posts` | Post table — search, status filter, pagination, publish/unpublish, edit, delete |
| `/dashboard/posts/new` · `/dashboard/posts/:slug/edit` | Post editor |
| `/dashboard/projects` | Project CRUD (modal create / edit) |
| `/dashboard/skills` | Skill CRUD |
| `/dashboard/experience` | Experience + Education CRUD |
| `/dashboard/taxonomy` | Category + Tag CRUD |
| `/dashboard/comments` | Moderation queue — pending first, approve / unapprove / delete |
| `/dashboard/messages` | Contact inbox — unread badge, mark read, delete |
| `/dashboard/profile` | Profile edit + change password |

A non-owner who reaches a protected route is redirected to `/login` with the
intended path remembered and restored after sign-in. There is **no registration
UI anywhere** — the site has exactly one account, created on the server.

## Folder structure

```
folioreact/
├─ index.html                # title/meta/favicon + pre-hydration theme script
├─ public/                   # favicon.svg, icons.svg (sprite)
├─ src/
│  ├─ api/                   # axios.js (single instance) + endpoints per resource
│  ├─ components/
│  │  ├─ layout/             # Navbar, MobileMenu, Footer, PageContainer, layouts
│  │  ├─ ui/                 # Button, Card, Badge, Input, Modal, ConfirmModal,
│  │  │                      #   ImageUploader, Skeleton, EmptyState, ErrorState,
│  │  │                      #   Pagination, Icon
│  │  ├─ home/               # Hero, AboutPreview, SkillList, Timeline,
│  │  │                      #   FeaturedProjects, ProjectCard, LatestPosts, ContactCta
│  │  ├─ blog/               # PostCard, BlogFilters, LikeButton, CommentForm,
│  │  │                      #   CommentThread, ShareControls, PostBody
│  │  └─ dashboard/          # DataTable, StatGrid, PostActivityChart, FormModal,
│  │                         #   DeleteAction, OptionChips, DashboardHeader
│  ├─ context/               # AuthContext.jsx, ThemeContext.jsx
│  ├─ hooks/                 # usePosts, useProjects, useComments, useProfile,
│  │                         #   useDashboardStats, useUrlFilters, useForm, …
│  ├─ pages/                 # public pages + pages/dashboard/*
│  ├─ routes/                # AppRoutes.jsx, ProtectedRoute.jsx, ScrollToTop.jsx
│  ├─ utils/                 # errors.js, validation.js, format.js, storage.js, …
│  └─ styles/index.css       # the single stylesheet: design tokens + base layer
```

## Design direction

**Direction A — Minimal Editorial.** Calm, magazine-like, generous white space,
thin 1px rules instead of heavy shadows, and a single warm accent.

- **Surfaces** — warm paper (`#fbfaf8`) in light mode; a true warm-charcoal
  surface (`#100f0e`) in dark mode, not a naive black/white inversion.
- **Accent** — terracotta (`#b4532a` light / `#e8825a` dark), used consistently
  for links, primary buttons and active states.
- **Type** — two families: **Fraunces** (display/serif) for headings, **Inter**
  (sans) for body and UI.
- **Rhythm** — one 8px spacing scale, one radius scale, one shadow scale, used
  everywhere; `prose` sets a ~68ch measure for article copy.

All tokens live in one place — the `@theme` block in
[`src/styles/index.css`](src/styles/index.css) — and components consume them as
Tailwind utilities (`bg-surface`, `text-ink`, `border-line`, `rounded-md`, …).
No component defines a raw colour, pixel spacing or font size.

### Token table

**Colours** (light / dark):

| Token | Light | Dark | Use |
|---|---|---|---|
| `canvas` | `#fbfaf8` | `#100f0e` | Page background |
| `surface` | `#ffffff` | `#1a1917` | Cards, panels |
| `surface-sunken` | `#f4f2ee` | `#232120` | Wells, table headers |
| `ink` | `#14120f` | `#f2efe9` | Body text |
| `ink-secondary` | `#5f5a52` | `#b9b2a7` | Secondary text |
| `ink-muted` | `#857f75` | `#8d867a` | Placeholders, meta |
| `line` | `#e6e2da` | `#302d29` | Hairline borders |
| `line-strong` | `#d3cec3` | `#454039` | Emphasised borders |
| `accent` | `#b4532a` | `#e8825a` | Links, primary actions |
| `accent-hover` | `#98431f` | `#f09772` | Hover state |
| `success` | `#2f7d5b` | `#6bc79a` | Success notices |
| `warning` | `#8a5a00` | `#e5b25d` | Warnings |
| `danger` | `#b3261e` | `#f2857d` | Errors, destructive actions |
| `info` | `#2b5d8c` | `#7fb3dd` | Informational notices |

**Fonts:** `--font-display: Fraunces` · `--font-body: Inter`.

**Spacing:** one 8px scale (`--spacing: 8px`), so `p-1` = 8px … `p-8` = 128px.

**Radii:** `xs 4px` · `sm 6px` · `md 10px` · `lg 16px` · `xl 24px` · `pill 999px`.

**Shadows:** `xs` (2px) → `lg` (44px blur), tone-matched per theme.

**Type scale:** `12 / 14 / 16 / 18 / 22 / 28 / 36 / 48 / 60` px (1rem body,
1.7 line-height).

**Breakpoints:** `md 720px` · `lg 900px` · `xl 1024px` (plus Tailwind defaults).

## Screenshots

> **Owner action required.** The assignment requires real screenshots (home
> light, home dark, blog list, blog detail, dashboard). Capture them from the
> running app and drop them in `docs/screenshots/`, then replace the paths below.
> They are intentionally left as placeholders rather than fabricated images.

| Light mode home | Dark mode home |
|---|---|
| `docs/screenshots/home-light.png` | `docs/screenshots/home-dark.png` |

| Blog list | Blog detail | Dashboard |
|---|---|---|
| `docs/screenshots/blog-list.png` | `docs/screenshots/blog-detail.png` | `docs/screenshots/dashboard.png` |

To capture: run the backend (`python manage.py runserver`) and this frontend
(`npm run dev`), then screenshot each page at ~1440px wide in both themes.

## Related repositories

- **Backend (Django REST Framework):** `<!-- TODO(owner): paste the backend GitHub repo URL -->`
- **Live site:** `<!-- TODO(owner): paste the deployed URL when available -->`

## What I would improve with more time

- **Code-split the dashboard.** The production bundle currently ships as one
  ~583 kB chunk; route-level `React.lazy()` for `/dashboard/*` would cut the
  initial payload for visitors.
- **End-to-end tests.** Add Playwright coverage for the visitor → owner
  workflow (like, comment, moderate, publish) to complement the backend suite.
- **Richer, accessible charts.** The six-month activity chart is a CSS bar
  chart; a proper charting layer with keyboard/tabular alternatives would help.
- **Image pipeline.** Serve resized/optimised uploads (e.g. `srcset` + CDN)
  instead of raw originals from `MEDIA_ROOT`.
