import { describe, expect, it } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiDivider } from './hui-divider';

describe('HuiDivider', () => {
  it('renders a plain separator with no label', () => {
    const { container } = render(<HuiDivider />);
    expect(container.querySelector('[data-slot="separator"]')).toBeInTheDocument();
  });

  it('renders a centered label between two separators when children are given', () => {
    render(<HuiDivider>Section</HuiDivider>);
    expect(screen.getByText('Section')).toBeInTheDocument();
  });

  it('applies a custom className', () => {
    const { container } = render(<HuiDivider className="custom-class" />);
    expect(container.querySelector('.custom-class')).toBeInTheDocument();
  });
});
