import { screen } from '@testing-library/react';
import { getCatalogue } from '@shared/catalogue';
import { toSummary } from '@shared/types/recipe';
import { renderWithRouter } from '@/test/render';
import { RecipeCard } from './RecipeCard';

const summary = (id: string) => toSummary(getCatalogue().recipeById.get(id)!);

describe('RecipeCard', () => {
  it('links the title to the recipe and shows key facts', () => {
    renderWithRouter(<RecipeCard recipe={summary('aloo-tama')} />);
    const link = screen.getByRole('link', { name: 'Aloo Tama' });
    expect(link).toHaveAttribute('href', '/recipe/aloo-tama');
    expect(screen.getByRole('heading', { level: 2 })).toContainElement(link);
    expect(screen.getByText('आलु तामा')).toHaveAttribute('lang', 'ne');
    expect(screen.getByText('Nepali · Hills')).toBeInTheDocument();
    expect(screen.getByText('1 h 5 min')).toBeInTheDocument();
  });

  it('shows vegan instead of vegetarian when both apply', () => {
    renderWithRouter(<RecipeCard recipe={summary('aloo-tama')} />);
    expect(screen.getByText('Vegan')).toBeInTheDocument();
    expect(screen.queryByText('Vegetarian')).not.toBeInTheDocument();
  });

  it('highlights matches and renders actions and extra content', () => {
    renderWithRouter(
      <RecipeCard
        recipe={summary('aloo-tama')}
        highlights={{ en: [[0, 4]], native: [] }}
        headingLevel={3}
        actions={<button type="button">Save</button>}
      >
        <p>Missing: bamboo shoot</p>
      </RecipeCard>,
    );
    expect(document.querySelector('mark')).toHaveTextContent('Aloo');
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    expect(screen.getByText('Missing: bamboo shoot')).toBeInTheDocument();
  });
});
