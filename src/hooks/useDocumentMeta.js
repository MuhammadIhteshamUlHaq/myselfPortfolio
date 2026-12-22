import { useEffect } from 'react';

function setMeta(selector, attribute, value) {
  const node = document.head.querySelector(selector);
  if (node && value) node.setAttribute(attribute, value);
}

/** Keep <title>, description and social tags in step with the current page. */
export function useDocumentMeta({ title, description } = {}) {
  useEffect(() => {
    if (title) {
      document.title = title;
      setMeta('meta[property="og:title"]', 'content', title);
      setMeta('meta[name="twitter:title"]', 'content', title);
    }
    if (description) {
      setMeta('meta[name="description"]', 'content', description);
      setMeta('meta[property="og:description"]', 'content', description);
      setMeta('meta[name="twitter:description"]', 'content', description);
    }
  }, [title, description]);
}
