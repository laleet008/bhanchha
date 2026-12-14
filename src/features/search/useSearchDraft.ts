import { useEffect, useEffectEvent, useState } from 'react';

export const SEARCH_DEBOUNCE_MS = 350;

/**
 * Text in the search box, committed to the URL once typing pauses. When the
 * URL changes from elsewhere (back/forward, a link) the box follows it.
 */
export function useSearchDraft(
  committed: string,
  commit: (value: string) => void,
  delay = SEARCH_DEBOUNCE_MS,
) {
  const [draft, setDraft] = useState(committed);
  const [seen, setSeen] = useState(committed);
  if (committed !== seen) {
    setSeen(committed);
    if (committed !== draft.trim()) setDraft(committed);
  }

  const onCommit = useEffectEvent(commit);
  useEffect(() => {
    const value = draft.trim();
    if (value === committed) return;
    const timer = window.setTimeout(() => {
      onCommit(value);
    }, delay);
    return () => {
      window.clearTimeout(timer);
    };
  }, [draft, committed, delay]);

  return [draft, setDraft] as const;
}
