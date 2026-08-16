import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import { HuiTab, HuiTabList } from './hui-tab';

describe('HuiTabList / HuiTab', () => {
  it('renders each tab trigger by name', () => {
    render(
      <HuiTabList selectedValue="personal">
        <HuiTab name="Personal" value="personal">
          Personal form
        </HuiTab>
        <HuiTab name="Employment" value="employment">
          Employment form
        </HuiTab>
      </HuiTabList>
    );
    expect(screen.getByRole('tab', { name: 'Personal' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Employment' })).toBeInTheDocument();
  });

  it('shows the content of the selected tab', () => {
    render(
      <HuiTabList selectedValue="personal">
        <HuiTab name="Personal" value="personal">
          Personal form
        </HuiTab>
        <HuiTab name="Employment" value="employment">
          Employment form
        </HuiTab>
      </HuiTabList>
    );
    expect(screen.getByText('Personal form')).toBeVisible();
  });

  it('fires onTabSelect with the clicked tab value', async () => {
    const onTabSelect = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiTabList onTabSelect={onTabSelect} selectedValue="personal">
        <HuiTab name="Personal" value="personal">
          Personal form
        </HuiTab>
        <HuiTab name="Employment" value="employment">
          Employment form
        </HuiTab>
      </HuiTabList>
    );
    await user.click(screen.getByRole('tab', { name: 'Employment' }));
    expect(onTabSelect).toHaveBeenCalledWith({ value: 'employment' });
  });

  it('disables a tab marked disabled', () => {
    render(
      <HuiTabList selectedValue="personal">
        <HuiTab disabled name="Personal" value="personal">
          Personal form
        </HuiTab>
      </HuiTabList>
    );
    expect(screen.getByRole('tab', { name: 'Personal' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('defaults the tab value to its name when value is omitted', () => {
    render(
      <HuiTabList selectedValue="Personal">
        <HuiTab name="Personal">Personal form</HuiTab>
      </HuiTabList>
    );
    expect(screen.getByText('Personal form')).toBeVisible();
  });
});
