import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiInputGroup } from './hui-input-group';
import { HuiInputText } from './hui-input-text';

describe('HuiInputGroup', () => {
  it('renders the group label and each item', () => {
    render(
      <HuiInputGroup
        items={[
          { element: <HuiInputText onChange={vi.fn()} value="Hong Kong" /> },
          { element: <HuiInputText onChange={vi.fn()} value="000000" /> },
        ]}
        label="City / Zip"
      />
    );
    expect(screen.getByText('City / Zip')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Hong Kong')).toBeInTheDocument();
    expect(screen.getByDisplayValue('000000')).toBeInTheDocument();
  });

  it("hides each item's own label, using its placeholder fallback instead", () => {
    render(
      <HuiInputGroup
        items={[{ element: <HuiInputText label="City" onChange={vi.fn()} value="" /> }]}
        label="Address"
      />
    );
    // The item's own "City" label is suppressed; it becomes the placeholder instead.
    expect(screen.queryByText('City')).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText('City')).toBeInTheDocument();
  });

  it('clears every item when the group eraser is clicked', async () => {
    const onChangeCity = vi.fn();
    const onChangeZip = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiInputGroup
        items={[
          { element: <HuiInputText onChange={onChangeCity} value="Hong Kong" /> },
          { element: <HuiInputText onChange={onChangeZip} value="000000" /> },
        ]}
        label="City / Zip"
      />
    );
    await user.click(screen.getByTestId('eraser-icon'));
    expect(onChangeCity).toHaveBeenCalledWith(null);
    expect(onChangeZip).toHaveBeenCalledWith(null);
  });
});
