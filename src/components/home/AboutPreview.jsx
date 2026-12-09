/**
 * AboutPreview — the "who I am" teaser on the home page.
 *
 * The full biography, education and complete skill list live on `/about`. This
 * shows only the opening paragraph so the landing page does not become a wall
 * of text, and links out for the rest.
 *
 * When the profile has no bio the section renders nothing at all. Inventing
 * placeholder copy to fill the gap would put words in the owner's mouth.
 */

import { Button } from "../ui/Button";

export function AboutPreview({ profile }) {
  const bio = (profile?.bio ?? "").trim();
  if (!bio) return null;

  // The biography is authored as blank-line separated paragraphs.
  const [opening] = bio.split(/\n{2,}/);

  return (
    <section className="py-5" aria-labelledby="about-preview-heading">
      <div className="mx-auto w-full max-w-default px-3">
        <div className="flex flex-wrap items-end justify-between gap-2 mb-3">
          <div>
            <p className="text-xs font-semibold tracking-wide uppercase text-ink-muted">About</p>
            <h2 className="mt-1" id="about-preview-heading">
              {profile?.full_name ? `A little about ${profile.full_name}` : "A little about me"}
            </h2>
          </div>
          <Button to="/about" variant="ghost" iconRight="arrow-right">
            More about me
          </Button>
        </div>

        <p className="max-w-[68ch] text-ink-secondary">{opening}</p>
      </div>
    </section>
  );
}

export default AboutPreview;
