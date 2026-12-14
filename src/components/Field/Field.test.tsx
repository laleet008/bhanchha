import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox, SelectField, Stepper, TextArea, TextField } from './Field';

describe('TextField', () => {
  it('associates the label, hint and error', () => {
    render(
      <TextField label="Name" hint="As it appears" error="Required" required />,
    );
    const input = screen.getByRole('textbox', { name: /name/i });
    expect(input).toBeRequired();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('As it appears Required');
  });

  it('omits aria-describedby when there is nothing to describe', () => {
    render(<TextField label="Plain" />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
  });
});

describe('TextArea and SelectField', () => {
  it('render labelled controls', async () => {
    const onChange = vi.fn();
    render(
      <>
        <TextArea label="Notes" defaultValue="hi" />
        <SelectField
          label="Course"
          options={[
            { value: 'main', label: 'Main' },
            { value: 'side', label: 'Side' },
          ]}
          onChange={(event) => {
            onChange(event.target.value);
          }}
        />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Notes' })).toHaveValue('hi');
    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Course' }),
      'side',
    );
    expect(onChange).toHaveBeenCalledWith('side');
  });
});

describe('Checkbox', () => {
  it('toggles', async () => {
    render(<Checkbox label="Apply" />);
    const box = screen.getByRole('checkbox', { name: 'Apply' });
    await userEvent.click(box);
    expect(box).toBeChecked();
  });
});

function StepperHarness({ initial = 4 }: { initial?: number }) {
  const [value, setValue] = useState(initial);
  return (
    <Stepper
      value={value}
      onChange={setValue}
      min={1}
      max={12}
      label="Servings"
      decrementLabel="Fewer"
      incrementLabel="More"
      format={(v) => `${v} servings`}
    />
  );
}

describe('Stepper', () => {
  it('changes with buttons and respects bounds', async () => {
    const user = userEvent.setup();
    render(<StepperHarness initial={2} />);
    const spin = screen.getByRole('spinbutton', { name: 'Servings' });
    await user.click(screen.getByRole('button', { name: 'More' }));
    expect(spin).toHaveAttribute('aria-valuenow', '3');
    await user.click(screen.getByRole('button', { name: 'Fewer' }));
    await user.click(screen.getByRole('button', { name: 'Fewer' }));
    expect(spin).toHaveAttribute('aria-valuenow', '1');
    expect(screen.getByRole('button', { name: 'Fewer' })).toBeDisabled();
    expect(spin).toHaveAttribute('aria-valuetext', '1 servings');
  });

  it('supports spinbutton keys', async () => {
    const user = userEvent.setup();
    render(<StepperHarness />);
    const spin = screen.getByRole('spinbutton');
    spin.focus();
    await user.keyboard('{ArrowUp}');
    expect(spin).toHaveAttribute('aria-valuenow', '5');
    await user.keyboard('{PageUp}');
    expect(spin).toHaveAttribute('aria-valuenow', '10');
    await user.keyboard('{End}');
    expect(spin).toHaveAttribute('aria-valuenow', '12');
    await user.keyboard('{Home}');
    expect(spin).toHaveAttribute('aria-valuenow', '1');
    await user.keyboard('{ArrowLeft}');
    expect(spin).toHaveAttribute('aria-valuenow', '1');
    await user.keyboard('a');
    expect(spin).toHaveAttribute('aria-valuenow', '1');
  });
});
