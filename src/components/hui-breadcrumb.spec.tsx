import { render as rtlRender } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useBreadcrumb } from '@/hooks/use-breadcrumb';
import { render, screen } from '@/test/test-utils';

import { HuiBreadcrumb } from './hui-breadcrumb';

/** Seeds the breadcrumb trail on mount, then renders HuiBreadcrumb with no `items` prop, so it falls back to useBreadcrumb()'s own trail. */
const Seeded = ({ labels }: { labels: string[] }) => {
  const { start, append } = useBreadcrumb();
  useEffect(() => {
    const [first, ...rest] = labels;
    start({ label: () => first });
    rest.forEach((label) => append({ label: () => label }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <HuiBreadcrumb />;
};

describe('HuiBreadcrumb', () => {
  it('renders each item label', () => {
    render(<Seeded labels={['Home', 'Settings']} />);
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('renders the last item as the current page', () => {
    render(<Seeded labels={['Home', 'Settings']} />);
    expect(screen.getByText('Settings').closest('[aria-current="page"]')).not.toBeNull();
  });

  it('renders an action item as a clickable button', async () => {
    const action = vi.fn();
    const Custom = () => {
      const { start, append } = useBreadcrumb();
      useEffect(() => {
        start({ label: () => 'Home', action });
        append({ label: () => 'Settings' });
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, []);
      return <HuiBreadcrumb />;
    };
    render(<Custom />);
    expect(screen.getByRole('button', { name: 'Home' })).toBeInTheDocument();
  });

  it('starts expanded (not collapsed) by default with 3+ items', () => {
    render(<Seeded labels={['A', 'B', 'C']} />);
    expect(screen.queryByLabelText('Expand breadcrumb')).not.toBeInTheDocument();
    expect(screen.getByText('B')).toBeInTheDocument();
  });

  it('collapses to first ... last after clicking the current page (starts expanded by default)', async () => {
    const user = userEvent.setup();
    render(<Seeded labels={['A', 'B', 'C']} />);
    await user.click(screen.getByText('C'));
    expect(screen.getByLabelText('Expand breadcrumb')).toBeInTheDocument();
    expect(screen.queryByText('B')).not.toBeInTheDocument();
  });

  it('isCollapsed={false} starts expanded even with 3+ items', () => {
    render(<HuiBreadcrumb isCollapsed={false} items={[{ label: 'A' }, { label: 'B' }, { label: 'C' }]} />);
    expect(screen.getByText('B')).toBeInTheDocument();
    expect(screen.queryByLabelText('Expand breadcrumb')).not.toBeInTheDocument();
  });

  it('collapsable={false} never collapses, even with 3+ items', async () => {
    const user = userEvent.setup();
    render(
      <HuiBreadcrumb collapsable={false} items={[{ label: 'A' }, { label: 'B' }, { label: 'C' }]} />
    );
    expect(screen.getByText('B')).toBeInTheDocument();
    expect(screen.queryByLabelText('Expand breadcrumb')).not.toBeInTheDocument();

    // The current-page item isn't a toggle target either when collapsable is false.
    await user.click(screen.getByText('C'));
    expect(screen.getByText('B')).toBeInTheDocument();
  });

  it('renders the given `items` prop instead of calling start()/append()', () => {
    render(<HuiBreadcrumb items={[{ label: () => 'Home' }, { label: () => 'Settings' }]} />);
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('accepts a plain string label and renders `href` as a real link', () => {
    render(<HuiBreadcrumb items={[{ label: 'Home', href: '/en/home' }, { label: 'Notice' }]} />);
    const link = screen.getByRole('link', { name: 'Home' });
    expect(link).toHaveAttribute('href', '/en/home');
    expect(screen.getByText('Notice')).toBeInTheDocument();
  });

  it('prefers the `items` prop over useBreadcrumb()’s own trail when both are present', () => {
    const WithBoth = () => {
      const { start } = useBreadcrumb();
      useEffect(() => {
        start({ label: () => 'From hook' });
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, []);
      return <HuiBreadcrumb items={[{ label: () => 'From prop' }]} />;
    };
    render(<WithBoth />);
    expect(screen.getByText('From prop')).toBeInTheDocument();
    expect(screen.queryByText('From hook')).not.toBeInTheDocument();
  });

  it('renders with an `items` prop and no BreadcrumbProvider ancestor at all', () => {
    // Deliberately the raw testing-library render, not the wrapped one from test-utils, since
    // proving this doesn't need a provider is the whole point — useBreadcrumb() (and thus
    // BreadcrumbProvider) must never be called when `items` is supplied.
    rtlRender(<HuiBreadcrumb items={[{ label: 'Home' }, { label: 'Settings' }]} />);
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('collapses `items`-prop trails the same way, using its own local toggle state', async () => {
    const user = userEvent.setup();
    render(
      <HuiBreadcrumb items={[{ label: () => 'A' }, { label: () => 'B' }, { label: () => 'C' }]} />
    );
    expect(screen.getByText('B')).toBeInTheDocument();
    await user.click(screen.getByText('C'));
    expect(screen.getByLabelText('Expand breadcrumb')).toBeInTheDocument();
    expect(screen.queryByText('B')).not.toBeInTheDocument();
  });

  it('toggles independently per instance, since collapse state is no longer shared/global', async () => {
    const user = userEvent.setup();
    const items = [{ label: 'A' }, { label: 'B' }, { label: 'C' }];
    render(
      <>
        <div data-testid="first">
          <HuiBreadcrumb items={items} />
        </div>
        <div data-testid="second">
          <HuiBreadcrumb items={items} />
        </div>
      </>
    );
    const [firstCurrentPage] = screen.getAllByText('C');
    await user.click(firstCurrentPage);
    expect(screen.getAllByLabelText('Expand breadcrumb')).toHaveLength(1);
  });
});
