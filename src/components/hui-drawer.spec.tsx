import { render as rtlRender } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiDrawer, HuiDrawerBody, HuiDrawerD, HuiDrawerHeader, HuiDrawerM } from './hui-drawer';

describe('HuiDrawer (overlay)', () => {
  it('renders its content when open', () => {
    render(
      <HuiDrawer onOpenChange={vi.fn()} open>
        <HuiDrawerHeader title="Filters" />
        <HuiDrawerBody>Body content</HuiDrawerBody>
      </HuiDrawer>
    );
    expect(screen.getByText('Filters')).toBeInTheDocument();
    expect(screen.getByText('Body content')).toBeInTheDocument();
  });

  it('does not render its content when closed', () => {
    render(
      <HuiDrawer onOpenChange={vi.fn()} open={false}>
        <HuiDrawerBody>Body content</HuiDrawerBody>
      </HuiDrawer>
    );
    expect(screen.queryByText('Body content')).not.toBeInTheDocument();
  });

  it('fires onOpenChange when the header action is clicked', async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiDrawer onOpenChange={onOpenChange} open>
        <HuiDrawerHeader
          action={
            <button onClick={() => onOpenChange(false)} type="button">
              Close
            </button>
          }
          title="Filters"
        />
      </HuiDrawer>
    );
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe('HuiDrawer (inline)', () => {
  it('renders its content when open, with a plain heading title', () => {
    render(
      <HuiDrawer onOpenChange={vi.fn()} open type="inline">
        <HuiDrawerHeader mode="inline" title="Filters" />
        <HuiDrawerBody>Body content</HuiDrawerBody>
      </HuiDrawer>
    );
    expect(screen.getByRole('heading', { name: 'Filters' })).toBeInTheDocument();
    expect(screen.getByText('Body content')).toBeInTheDocument();
  });

  it('renders nothing when closed', () => {
    const { container } = render(
      <HuiDrawer onOpenChange={vi.fn()} open={false} type="inline">
        <HuiDrawerBody>Body content</HuiDrawerBody>
      </HuiDrawer>
    );
    expect(container).toBeEmptyDOMElement();
  });
});

describe('HuiDrawerD / HuiDrawerM', () => {
  it('HuiDrawerD renders without a HandyShadcnUiProvider ancestor', () => {
    // Raw testing-library render (not test-utils' wrapped one) — proving no provider is needed
    // is the whole point of picking a fixed variant over HuiDrawer's own useIsMobile() pick.
    rtlRender(
      <HuiDrawerD onOpenChange={vi.fn()} open>
        <HuiDrawerHeader title="Filters" />
        <HuiDrawerBody>Body content</HuiDrawerBody>
      </HuiDrawerD>
    );
    expect(screen.getByText('Filters')).toBeInTheDocument();
    expect(screen.getByText('Body content')).toBeInTheDocument();
  });

  it('HuiDrawerM renders without a HandyShadcnUiProvider ancestor', () => {
    rtlRender(
      <HuiDrawerM onOpenChange={vi.fn()} open>
        <HuiDrawerHeader title="Filters" />
        <HuiDrawerBody>Body content</HuiDrawerBody>
      </HuiDrawerM>
    );
    expect(screen.getByText('Filters')).toBeInTheDocument();
    expect(screen.getByText('Body content')).toBeInTheDocument();
  });
});
