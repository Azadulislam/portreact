/**
 * HomePage — the public landing page. Sections render in the order the brief
 * fixes: hero, about preview, skills, experience, featured projects, latest
 * posts and the contact call to action. The header and footer come from the
 * public layout.
 *
 * The page and its child sections intentionally share query keys: React Query
 * dedupes them, so the hero's counts cost no extra request.
 */

import { AboutPreview } from "../components/home/AboutPreview";
import { ContactCta } from "../components/home/ContactCta";
import { FeaturedProjects } from "../components/home/FeaturedProjects";
import { Hero } from "../components/home/Hero";
import { LatestPosts } from "../components/home/LatestPosts";
import { SkillList } from "../components/home/SkillList";
import { Timeline } from "../components/home/Timeline";
import { ErrorState } from "../components/ui/ErrorState";
import { Skeleton, SkeletonGroup } from "../components/ui/Skeleton";
import {
  useDocumentTitle,
  useExperiences,
  usePosts,
  useProfile,
  useProjects,
  useSkills,
} from "../hooks";

const FEATURED_PROJECTS = { is_featured: "true", ordering: "display_order" };
const LATEST_POSTS = { ordering: "-published_at" };
const FEATURED_SKILLS = { is_featured: "true" };

export function HomePage() {
  useDocumentTitle("Home");

  const { data: profile, isPending, isError, error, refetch } = useProfile();
  const { data: projects } = useProjects(FEATURED_PROJECTS);
  const { data: posts } = usePosts(LATEST_POSTS);
  const { data: skills } = useSkills(FEATURED_SKILLS);
  const experiences = useExperiences();

  if (isPending) {
    return (
      <div className="mx-auto w-full max-w-default px-3 pt-5 pb-7">
        <SkeletonGroup label="Loading the portfolio">
          <Skeleton height={280} radius="lg" />
          <Skeleton height={24} width="40%" />
          <Skeleton height={16} width="70%" />
        </SkeletonGroup>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto w-full max-w-default px-3 pt-5 pb-7">
        <ErrorState
          error={error}
          title="The portfolio could not be loaded"
          onRetry={refetch}
        />
      </div>
    );
  }

  const stats = [
    profile?.years_of_experience != null
      ? { label: "Years experience", value: profile.years_of_experience }
      : null,
    projects ? { label: "Projects", value: projects.count } : null,
    posts ? { label: "Articles", value: posts.count } : null,
  ].filter(Boolean);

  return (
    <>
      <Hero profile={profile} stats={stats} />

      <AboutPreview profile={profile} />

      {skills?.length > 0 && (
        <section className="py-4" aria-labelledby="skills-heading">
          <div className="mx-auto w-full max-w-default px-3">
            <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
              <div>
                <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">Toolkit</p>
                <h2 className="mt-1" id="skills-heading">
                  What I work with
                </h2>
              </div>
            </div>
            <SkillList skills={skills} />
          </div>
        </section>
      )}

      <section className="py-4" aria-labelledby="experience-heading">
        <div className="mx-auto w-full max-w-default px-3">
          <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
            <div>
              <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">Career</p>
              <h2 className="mt-1" id="experience-heading">
                Experience
              </h2>
            </div>
          </div>

          {experiences.isPending ? (
            <SkeletonGroup label="Loading experience">
              <Skeleton height={20} width="30%" />
              <Skeleton height={14} width="50%" />
              <Skeleton height={20} width="30%" />
              <Skeleton height={14} width="50%" />
            </SkeletonGroup>
          ) : experiences.isError ? (
            <ErrorState error={experiences.error} onRetry={experiences.refetch} />
          ) : (
            <Timeline items={experiences.data ?? []} variant="experience" />
          )}
        </div>
      </section>

      <FeaturedProjects />
      <LatestPosts />
      <ContactCta profile={profile} />
    </>
  );
}

export default HomePage;
