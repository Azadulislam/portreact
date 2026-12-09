/**
 * The route table.
 *
 * Three groups, and the grouping is the access rule:
 *   1. public pages, rendered inside `PublicLayout` (navbar + footer);
 *   2. `/login`, deliberately **outside** that layout — the login route must not
 *      appear in the public navigation, and it owns the whole screen;
 *   3. `/dashboard/*`, behind `ProtectedRoute` and inside `DashboardLayout`.
 *
 * A single `ScrollToTop` sits above everything so navigation always lands where
 * the visitor expects.
 */

import { Route, Routes } from "react-router-dom";

import { DashboardLayout } from "../components/layout/DashboardLayout";
import { PublicLayout } from "../components/layout/PublicLayout";
import { AboutPage } from "../pages/AboutPage";
import { BlogPage } from "../pages/BlogPage";
import { ContactPage } from "../pages/ContactPage";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/LoginPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { PostDetailPage } from "../pages/PostDetailPage";
import { ProjectDetailPage } from "../pages/ProjectDetailPage";
import { ProjectsPage } from "../pages/ProjectsPage";
import { DashboardCommentsPage } from "../pages/dashboard/CommentsPage";
import { DashboardExperiencePage } from "../pages/dashboard/ExperiencePage";
import { DashboardMessagesPage } from "../pages/dashboard/MessagesPage";
import { OverviewPage } from "../pages/dashboard/OverviewPage";
import { PostFormPage } from "../pages/dashboard/PostFormPage";
import { DashboardPostsPage } from "../pages/dashboard/PostsPage";
import { DashboardProfilePage } from "../pages/dashboard/ProfilePage";
import { DashboardProjectsPage } from "../pages/dashboard/ProjectsPage";
import { DashboardSkillsPage } from "../pages/dashboard/SkillsPage";
import { DashboardTaxonomyPage } from "../pages/dashboard/TaxonomyPage";
import { ProtectedRoute } from "./ProtectedRoute";
import { ScrollToTop } from "./ScrollToTop";

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* ── Public ─────────────────────────────────────────────────────── */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<PostDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* ── Unlinked ───────────────────────────────────────────────────── */}
        <Route path="/login" element={<LoginPage />} />

        {/* ── Owner only ─────────────────────────────────────────────────── */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="posts" element={<DashboardPostsPage />} />
            <Route path="posts/new" element={<PostFormPage />} />
            <Route path="posts/:slug/edit" element={<PostFormPage />} />
            <Route path="projects" element={<DashboardProjectsPage />} />
            <Route path="skills" element={<DashboardSkillsPage />} />
            <Route path="experience" element={<DashboardExperiencePage />} />
            <Route path="taxonomy" element={<DashboardTaxonomyPage />} />
            <Route path="comments" element={<DashboardCommentsPage />} />
            <Route path="messages" element={<DashboardMessagesPage />} />
            <Route path="profile" element={<DashboardProfilePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}

export default AppRoutes;
