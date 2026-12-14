import type { RecipeArt as ArtDescriptor } from '@shared/schema/recipe';
import { shade } from './colour';
import { DISHES } from './dishes';
import styles from './RecipeArt.module.css';

interface RecipeArtProps {
  art: ArtDescriptor;
  /** Accessible name; omit when the image only decorates a named card. */
  title?: string;
  className?: string;
}

/**
 * Original, code-drawn illustration of a dish from its descriptor
 * (shape, main colour, optional accent). No photographs are used.
 */
export function RecipeArt({ art, title, className }: RecipeArtProps) {
  const palette = {
    main: art.colour,
    accent: art.accent ?? shade(art.colour, -0.35),
    dark: shade(art.colour, -0.45),
    light: shade(art.colour, 0.55),
  };
  const Dish = DISHES[art.dish];
  return (
    <svg
      viewBox="0 0 160 120"
      className={[styles.art, className].filter(Boolean).join(' ')}
      style={{ backgroundColor: shade(art.colour, 0.82) }}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <circle cx="132" cy="20" r="26" fill={palette.light} opacity="0.5" />
      <circle cx="18" cy="104" r="18" fill={palette.light} opacity="0.4" />
      <Dish {...palette} />
    </svg>
  );
}
