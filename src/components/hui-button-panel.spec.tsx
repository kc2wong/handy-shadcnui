import { describe, expect, it } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiButtonPanel } from './hui-button-panel';

describe('HuiButtonPanel', () => {
  it('renders its children', () => {
    render(
      <HuiButtonPanel>
        <button type="button">Cancel</button>
        <button type="button">Save</button>
      </HuiButtonPanel>
    );
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('justifies content to the end by default (alignItems right)', () => {
    const { container } = render(
      <HuiButtonPanel>
        <button type="button">Save</button>
      </HuiButtonPanel>
    );
    expect(container.firstChild).toHaveClass('justify-end');
  });

  it('justifies content to the start when alignItems="left"', () => {
    const { container } = render(
      <HuiButtonPanel alignItems="left">
        <button type="button">Save</button>
      </HuiButtonPanel>
    );
    expect(container.firstChild).toHaveClass('justify-start');
  });

  it('applies a custom className', () => {
    const { container } = render(
      <HuiButtonPanel className="custom-class">
        <button type="button">Save</button>
      </HuiButtonPanel>
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });
});
