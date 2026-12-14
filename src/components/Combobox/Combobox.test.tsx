import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { Combobox } from './Combobox';

const FRUITS = ['Apple', 'Apricot', 'Banana'];

function Harness({
  onSelect = vi.fn(),
  onSubmit,
  footer,
}: {
  onSelect?: (value: string) => void;
  onSubmit?: (value: string) => void;
  footer?: React.ReactNode;
}) {
  const [value, setValue] = useState('');
  const options = FRUITS.filter((fruit) =>
    fruit.toLowerCase().startsWith(value.toLowerCase()),
  );
  return (
    <Combobox
      label="Fruit"
      value={value}
      onValueChange={setValue}
      options={value ? options : []}
      getKey={(option) => option}
      renderOption={(option) => option}
      onSelect={(option) => {
        onSelect(option);
        setValue(option);
      }}
      onSubmit={onSubmit}
      listLabel="Fruits"
      emptyMessage="Nothing found"
      clearLabel="Clear"
      footer={footer}
      status={`${options.length} options`}
    />
  );
}

describe('Combobox', () => {
  it('opens a listbox as the user types', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = screen.getByRole('combobox', { name: 'Fruit' });
    expect(input).toHaveAttribute('aria-expanded', 'false');
    await user.type(input, 'ap');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('option')).toHaveLength(2);
    expect(screen.getByRole('status')).toHaveTextContent('2 options');
  });

  it('moves the active option with the arrow keys, wrapping around', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'ap');
    await user.keyboard('{ArrowDown}');
    const [apple, apricot] = screen.getAllByRole('option');
    expect(input).toHaveAttribute('aria-activedescendant', apple!.id);
    expect(apple).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', apricot!.id);
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', apple!.id);
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveAttribute('aria-activedescendant', apricot!.id);
  });

  it('selects the active option with Enter and closes', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'ap');
    await user.keyboard('{ArrowUp}{Enter}');
    expect(onSelect).toHaveBeenCalledWith('Apricot');
    expect(input).toHaveValue('Apricot');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('submits the typed text when no option is active', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    await user.type(screen.getByRole('combobox'), 'ban{Enter}');
    expect(onSubmit).toHaveBeenCalledWith('ban');
  });

  it('closes on Escape, then clears on a second Escape', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'ap');
    await user.keyboard('{Escape}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    expect(input).toHaveValue('ap');
    await user.keyboard('{Escape}');
    expect(input).toHaveValue('');
  });

  it('reopens with ArrowDown after closing', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'ap{Escape}');
    await user.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-expanded', 'true');
  });

  it('selects an option by clicking it, keeping focus in the input', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<Harness onSelect={onSelect} />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'b');
    await user.click(screen.getByRole('option', { name: 'Banana' }));
    expect(onSelect).toHaveBeenCalledWith('Banana');
    expect(input).toHaveFocus();
  });

  it('shows a message when nothing matches', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.type(screen.getByRole('combobox'), 'zz');
    expect(screen.getByText('Nothing found')).toBeVisible();
  });

  it('clears with the clear button and refocuses the input', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'ap');
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
  });

  it('stays open while focus moves into the footer, closes when it leaves', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Harness footer={<button type="button">Footer action</button>} />
        <button type="button">Elsewhere</button>
      </>,
    );
    const input = screen.getByRole('combobox');
    await user.click(input);
    expect(input).toHaveAttribute('aria-expanded', 'true');
    await user.tab();
    expect(screen.getByRole('button', { name: 'Footer action' })).toHaveFocus();
    expect(input).toHaveAttribute('aria-expanded', 'true');
    await user.tab();
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });
});
