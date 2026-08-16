import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiTooltip } from './hui-tooltip';

describe('HuiTooltip', () => {
  it('renders the wrapped child', () => {
    render(
      <HuiTooltip text="Delete this record">
        <button type="button">Delete</button>
      </HuiTooltip>
    );
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('shows the message on hover', async () => {
    const user = userEvent.setup();
    render(
      <HuiTooltip text="Delete this record">
        <button type="button">Delete</button>
      </HuiTooltip>
    );
    await user.hover(screen.getByRole('button', { name: 'Delete' }));
    expect(
      await screen.findByText('Delete this record', {}, { timeout: 3000 })
    ).toBeInTheDocument();
  });

  it('shows the message on click when showOn="click"', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <HuiTooltip showOn="click" text="Copied!">
        <button type="button">Copy</button>
      </HuiTooltip>
    );
    // The click-mode trigger wraps the child in its own role="button" span sharing the same
    // accessible name, so query the real <button> element directly rather than by role/name.
    await user.click(container.querySelector('button')!);
    expect(await screen.findByText('Copied!')).toBeInTheDocument();
  });

  it('renders a disabled child as-is with no tooltip affordance', () => {
    render(
      <HuiTooltip text="Delete this record">
        <button disabled type="button">
          Delete
        </button>
      </HuiTooltip>
    );
    expect(screen.getByRole('button', { name: 'Delete' })).toBeDisabled();
  });
});
