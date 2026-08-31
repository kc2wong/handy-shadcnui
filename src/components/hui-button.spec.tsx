import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiButton, HuiIconButton, HuiNavLinkButton } from './hui-button';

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

describe('HuiNavLinkButton', () => {
  it('renders an anchor with the given href', () => {
    render(<HuiNavLinkButton href="/notice2/add">Add</HuiNavLinkButton>);
    const link = screen.getByRole('link', { name: 'Add' });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/notice2/add');
  });

  it('renders an icon alongside the label', () => {
    render(
      <HuiNavLinkButton href="/notice2/add" icon={<span data-testid="icon" />}>
        Add
      </HuiNavLinkButton>
    );
    expect(screen.getByTestId('icon')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Add' })).toBeInTheDocument();
  });

  it('renders icon-only when there are no children', () => {
    render(<HuiNavLinkButton aria-label="View" href="/notice2/1/view" icon={<span data-testid="icon" />} />);
    expect(screen.getByRole('link', { name: 'View' })).toBeInTheDocument();
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });
});
