interface LogoProps {
  size?: number;
  className?: string;
}

/** A karahi (two-handled cooking pot) with rising steam. */
export function LogoMark({ size = 32, className }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="24" cy="24" r="23" fill="var(--color-primary)" />
      <path
        d="M10 25h28c0 7-6 12-14 12s-14-5-14-12Z"
        fill="var(--color-accent)"
      />
      <path
        d="M7 25h4M37 25h4"
        stroke="var(--color-on-primary)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M19 20c-2-2.5 2-4.5 0-7M24 20c-2-2.5 2-4.5 0-7M29 20c-2-2.5 2-4.5 0-7"
        stroke="var(--color-on-primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
