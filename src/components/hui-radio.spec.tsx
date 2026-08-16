import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiRadio, HuiRadioGroup } from './hui-radio';

describe('HuiRadioGroup / HuiRadio', () => {
  it('renders each option', () => {
    render(
      <HuiRadioGroup onChange={vi.fn()} value="a">
        <HuiRadio label="Option A" value="a" />
        <HuiRadio label="Option B" value="b" />
      </HuiRadioGroup>
    );
    expect(screen.getByRole('radio', { name: 'Option A' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Option B' })).toBeInTheDocument();
  });

  it('marks the controlled value as checked', () => {
    render(
      <HuiRadioGroup onChange={vi.fn()} value="b">
        <HuiRadio label="Option A" value="a" />
        <HuiRadio label="Option B" value="b" />
      </HuiRadioGroup>
    );
    expect(screen.getByRole('radio', { name: 'Option A' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Option B' })).toBeChecked();
  });

  it('fires onChange with the newly selected value', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiRadioGroup onChange={onChange} value="a">
        <HuiRadio label="Option A" value="a" />
        <HuiRadio label="Option B" value="b" />
      </HuiRadioGroup>
    );
    await user.click(screen.getByRole('radio', { name: 'Option B' }));
    expect(onChange).toHaveBeenCalledWith('b');
  });

  it('does not fire onChange when readOnly', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiRadioGroup onChange={onChange} readOnly value="a">
        <HuiRadio label="Option A" value="a" />
        <HuiRadio label="Option B" value="b" />
      </HuiRadioGroup>
    );
    await user.click(screen.getByRole('radio', { name: 'Option B' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('disables every option when the group is disabled', () => {
    render(
      <HuiRadioGroup disabled onChange={vi.fn()} value="a">
        <HuiRadio label="Option A" value="a" />
        <HuiRadio label="Option B" value="b" />
      </HuiRadioGroup>
    );
    expect(screen.getByRole('radio', { name: 'Option A' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    expect(screen.getByRole('radio', { name: 'Option B' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  it('renders with a field label', () => {
    render(
      <HuiRadioGroup label="Gender" onChange={vi.fn()} value="a">
        <HuiRadio label="Option A" value="a" />
      </HuiRadioGroup>
    );
    expect(screen.getByText('Gender')).toBeInTheDocument();
  });

  it('renders in horizontal layout without crashing', () => {
    render(
      <HuiRadioGroup layout="horizontal" onChange={vi.fn()} value="a">
        <HuiRadio label="Option A" value="a" />
        <HuiRadio label="Option B" value="b" />
      </HuiRadioGroup>
    );
    expect(screen.getByRole('radio', { name: 'Option A' })).toBeInTheDocument();
  });
});
