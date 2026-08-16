import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiSwitch } from './hui-switch';

describe('HuiSwitch', () => {
  it('renders its label', () => {
    render(<HuiSwitch label="Notifications" onChange={vi.fn()} />);
    expect(screen.getByText('Notifications')).toBeInTheDocument();
    expect(screen.getByRole('switch')).toBeInTheDocument();
  });

  it('reflects the checked state', () => {
    render(<HuiSwitch checked label="Notifications" onChange={vi.fn()} />);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  it('fires onChange with the new value when toggled', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<HuiSwitch label="Notifications" onChange={onChange} />);
    await user.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('does not fire onChange when readOnly', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<HuiSwitch label="Notifications" onChange={onChange} readOnly />);
    await user.click(screen.getByRole('switch'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('does not fire onChange when disabled', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<HuiSwitch disabled label="Notifications" onChange={onChange} />);
    await user.click(screen.getByRole('switch'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
