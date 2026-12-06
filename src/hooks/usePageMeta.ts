import { useEffect } from 'react';

const DEFAULT_TITLE = 'throw bones';
const DEFAULT_DESCRIPTION =
  'Type what the logo is for. Claude sketches the brand, and the BONES design system draws it.';

/** Sets the document title and meta description for the current route. */
export function usePageMeta(title?: string, description?: string) {
  useEffect(() => {
    document.title = title || DEFAULT_TITLE;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', description ?? DEFAULT_DESCRIPTION);
    return () => {
      document.title = DEFAULT_TITLE;
      if (meta) meta.setAttribute('content', DEFAULT_DESCRIPTION);
    };
  }, [title, description]);
}
