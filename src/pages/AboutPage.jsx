/**
 * AboutPage — the full profile: bio, experience timeline, education and every
 * skill (not just the featured ones the home page shows).
 */

import { PageContainer } from "../components/layout/PageContainer";
import { SkillList } from "../components/home/SkillList";
import { Timeline } from "../components/home/Timeline";
import { Button } from "../components/ui/Button";
import { ErrorState } from "../components/ui/ErrorState";
import { SkeletonGroup, SkeletonText, Skeleton } from "../components/ui/Skeleton";
import {
  useDocumentTitle,
  useEducation,
  useExperiences,
  useProfile,
  useSkills,
} from "../hooks";

export function AboutPage() {
  useDocumentTitle("About");

  const profile = useProfile();
  const experiences = useExperiences();
  const education = useEducation();
  const skills = useSkills();

  if (profile.isPending) {
    return (
      <PageContainer title="About">
        <SkeletonGroup label="Loading the profile">
          <Skeleton height={200} radius="lg" />
          <SkeletonText lines={4} />
        </SkeletonGroup>
      </PageContainer>
    );
  }

  if (profile.isError) {
    return (
      <PageContainer title="About">
        <ErrorState error={profile.error} onRetry={profile.refetch} />
      </PageContainer>
    );
  }

  const data = profile.data;

  return (
    <PageContainer
      eyebrow="About"
      title={data?.full_name?.trim() || "About"}
      lead={data?.headline}
    >
      <div className="grid gap-5">
        {data?.resume && (
          <div className="flex flex-wrap gap-2">
            <Button href={data.resume} icon="download" size="sm">
              Download résumé
            </Button>
          </div>
        )}

        {data?.bio && (
          <section className="prose">
            {data.bio.split("\n\n").map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </section>
        )}

        <section aria-labelledby="experience-heading">
          <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
            <div>
              <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">Career</p>
              <h2 className="mt-1" id="experience-heading">
                Experience
              </h2>
            </div>
          </div>
          <Timeline items={experiences.data ?? []} variant="experience" />
        </section>

        <section aria-labelledby="education-heading">
          <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
            <div>
              <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">Study</p>
              <h2 className="mt-1" id="education-heading">
                Education
              </h2>
            </div>
          </div>
          <Timeline items={education.data ?? []} variant="education" />
        </section>

        <section aria-labelledby="all-skills-heading">
          <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
            <div>
              <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">Toolkit</p>
              <h2 className="mt-1" id="all-skills-heading">
                Skills
              </h2>
            </div>
          </div>
          <SkillList skills={skills.data ?? []} />
        </section>
      </div>
    </PageContainer>
  );
}

export default AboutPage;
