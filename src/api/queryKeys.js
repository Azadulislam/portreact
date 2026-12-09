/**
 * Stable React Query keys.
 *
 * Every key carries the filters/sorting/pagination it was fetched with, so a
 * new filter combination is a new cache entry and an invalidation by prefix
 * still reaches every variant (`queryKey: ['posts']` invalidates them all).
 */

export const queryKeys = {
  me: ["auth", "me"],

  profile: ["profile"],

  posts: (params) => ["posts", params ?? {}],
  post: (slug, params) => ["posts", "detail", slug, params ?? {}],
  postComments: (slug, params) => ["posts", "comments", slug, params ?? {}],

  projects: (params) => ["projects", params ?? {}],
  project: (slug) => ["projects", "detail", slug],

  skills: (params) => ["skills", params ?? {}],
  experiences: (params) => ["experiences", params ?? {}],
  education: (params) => ["education", params ?? {}],

  categories: ["categories"],
  tags: ["tags"],

  comments: (params) => ["comments", params ?? {}],
  messages: (params) => ["contact-messages", params ?? {}],

  dashboardStats: ["dashboard", "stats"],
};
