/**
 * PostBody — renders the markdown `content` field from the post detail endpoint.
 *
 * Raw HTML is **not** enabled: the content is authored by the owner, but
 * react-markdown's safe default (no `rehype-raw`) keeps a compromised API
 * response from injecting script into the visitor's page.
 */

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function PostBody({ content, className = "" }) {
  if (!content) return null;

  return (
    <div className={`prose ${className}`.trim()}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children, ...rest }) => (
            <a href={href} target="_blank" rel="noreferrer noopener" {...rest}>
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default PostBody;
