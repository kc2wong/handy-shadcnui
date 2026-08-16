import userEvent from '@testing-library/user-event';
import { useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useBreadcrumb } from '@/hooks/use-breadcrumb';
import { render, screen } from '@/test/test-utils';

import { HuiBreadcrumb } from './hui-breadcrumb';

/** Seeds the breadcrumb trail on mount, then renders HuiBreadcrumb — the only way to drive it, since it takes no props and is entirely useBreadcrumb()-controlled. */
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

  it('shows the full trail by default, even with 3+ items', () => {
    render(<Seeded labels={['A', 'B', 'C']} />);
    expect(screen.getByText('B')).toBeInTheDocument();
    expect(screen.queryByLabelText('Expand breadcrumb')).not.toBeInTheDocument();
  });

  it('collapses to first ... last after clicking the current page with 3+ items', async () => {
    const user = userEvent.setup();
    render(<Seeded labels={['A', 'B', 'C']} />);
    await user.click(screen.getByText('C'));
    expect(screen.getByLabelText('Expand breadcrumb')).toBeInTheDocument();
    expect(screen.queryByText('B')).not.toBeInTheDocument();
  });
});
