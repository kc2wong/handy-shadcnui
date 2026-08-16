import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiInputNumber } from './hui-input-number';

describe('HuiInputNumber', () => {
  it('renders its label and value', () => {
    render(<HuiInputNumber label="Age" onChange={vi.fn()} value={30} />);
    expect(screen.getByLabelText('Age')).toHaveValue('30');
  });

  it('fires onChange with a parsed number as the user types', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<HuiInputNumber label="Age" onChange={onChange} value={null} />);
    await user.type(screen.getByLabelText('Age'), '5');
    expect(onChange).toHaveBeenCalledWith(5);
  });

  it('blocks the minus key when allowNegative is false', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<HuiInputNumber allowNegative={false} label="Age" onChange={onChange} value={null} />);
    await user.type(screen.getByLabelText('Age'), '-');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('renders in spin-button mode with a read-only input when step is set', () => {
    render(<HuiInputNumber label="Quantity" onChange={vi.fn()} step={1} value={5} />);
    expect(screen.getByLabelText('Quantity')).toHaveAttribute('readonly');
  });

  it('increments the value when the up arrow is clicked in spin-button mode', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <HuiInputNumber label="Quantity" onChange={onChange} step={1} value={5} />
    );
    const up = container.querySelector('.lucide-chevron-up');
    expect(up).not.toBeNull();
    await user.click(up!);
    expect(onChange).toHaveBeenCalledWith(6);
  });

  it('renders as disabled', () => {
    render(<HuiInputNumber disabled label="Age" onChange={vi.fn()} value={30} />);
    expect(screen.getByLabelText('Age')).toBeDisabled();
  });
});
