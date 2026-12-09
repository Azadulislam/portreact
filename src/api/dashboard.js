/** Dashboard statistics — owner only. Contract §3.8. */

import api from "./axios";

const unwrap = (response) => response.data;

/**
 * `GET /api/dashboard/stats/` → the 13 documented keys:
 * total_posts, published_posts, draft_posts, total_projects, total_skills,
 * total_comments, pending_comments, total_likes, total_views, unread_messages,
 * top_posts, recent_comments, posts_per_month.
 */
export const getDashboardStats = (config = {}) =>
  api.get("/dashboard/stats/", config).then(unwrap);
