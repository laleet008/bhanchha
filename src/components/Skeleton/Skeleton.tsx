import type { CSSProperties } from 'react';
import styles from './Skeleton.module.css';

interface SkeletonProps {
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  variant?: 'block' | 'text' | 'circle';
  className?: string;
}

/** Decorative placeholder; the surrounding region carries `aria-busy`. */
export function Skeleton({
  width,
  height,
  variant = 'block',
  className,
}: SkeletonProps) {
  const classes = [
    styles.skeleton,
    variant === 'circle' && styles.circle,
    variant === 'text' && styles.text,
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <span
      className={classes}
      style={{ width, height: variant === 'text' ? undefined : height }}
      aria-hidden="true"
    />
  );
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <span aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          variant="text"
          width={index === lines - 1 ? '60%' : '100%'}
        />
      ))}
    </span>
  );
}
