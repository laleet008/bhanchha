import type { Range } from '@shared/search/types';
import { splitByRanges } from '@shared/search/highlight';
import styles from './Highlight.module.css';

/** Renders text with the given character ranges wrapped in <mark>. */
export function Highlight({
  text,
  ranges = [],
}: {
  text: string;
  ranges?: readonly Range[] | undefined;
}) {
  if (ranges.length === 0) return <>{text}</>;
  return (
    <>
      {splitByRanges(text, ranges).map((part, index) =>
        part.highlighted ? (
          <mark key={index} className={styles.mark}>
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  );
}
