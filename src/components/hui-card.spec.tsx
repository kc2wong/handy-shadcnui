import { describe, expect, it } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiCard, HuiCardFooter, HuiCardHeader, HuiCardPreview } from './hui-card';

describe('HuiCard family', () => {
  it('renders header, preview, and footer content', () => {
    render(
      <HuiCard>
        <HuiCardHeader description="Q2 2026" header="Quarterly Report" />
        <HuiCardPreview>
          <img alt="preview" src="/preview.png" />
        </HuiCardPreview>
        <HuiCardFooter>
          <button type="button">View</button>
        </HuiCardFooter>
      </HuiCard>
    );
    expect(screen.getByText('Quarterly Report')).toBeInTheDocument();
    expect(screen.getByText('Q2 2026')).toBeInTheDocument();
    expect(screen.getByAltText('preview')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'View' })).toBeInTheDocument();
  });

  it('renders header action content', () => {
    render(
      <HuiCard>
        <HuiCardHeader action={<button type="button">More</button>} header="Title" />
      </HuiCard>
    );
    expect(screen.getByRole('button', { name: 'More' })).toBeInTheDocument();
  });

  it('renders footer action content', () => {
    render(
      <HuiCard>
        <HuiCardFooter action={<button type="button">More</button>} />
      </HuiCard>
    );
    expect(screen.getByRole('button', { name: 'More' })).toBeInTheDocument();
  });

  it('applies a custom className', () => {
    const { container } = render(<HuiCard className="custom-class">content</HuiCard>);
    expect(container.firstChild).toHaveClass('custom-class');
  });
});
