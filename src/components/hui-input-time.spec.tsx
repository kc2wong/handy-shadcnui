import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiInputTime, type HuiInputTimeProps } from './hui-input-time';

describe('HuiInputTime', () => {
  it('renders the formatted 24-hour value', () => {
    render(
      <HuiInputTime
        label="Shift Start"
        onChange={vi.fn()}
        value={{ hour: 9, minute: 30, second: 0 }}
      />
    );
    expect(screen.getByLabelText('Shift Start')).toHaveValue('09:30');
  });

  it('includes seconds when withSeconds is set', () => {
    render(
      <HuiInputTime
        label="Shift Start"
        onChange={vi.fn()}
        value={{ hour: 9, minute: 30, second: 15 }}
        withSeconds
      />
    );
    expect(screen.getByLabelText('Shift Start')).toHaveValue('09:30:15');
  });

  it('shows an AM/PM toggle in 12-hour format', () => {
    render(
      <HuiInputTime
        in24HourFormat={false}
        label="Shift Start"
        onChange={vi.fn()}
        value={{ hour: 9, minute: 30, second: 0 }}
      />
    );
    expect(screen.getByText('AM')).toBeInTheDocument();
  });

  it('increments the minute segment when the up arrow is clicked', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <HuiInputTime
        label="Shift Start"
        onChange={onChange}
        value={{ hour: 9, minute: 30, second: 0 }}
      />
    );
    const up = container.querySelector('.lucide-chevron-up');
    expect(up).not.toBeNull();
    await user.click(up!);
    expect(onChange).toHaveBeenCalledWith({ hour: 9, minute: 31, second: 0 });
  });

  it('renders as read-only without arrows responding', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    // Cast bypasses the readOnly/onChange discriminated union (which forbids constructing this
    // combination at the type level) — this test verifies the runtime guard still holds even for
    // a caller that ignores the type, e.g. plain JS or a forced override.
    const { container } = render(
      <HuiInputTime
        {...({
          label: 'Shift Start',
          onChange,
          readOnly: true,
          value: { hour: 9, minute: 30, second: 0 },
        } as unknown as HuiInputTimeProps)}
      />
    );
    const up = container.querySelector('.lucide-chevron-up');
    await user.click(up!);
    expect(onChange).not.toHaveBeenCalled();
  });
});
