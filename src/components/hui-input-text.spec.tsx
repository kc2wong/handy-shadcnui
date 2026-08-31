import { render as rtlRender } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiInputText, HuiInputTextD, HuiInputTextM } from './hui-input-text';

describe('HuiInputText', () => {
  it('renders its label and value', () => {
    render(<HuiInputText label="Name" onChange={vi.fn()} value="Kelvin" />);
    expect(screen.getByLabelText('Name')).toHaveValue('Kelvin');
  });

  it('fires onChange as the user types', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<HuiInputText label="Name" onChange={onChange} value="" />);
    await user.type(screen.getByLabelText('Name'), 'K');
    expect(onChange).toHaveBeenCalledWith('K');
  });

  it('shows an eraser button that clears the value when non-empty', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<HuiInputText label="Name" onChange={onChange} value="Kelvin" />);
    await user.click(screen.getByTestId('eraser-icon'));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('toggles password visibility', async () => {
    const user = userEvent.setup();
    render(<HuiInputText label="Password" onChange={vi.fn()} type="password" value="secret" />);
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
  });

  it('renders as read-only', () => {
    render(<HuiInputText label="Name" readOnly value="Kelvin" />);
    expect(screen.getByLabelText('Name')).toHaveAttribute('readonly');
  });

  it('renders as disabled', () => {
    render(<HuiInputText disabled label="Name" value="Kelvin" />);
    expect(screen.getByLabelText('Name')).toBeDisabled();
  });

  it('shows the error message', () => {
    render(<HuiInputText errorMessage="Required" label="Name" onChange={vi.fn()} value="" />);
    expect(screen.getByText('Required')).toBeInTheDocument();
  });

  it('HuiInputTextD renders without a HandyShadcnUiProvider ancestor', () => {
    // Raw testing-library render (not test-utils' wrapped one) — proving no provider is needed
    // is the whole point of picking a fixed variant over HuiInputText's own useIsMobile() pick.
    rtlRender(<HuiInputTextD label="Name" onChange={vi.fn()} value="Kelvin" />);
    expect(screen.getByLabelText('Name')).toHaveValue('Kelvin');
  });

  it('HuiInputTextM renders without a HandyShadcnUiProvider ancestor', () => {
    rtlRender(<HuiInputTextM label="Name" onChange={vi.fn()} value="Kelvin" />);
    expect(screen.getByLabelText('Name')).toHaveValue('Kelvin');
  });
});
