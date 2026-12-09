/**
 * Enum mirrors and navigation config.
 *
 * Only values the backend already defines live here. Nothing in this file may
 * invent a value the API would reject (Skill categories, Project categories,
 * orderings and page sizes are all copied from `docs/API_CONTRACT.md`).
 */

// ── Navigation ──────────────────────────────────────────────────────────────

/** Public navigation. `/login` is deliberately absent (F-8, S-2). */
export const PUBLIC_NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/projects", label: "Projects" },
  { to: "/blog", label: "Blog" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

/** Owner navigation — rendered only when `isOwner` is true. */
export const DASHBOARD_NAV_LINKS = [
  { to: "/dashboard", label: "Overview", icon: "layout", end: true },
  { to: "/dashboard/posts", label: "Posts", icon: "file" },
  { to: "/dashboard/projects", label: "Projects", icon: "folder" },
  { to: "/dashboard/skills", label: "Skills", icon: "star" },
  { to: "/dashboard/experience", label: "Experience", icon: "briefcase" },
  { to: "/dashboard/taxonomy", label: "Taxonomy", icon: "tag" },
  { to: "/dashboard/comments", label: "Comments", icon: "message" },
  { to: "/dashboard/messages", label: "Messages", icon: "inbox" },
  { to: "/dashboard/profile", label: "Profile", icon: "user" },
];

// ── Backend enums ───────────────────────────────────────────────────────────

export const SKILL_CATEGORIES = [
  { value: "FRONTEND", label: "Frontend" },
  { value: "BACKEND", label: "Backend" },
  { value: "DATABASE", label: "Database" },
  { value: "DEVOPS", label: "DevOps" },
  { value: "TOOLS", label: "Tools" },
  { value: "SOFT_SKILL", label: "Soft Skill" },
];

export const PROJECT_CATEGORIES = [
  { value: "WEB", label: "Web" },
  { value: "MOBILE", label: "Mobile" },
  { value: "API", label: "API" },
  { value: "ML", label: "Machine Learning" },
  { value: "OTHER", label: "Other" },
];

export const EMPLOYMENT_TYPES = [
  { value: "FULL_TIME", label: "Full Time" },
  { value: "PART_TIME", label: "Part Time" },
  { value: "INTERNSHIP", label: "Internship" },
  { value: "FREELANCE", label: "Freelance" },
  { value: "CONTRACT", label: "Contract" },
];

export const POST_STATUSES = [
  { value: "DRAFT", label: "Draft" },
  { value: "PUBLISHED", label: "Published" },
];

// ── Query option sets (each must be an ordering the API accepts) ────────────

export const POST_ORDERINGS = [
  { value: "-published_at", label: "Newest first" },
  { value: "-views_count", label: "Most viewed" },
  { value: "-likes_count", label: "Most liked" },
  { value: "title", label: "Title A–Z" },
];

export const PROJECT_ORDERINGS = [
  { value: "-completed_date", label: "Most recent" },
  { value: "display_order", label: "Curated order" },
];

export const SKILL_ORDERINGS = [
  { value: "display_order", label: "Curated order" },
  { value: "-proficiency", label: "Proficiency" },
  { value: "name", label: "Name A–Z" },
];

/** Page sizes the backend enforces — the UI never guesses them. */
export const PAGE_SIZE = {
  posts: 6,
  projects: 9,
  comments: 10,
  messages: 10,
};

// ── File uploads (mirrors the server-side validators) ───────────────────────

export const UPLOAD_RULES = {
  image: {
    accept: "image/jpeg,image/png,image/webp",
    maxBytes: 2 * 1024 * 1024,
    hint: "JPG, PNG or WebP · up to 2 MB",
  },
  document: {
    accept: "application/pdf",
    maxBytes: 5 * 1024 * 1024,
    hint: "PDF · up to 5 MB",
  },
};
