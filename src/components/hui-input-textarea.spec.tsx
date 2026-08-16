import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiInputTextArea } from './hui-input-textarea';

describe('HuiInputTextArea', () => {
  it('renders its label and value', () => {
    render(<HuiInputTextArea label="Bio" onChange={vi.fn()} value="Hello" />);
    expect(screen.getByLabelText('Bio')).toHaveValue('Hello');
  });

  it('fires onChange as the user types', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<HuiInputTextArea label="Bio" onChange={onChange} value="" />);
    await user.type(screen.getByLabelText('Bio'), 'H');
    expect(onChange).toHaveBeenCalledWith('H');
  });

  it('shows a character counter when maxLength is set', () => {
    render(<HuiInputTextArea label="Bio" maxLength={300} onChange={vi.fn()} value="Hello" />);
    expect(screen.getByText('5/300')).toBeInTheDocument();
  });

  it('renders as disabled', () => {
    render(<HuiInputTextArea disabled label="Bio" onChange={vi.fn()} value="Hello" />);
    expect(screen.getByLabelText('Bio')).toBeDisabled();
  });
});
