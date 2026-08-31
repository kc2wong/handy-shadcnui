import { render as rtlRender } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiInputDate, HuiInputDateD, HuiInputDateM } from './hui-input-date';

describe('HuiInputDate', () => {
  it('renders the formatted value', () => {
    render(<HuiInputDate label="Date of Birth" onChange={vi.fn()} value={new Date(2026, 0, 15)} />);
    expect(screen.getByLabelText('Date of Birth')).toHaveValue(
      new Date(2026, 0, 15).toLocaleDateString()
    );
  });

  it('renders as plain read-only text when readOnly', () => {
    render(<HuiInputDate label="Date of Birth" readOnly value={new Date(2026, 0, 15)} />);
    expect(screen.getByLabelText('Date of Birth')).toHaveAttribute('readonly');
  });

  it('opens the calendar popover when clicked', async () => {
    const user = userEvent.setup();
    render(<HuiInputDate label="Date of Birth" onChange={vi.fn()} value={null} />);
    await user.click(screen.getByLabelText('Date of Birth'));
    expect(await screen.findByRole('grid')).toBeInTheDocument();
  });

  it('fires onChange with the clicked date', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<HuiInputDate label="Date of Birth" onChange={onChange} value={new Date(2026, 0, 1)} />);
    await user.click(screen.getByLabelText('Date of Birth'));
    await screen.findByRole('grid');
    await user.click(screen.getByRole('button', { name: /15/ }));
    expect(onChange).toHaveBeenCalled();
    expect(onChange.mock.calls[0][0]).toBeInstanceOf(Date);
  });

  it('shows an eraser button that clears the value when set', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiInputDate label="Date of Birth" onChange={onChange} value={new Date(2026, 0, 15)} />
    );
    await user.click(screen.getByTestId('eraser-icon'));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('HuiInputDateD renders a Popover trigger without a HandyShadcnUiProvider ancestor', () => {
    // Raw testing-library render (not test-utils' wrapped one) — proving no provider is needed
    // is the whole point of picking a fixed variant over HuiInputDate's own useIsMobile() pick.
    rtlRender(<HuiInputDateD label="Date of Birth" onChange={vi.fn()} value={new Date(2026, 0, 15)} />);
    expect(screen.getByLabelText('Date of Birth')).toHaveValue(
      new Date(2026, 0, 15).toLocaleDateString()
    );
  });

  it('HuiInputDateM renders a Drawer trigger without a HandyShadcnUiProvider ancestor', async () => {
    const user = userEvent.setup();
    rtlRender(<HuiInputDateM label="Date of Birth" onChange={vi.fn()} value={null} />);
    await user.click(screen.getByLabelText('Date of Birth'));
    expect(await screen.findByRole('grid')).toBeInTheDocument();
  });
});
