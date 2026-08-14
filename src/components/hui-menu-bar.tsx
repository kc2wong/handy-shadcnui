import * as React from 'react';

import {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarLabel,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
  MenubarShortcut,
} from '@/components/shadcn/ui/menubar';

type HuiMenuBarProps = {
  /** Custom CSS class for the menu bar root. */
  className?: string;
  /** Custom CSS styles for the menu bar root. */
  style?: React.CSSProperties;
  /** One or more HuiMenuBarMenu. */
  children: React.ReactNode;
};

/** A horizontal bar of dropdown menus, e.g. a desktop-app-style File/Edit/View menu. */
const HuiMenuBar: React.FC<HuiMenuBarProps> = ({ className, style, children }) => {
  return (
    <Menubar className={className} style={style}>
      {children}
    </Menubar>
  );
};

type HuiMenuBarMenuProps = {
  /** Trigger label for this top-level dropdown, e.g. 'File'. */
  label: React.ReactNode;
  /** Disables the trigger. Defaults to false. */
  disabled?: boolean;
  /** HuiMenuBarItem / HuiMenuBarCheckboxItem / HuiMenuBarRadioGroup / HuiMenuBarSeparator / HuiMenuBarLabel / HuiMenuBarSub. */
  children: React.ReactNode;
};

/** One top-level dropdown menu inside a HuiMenuBar. */
const HuiMenuBarMenu: React.FC<HuiMenuBarMenuProps> = ({ label, disabled, children }) => {
  return (
    <MenubarMenu>
      <MenubarTrigger disabled={disabled}>{label}</MenubarTrigger>
      <MenubarContent>{children}</MenubarContent>
    </MenubarMenu>
  );
};

type HuiMenuBarItemProps = {
  /** Icon rendered before the label. */
  icon?: React.ReactNode;
  /** Shortcut text rendered at the far end, e.g. 'Ctrl+N'. */
  shortcut?: React.ReactNode;
  /** Disables the item. Defaults to false. */
  disabled?: boolean;
  /** Fires when the item is activated. */
  onClick?: () => void;
  /** Label content. */
  children: React.ReactNode;
};

/** A single actionable entry inside a HuiMenuBarMenu. */
const HuiMenuBarItem: React.FC<HuiMenuBarItemProps> = ({
  icon,
  shortcut,
  disabled,
  onClick,
  children,
}) => {
  return (
    <MenubarItem disabled={disabled} onClick={onClick}>
      {icon}
      {children}
      {shortcut && <MenubarShortcut>{shortcut}</MenubarShortcut>}
    </MenubarItem>
  );
};

type HuiMenuBarCheckboxItemProps = {
  /** Controlled checked state. */
  checked: boolean;
  /** Fires with the new checked state. */
  onCheckedChange: (checked: boolean) => void;
  /** Disables the item. Defaults to false. */
  disabled?: boolean;
  /** Shortcut text rendered at the far end, e.g. 'Ctrl+B'. */
  shortcut?: React.ReactNode;
  /** Label content. */
  children: React.ReactNode;
};

/** A toggleable entry inside a HuiMenuBarMenu. */
const HuiMenuBarCheckboxItem: React.FC<HuiMenuBarCheckboxItemProps> = ({
  checked,
  onCheckedChange,
  disabled,
  shortcut,
  children,
}) => {
  return (
    <MenubarCheckboxItem checked={checked} disabled={disabled} onCheckedChange={onCheckedChange}>
      {children}
      {shortcut && <MenubarShortcut>{shortcut}</MenubarShortcut>}
    </MenubarCheckboxItem>
  );
};

type HuiMenuBarRadioGroupProps = {
  /** Controlled selected value. */
  value: string;
  /** Fires with the newly selected value. */
  onValueChange: (value: string) => void;
  /** One or more HuiMenuBarRadioItem. */
  children: React.ReactNode;
};

/** Groups mutually-exclusive HuiMenuBarRadioItem entries inside a HuiMenuBarMenu. */
const HuiMenuBarRadioGroup: React.FC<HuiMenuBarRadioGroupProps> = ({
  value,
  onValueChange,
  children,
}) => {
  return (
    <MenubarRadioGroup onValueChange={onValueChange} value={value}>
      {children}
    </MenubarRadioGroup>
  );
};

type HuiMenuBarRadioItemProps = {
  /** Value reported to the parent HuiMenuBarRadioGroup when selected. */
  value: string;
  /** Disables the item. Defaults to false. */
  disabled?: boolean;
  /** Label content. */
  children: React.ReactNode;
};

/** A single selectable entry inside a HuiMenuBarRadioGroup. */
const HuiMenuBarRadioItem: React.FC<HuiMenuBarRadioItemProps> = ({
  value,
  disabled,
  children,
}) => {
  return (
    <MenubarRadioItem disabled={disabled} value={value}>
      {children}
    </MenubarRadioItem>
  );
};

type HuiMenuBarSeparatorProps = {
  /** Custom CSS class for the separator. */
  className?: string;
};

/** A horizontal rule between entries inside a HuiMenuBarMenu. */
const HuiMenuBarSeparator: React.FC<HuiMenuBarSeparatorProps> = ({ className }) => {
  return <MenubarSeparator className={className} />;
};

type HuiMenuBarLabelProps = {
  /** Label content. */
  children: React.ReactNode;
};

/** A non-interactive group heading inside a HuiMenuBarMenu. */
const HuiMenuBarLabel: React.FC<HuiMenuBarLabelProps> = ({ children }) => {
  return <MenubarLabel>{children}</MenubarLabel>;
};

type HuiMenuBarSubProps = {
  /** Trigger label for this nested submenu. */
  label: React.ReactNode;
  /** Disables the trigger. Defaults to false. */
  disabled?: boolean;
  /** HuiMenuBarItem / HuiMenuBarCheckboxItem / HuiMenuBarRadioGroup / HuiMenuBarSeparator / HuiMenuBarLabel. */
  children: React.ReactNode;
};

/** A nested dropdown, triggered from within a parent HuiMenuBarMenu. */
const HuiMenuBarSub: React.FC<HuiMenuBarSubProps> = ({ label, disabled, children }) => {
  return (
    <MenubarSub>
      <MenubarSubTrigger disabled={disabled}>{label}</MenubarSubTrigger>
      <MenubarSubContent>{children}</MenubarSubContent>
    </MenubarSub>
  );
};

export {
  HuiMenuBar,
  HuiMenuBarMenu,
  HuiMenuBarItem,
  HuiMenuBarCheckboxItem,
  HuiMenuBarRadioGroup,
  HuiMenuBarRadioItem,
  HuiMenuBarSeparator,
  HuiMenuBarLabel,
  HuiMenuBarSub,
};
export type {
  HuiMenuBarProps,
  HuiMenuBarMenuProps,
  HuiMenuBarItemProps,
  HuiMenuBarCheckboxItemProps,
  HuiMenuBarRadioGroupProps,
  HuiMenuBarRadioItemProps,
  HuiMenuBarSeparatorProps,
  HuiMenuBarLabelProps,
  HuiMenuBarSubProps,
};
