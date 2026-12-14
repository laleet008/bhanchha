import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { useSettingsStore } from '@/features/settings/settingsStore';
import { useToastStore } from '@/components/Toast/toastStore';
import { server } from '@/test/server';
import { renderWithRouter } from '@/test/render';
import RecipePage from './RecipePage';

function renderRecipe(url: string) {
  return renderWithRouter(<RecipePage />, {
    path: '/recipe/:id',
    initialEntries: [url],
  });
}

const line = (name: string) =>
  screen
    .getAllByRole('listitem')
    .find(
      (item) =>
        item.querySelector('label') &&
        within(item).queryByText(name, { exact: true }),
    )!;

describe('RecipePage', () => {
  beforeEach(() => {
    useSettingsStore.getState().reset();
  });

  it('shows a loading state, then the recipe', async () => {
    renderRecipe('/recipe/dal-bhat-tarkari');
    expect(
      screen.getByRole('status', { name: 'Loading…' }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Dal Bhat Tarkari',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('दाल भात तरकारी')).toHaveAttribute('lang', 'ne');
    expect(
      screen.getByRole('img', { name: 'Dal Bhat Tarkari' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Method' })).toBeInTheDocument();
    expect(screen.getAllByText(/Timer: 15 min/)).not.toHaveLength(0);
    expect(screen.getByText('Dairy, Mustard')).toBeInTheDocument();
    expect(document.title).toBe('Dal Bhat Tarkari · Bhanchha');
  });

  it('adds schema.org structured data', async () => {
    renderRecipe('/recipe/yomari');
    await screen.findByRole('heading', { level: 1 });
    const script = document.querySelector('script[type="application/ld+json"]');
    const data = JSON.parse(script!.textContent) as Record<string, unknown>;
    expect(data).toMatchObject({ '@type': 'Recipe', name: 'Yomari' });
  });

  it('scales quantities and keeps servings in the URL', async () => {
    const { router, user } = renderRecipe('/recipe/dal-bhat-tarkari');
    await screen.findByRole('heading', { level: 1 });
    expect(within(line('Rice')).getByText('300 g')).toBeInTheDocument();
    const stepper = screen.getByRole('spinbutton', { name: 'Servings' });
    expect(stepper).toHaveAttribute('aria-valuenow', '4');
    await user.click(screen.getByRole('button', { name: 'More servings' }));
    await user.click(screen.getByRole('button', { name: 'More servings' }));
    expect(router.state.location.search).toBe('?serves=6');
    expect(within(line('Rice')).getByText('450 g')).toBeInTheDocument();
    expect(within(line('Garlic')).getByText('3 cloves')).toBeInTheDocument();
    expect(screen.getByText(/Scaled to 6 servings/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Fewer servings' }));
    await user.click(screen.getByRole('button', { name: 'Fewer servings' }));
    expect(router.state.location.search).toBe('');
  });

  it('reads servings from the URL, ignoring invalid values', async () => {
    renderRecipe('/recipe/dal-bhat-tarkari?serves=2');
    await screen.findByRole('heading', { level: 1 });
    expect(within(line('Rice')).getByText('150 g')).toBeInTheDocument();
  });

  it('falls back to the recipe servings for a bad URL value', async () => {
    renderRecipe('/recipe/dal-bhat-tarkari?serves=lots');
    await screen.findByRole('heading', { level: 1 });
    expect(
      screen.getByRole('spinbutton', { name: 'Servings' }),
    ).toHaveAttribute('aria-valuenow', '4');
  });

  it('switches to US measures and remembers the choice', async () => {
    const { user } = renderRecipe('/recipe/dal-bhat-tarkari');
    await screen.findByRole('heading', { level: 1 });
    await user.click(screen.getByRole('radio', { name: 'US' }));
    expect(within(line('Rice')).getByText('10½ oz')).toBeInTheDocument();
    expect(within(line('Water')).getByText('2½ cups')).toBeInTheDocument();
    expect(
      within(line('Ground turmeric')).getByText('½ tsp'),
    ).toBeInTheDocument();
    expect(useSettingsStore.getState().units).toBe('us');
  });

  it('swaps an ingredient for a substitute and back', async () => {
    const { user } = renderRecipe('/recipe/dal-bhat-tarkari');
    await screen.findByRole('heading', { level: 1 });
    await user.click(
      screen.getByRole('button', { name: 'Substitutes for Ghee' }),
    );
    const dialog = screen.getByRole('dialog', { name: 'Instead of Ghee' });
    expect(within(dialog).getAllByText('Vegan')).not.toHaveLength(0);
    await user.click(
      within(dialog).getByRole('button', { name: 'Use Vegetable oil' }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('instead of Ghee')).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Substitutes for Ghee' }),
    );
    const again = screen.getByRole('dialog');
    expect(
      within(again).getByRole('button', { name: 'Use Vegetable oil' }),
    ).toHaveAttribute('aria-pressed', 'true');
    await user.click(
      within(again).getByRole('button', { name: 'Go back to Ghee' }),
    );
    expect(screen.queryByText('instead of Ghee')).not.toBeInTheDocument();
  });

  it('ticks off ingredients', async () => {
    const { user } = renderRecipe('/recipe/dal-bhat-tarkari');
    await screen.findByRole('heading', { level: 1 });
    const checkbox = within(line('Rice')).getByRole('checkbox');
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(line('Rice')).toHaveAttribute('data-checked');
  });

  it('prints', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => undefined);
    const { user } = renderRecipe('/recipe/yomari');
    await user.click(await screen.findByRole('button', { name: 'Print' }));
    expect(print).toHaveBeenCalled();
  });

  it('shares with the system sheet when available', async () => {
    const share = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'share', {
      value: share,
      configurable: true,
    });
    const { user } = renderRecipe('/recipe/yomari');
    await user.click(await screen.findByRole('button', { name: 'Share' }));
    expect(share).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Yomari',
        url: 'https://bhanchha.netlify.app/recipe/yomari',
      }),
    );
    Reflect.deleteProperty(navigator, 'share');
  });

  it('copies the link when there is no share sheet', async () => {
    const { user } = renderRecipe('/recipe/yomari');
    const writeText = vi
      .spyOn(navigator.clipboard, 'writeText')
      .mockResolvedValue(undefined);
    await user.click(await screen.findByRole('button', { name: 'Share' }));
    expect(writeText).toHaveBeenCalledWith(
      'https://bhanchha.netlify.app/recipe/yomari',
    );
    await waitFor(() => {
      expect(useToastStore.getState().toasts.at(-1)?.message).toBe(
        'Link copied',
      );
    });
  });

  it('shows similar recipes', async () => {
    renderRecipe('/recipe/chicken-momo');
    const similar = await screen.findByRole('region', {
      name: 'You might also like',
    });
    expect(within(similar).getAllByRole('article')).toHaveLength(4);
  });

  it('explains when a recipe does not exist', async () => {
    renderRecipe('/recipe/unicorn-stew');
    expect(
      await screen.findByRole('heading', { name: 'Recipe not found' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Search recipes' }),
    ).toHaveAttribute('href', '/search');
  });

  it('offers a retry when loading fails', async () => {
    let fail = true;
    server.use(
      http.get('*/api/recipe', () =>
        fail ? HttpResponse.json({}, { status: 500 }) : undefined,
      ),
    );
    const { user } = renderRecipe('/recipe/yomari');
    const retry = await screen.findByRole('button', { name: 'Try again' });
    fail = false;
    await user.click(retry);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Yomari' }),
    ).toBeInTheDocument();
  });
});
