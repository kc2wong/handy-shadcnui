import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@/test/test-utils';

import {
  HuiMenuBar,
  HuiMenuBarCheckboxItem,
  HuiMenuBarItem,
  HuiMenuBarMenu,
  HuiMenuBarRadioGroup,
  HuiMenuBarRadioItem,
} from './hui-menu-bar';

describe('HuiMenuBar', () => {
  it('renders the top-level trigger label', () => {
    render(
      <HuiMenuBar>
        <HuiMenuBarMenu label="File">
          <HuiMenuBarItem>New</HuiMenuBarItem>
        </HuiMenuBarMenu>
      </HuiMenuBar>
    );
    expect(screen.getByRole('menuitem', { name: 'File' })).toBeInTheDocument();
  });

  it('shows menu items after clicking the trigger', async () => {
    const user = userEvent.setup();
    render(
      <HuiMenuBar>
        <HuiMenuBarMenu label="File">
          <HuiMenuBarItem>New</HuiMenuBarItem>
        </HuiMenuBarMenu>
      </HuiMenuBar>
    );
    await user.click(screen.getByRole('menuitem', { name: 'File' }));
    expect(await screen.findByText('New')).toBeInTheDocument();
  });

  it('fires onClick when an item is activated', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiMenuBar>
        <HuiMenuBarMenu label="File">
          <HuiMenuBarItem onClick={onClick}>New</HuiMenuBarItem>
        </HuiMenuBarMenu>
      </HuiMenuBar>
    );
    await user.click(screen.getByRole('menuitem', { name: 'File' }));
    await user.click(await screen.findByText('New'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('fires onCheckedChange for a checkbox item', async () => {
    const onCheckedChange = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiMenuBar>
        <HuiMenuBarMenu label="File">
          <HuiMenuBarCheckboxItem checked={false} onCheckedChange={onCheckedChange}>
            Autosave
          </HuiMenuBarCheckboxItem>
        </HuiMenuBarMenu>
      </HuiMenuBar>
    );
    await user.click(screen.getByRole('menuitem', { name: 'File' }));
    await user.click(await screen.findByText('Autosave'));
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it('fires onValueChange for a radio item', async () => {
    const onValueChange = vi.fn();
    const user = userEvent.setup();
    render(
      <HuiMenuBar>
        <HuiMenuBarMenu label="Export as">
          <HuiMenuBarRadioGroup onValueChange={onValueChange} value="pdf">
            <HuiMenuBarRadioItem value="pdf">PDF</HuiMenuBarRadioItem>
            <HuiMenuBarRadioItem value="csv">CSV</HuiMenuBarRadioItem>
          </HuiMenuBarRadioGroup>
        </HuiMenuBarMenu>
      </HuiMenuBar>
    );
    await user.click(screen.getByRole('menuitem', { name: 'Export as' }));
    await user.click(await screen.findByText('CSV'));
    expect(onValueChange).toHaveBeenCalledWith('csv', expect.anything());
  });
});
