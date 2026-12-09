/** NotFoundPage — the catch-all route. */

import { PageContainer } from "../components/layout/PageContainer";
import { Button } from "../components/ui/Button";
import { useDocumentTitle } from "../hooks";

export function NotFoundPage() {
  useDocumentTitle("Not found");

  return (
    <PageContainer width="narrow">
      <div className="grid justify-items-center gap-2 py-8 text-center">
        <p className="font-display text-5xl font-semibold leading-none text-accent">404</p>
        <h1 className="mt-1">This page does not exist</h1>
        <p className="mt-1 text-lg text-ink-secondary">
          The link may be broken, or the page may have been moved or unpublished.
        </p>
        <div className="flex flex-wrap items-center gap-1">
          <Button to="/" icon="arrow-left">
            Back home
          </Button>
          <Button to="/blog" variant="secondary" icon="file">
            Read the blog
          </Button>
        </div>
      </div>
    </PageContainer>
  );
}

export default NotFoundPage;
