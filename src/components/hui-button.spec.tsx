import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiButton, HuiIconButton } from './hui-button';

describe('HuiButton', () => {
  it('renders its label', () => {
    render(<HuiButton>Save</HuiButton>);
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('fires onClick', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<HuiButton onClick={onClick}>Save</HuiButton>);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not fire onClick when disabled', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiButton disabled onClick={onClick}>
        Save
      </HuiButton>
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders an icon alongside the label', () => {
    render(<HuiButton icon={<span data-testid="icon" />}>Save</HuiButton>);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });
});

describe('HuiIconButton', () => {
  it('renders icon-only with the required aria-label', () => {
    render(<HuiIconButton aria-label="Close" icon={<span data-testid="icon" />} />);
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('fires onClick', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<HuiIconButton aria-label="Close" icon={<span />} onClick={onClick} />);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
