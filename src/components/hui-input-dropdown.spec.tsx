import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiInputDropdown } from './hui-input-dropdown';

const options = [
  { value: 'hk', text: 'Hong Kong' },
  { value: 'gb', text: 'United Kingdom' },
];

describe('HuiInputDropdown', () => {
  it('renders the placeholder when no value is selected', () => {
    render(
      <HuiInputDropdown
        label="Country"
        onChange={vi.fn()}
        options={options}
        placeholder="Select a country"
        value={null}
      />
    );
    expect(screen.getByText('Select a country')).toBeInTheDocument();
  });

  it("renders the selected option's text", () => {
    render(<HuiInputDropdown label="Country" onChange={vi.fn()} options={options} value="hk" />);
    expect(screen.getByText('Hong Kong')).toBeInTheDocument();
  });

  it('fires onChange with the clicked option', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<HuiInputDropdown label="Country" onChange={onChange} options={options} value={null} />);
    await user.click(screen.getByRole('combobox'));
    await user.click(await screen.findByText('United Kingdom'));
    expect(onChange).toHaveBeenCalledWith('gb');
  });

  it('renders as disabled', () => {
    render(
      <HuiInputDropdown
        disabled
        label="Country"
        onChange={vi.fn()}
        options={options}
        value={null}
      />
    );
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('shows an eraser that clears the value when set', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<HuiInputDropdown label="Country" onChange={onChange} options={options} value="hk" />);
    await user.click(screen.getByTestId('eraser-icon'));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it('renders contentBefore inside the trigger', () => {
    render(
      <HuiInputDropdown
        contentBefore={<span data-testid="leading-icon" />}
        label="Country"
        onChange={vi.fn()}
        options={options}
        value={null}
      />
    );
    expect(screen.getByTestId('leading-icon')).toBeInTheDocument();
  });
});
