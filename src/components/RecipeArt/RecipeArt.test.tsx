import { render, screen } from '@testing-library/react';
import { ART_DISHES } from '@shared/schema/recipe';
import { shade } from './colour';
import { RecipeArt } from './RecipeArt';

describe('RecipeArt', () => {
  it.each(ART_DISHES)('draws %s', (dish) => {
    const { container } = render(
      <RecipeArt art={{ dish, colour: '#c0392b' }} />,
    );
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    // Two background circles plus the dish's own shapes.
    expect(
      svg.querySelectorAll('path, ellipse, circle, rect').length,
    ).toBeGreaterThan(4);
  });

  it('is an image with a name when given a title', () => {
    render(
      <RecipeArt
        art={{ dish: 'dumplings', colour: '#f0c27b', accent: '#c0392b' }}
        title="Momo"
      />,
    );
    expect(screen.getByRole('img', { name: 'Momo' })).toBeInTheDocument();
  });
});

describe('shade', () => {
  it('mixes towards white or black', () => {
    expect(shade('#000000', 1)).toBe('#ffffff');
    expect(shade('#ffffff', -1)).toBe('#000000');
    expect(shade('#808080', 0)).toBe('#808080');
    expect(shade('#204060', 0.5)).toBe('#90a0b0');
  });
});
