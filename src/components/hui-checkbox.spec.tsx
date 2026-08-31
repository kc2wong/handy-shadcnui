import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiCheckbox, type HuiCheckboxProps } from './hui-checkbox';

describe('HuiCheckbox', () => {
  it('renders its label', () => {
    render(<HuiCheckbox label="I agree" onChange={vi.fn()} />);
    expect(screen.getByText('I agree')).toBeInTheDocument();
    expect(screen.getByRole('checkbox')).toBeInTheDocument();
  });

  it('reflects the checked state', () => {
    render(<HuiCheckbox checked label="I agree" onChange={vi.fn()} />);
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked', 'true');
  });

  it('fires onChange with the new value when clicked', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<HuiCheckbox label="I agree" onChange={onChange} />);
    await user.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('does not fire onChange when readOnly', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    // Cast bypasses the readOnly/onChange discriminated union (which forbids constructing this
    // combination at the type level) — this test verifies the runtime guard still holds even for
    // a caller that ignores the type, e.g. plain JS or a forced override.
    render(<HuiCheckbox {...({ label: 'I agree', onChange, readOnly: true } as unknown as HuiCheckboxProps)} />);
    await user.click(screen.getByRole('checkbox'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not fire onChange when disabled', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<HuiCheckbox {...({ disabled: true, label: 'I agree', onChange } as unknown as HuiCheckboxProps)} />);
    await user.click(screen.getByRole('checkbox'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
