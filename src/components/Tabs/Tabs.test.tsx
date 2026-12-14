import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Tabs } from './Tabs';

function Harness() {
  const [selected, setSelected] = useState('a');
  return (
    <Tabs
      label="Sections"
      selected={selected}
      onSelect={setSelected}
      items={[
        { id: 'a', label: 'Alpha', content: <p>Alpha panel</p> },
        { id: 'b', label: 'Beta', content: <p>Beta panel</p> },
        { id: 'c', label: 'Gamma', content: <p>Gamma panel</p> },
      ]}
    />
  );
}

describe('Tabs', () => {
  it('links the selected tab to its panel', () => {
    render(<Harness />);
    const tab = screen.getByRole('tab', { name: 'Alpha' });
    const panel = screen.getByRole('tabpanel');
    expect(tab).toHaveAttribute('aria-selected', 'true');
    expect(panel).toHaveAttribute('aria-labelledby', tab.id);
    expect(panel).toHaveTextContent('Alpha panel');
  });

  it('uses a roving tabindex', () => {
    render(<Harness />);
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveAttribute(
      'tabindex',
      '0',
    );
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveAttribute(
      'tabindex',
      '-1',
    );
  });

  it('moves with arrow, Home and End keys and wraps around', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('tab', { name: 'Alpha' }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Beta' })).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Beta panel');
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'Gamma' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Alpha' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Gamma' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Alpha panel');
  });
});
