import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiToggle } from './hui-toggle';

describe('HuiToggle', () => {
  it('renders its label', () => {
    render(<HuiToggle>Bold</HuiToggle>);
    expect(screen.getByRole('button', { name: 'Bold' })).toBeInTheDocument();
  });

  it('reflects the controlled checked state via aria-pressed', () => {
    render(<HuiToggle checked>Bold</HuiToggle>);
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('fires onClick when pressed', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<HuiToggle onClick={onClick}>Bold</HuiToggle>);
    await user.click(screen.getByRole('button', { name: 'Bold' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders an icon alongside the label', () => {
    render(<HuiToggle icon={<span data-testid="icon" />}>Bold</HuiToggle>);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });
});
