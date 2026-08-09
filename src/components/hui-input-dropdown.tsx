import { ChevronDown } from 'lucide-react';
import * as React from 'react';

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/shadcn/ui/drawer';
import { Input } from '@/components/shadcn/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/shadcn/ui/select';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import { withInputField, type FieldLayoutProps } from './with-input-field';

type HuiInputDropdownOption = {
  disabled?: boolean;
  value: string;
  text: string;
  group?: string;
  /** Custom render function for the option content. */
  render?: () => React.ReactNode;
};

type BaseInputDropdownProps = {
  /** Selected value(s). String for single-select, array of strings for multi-select. */
  value: string | string[] | null;
  /** Callback fired when selection changes. */
  onChange: (value: string | string[] | null) => void;
  /** List of options to display. */
  options: HuiInputDropdownOption[];
  /** Enables multi-select (toggles options, keeps the popup open). Defaults to false. */
  multiselect?: boolean;
  placeholder?: string;
  /** When true, the popup/drawer no longer accepts a new selection. Defaults to false. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Custom CSS class for the dropdown root. */
  className?: string;
  /** Custom CSS styles for the dropdown root. */
  style?: React.CSSProperties;
};

// ─── Shared utilities ─────────────────────────────────────────────────────────

type GroupedOptions = {
  groups: Record<string, HuiInputDropdownOption[]>;
  ungrouped: HuiInputDropdownOption[];
};

const computeNewSelection = (
  val: string,
  selectedValues: string[],
  multiselect: boolean
): string | string[] | null => {
  if (!multiselect) {
    return val;
  }
  return selectedValues.includes(val)
    ? selectedValues.filter((v) => v !== val)
    : [...selectedValues, val];
};

const useGroupedOptions = (options: HuiInputDropdownOption[]) =>
  React.useMemo<GroupedOptions>(() => {
    const groups: Record<string, HuiInputDropdownOption[]> = {};
    const ungrouped: HuiInputDropdownOption[] = [];
    options.forEach((option) => {
      if (option.group) {
        (groups[option.group] ??= []).push(option);
      } else {
        ungrouped.push(option);
      }
    });
    return { groups, ungrouped };
  }, [options]);

const formatDisplayText = (
  value: string | string[] | null,
  options: HuiInputDropdownOption[],
  placeholder?: string
) => {
  const values = value == null ? [] : Array.isArray(value) ? value : [value];
  if (values.length === 0) {
    return placeholder ?? '';
  }
  return options
    .filter((o) => values.includes(o.value))
    .map((o) => o.text)
    .join(', ');
};

const OptionRow: React.FC<{
  option: HuiInputDropdownOption;
  selected: boolean;
  onSelect: (value: string) => void;
}> = ({ option, selected, onSelect }) => (
  <div
    aria-disabled={option.disabled}
    aria-selected={selected}
    className={cn(
      'flex cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm outline-none select-none',
      selected && 'bg-accent text-accent-foreground',
      option.disabled
        ? 'pointer-events-none opacity-50'
        : 'hover:bg-accent hover:text-accent-foreground'
    )}
    onClick={() => onSelect(option.value)}
    role="option"
  >
    {option.render ? option.render() : option.text}
  </div>
);

const OptionList: React.FC<{
  groupedOptions: GroupedOptions;
  selectedValues: string[];
  onSelect: (value: string) => void;
}> = ({ groupedOptions, selectedValues, onSelect }) => (
  <div className="flex flex-col gap-0.5" role="listbox">
    {groupedOptions.ungrouped.map((option) => (
      <OptionRow
        key={option.value}
        onSelect={onSelect}
        option={option}
        selected={selectedValues.includes(option.value)}
      />
    ))}
    {Object.entries(groupedOptions.groups).map(([label, groupOptions]) => (
      <div key={label}>
        <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">{label}</div>
        {groupOptions.map((option) => (
          <OptionRow
            key={option.value}
            onSelect={onSelect}
            option={option}
            selected={selectedValues.includes(option.value)}
          />
        ))}
      </div>
    ))}
  </div>
);

const SelectOptionItems: React.FC<{ groupedOptions: GroupedOptions }> = ({ groupedOptions }) => (
  <>
    {groupedOptions.ungrouped.map((option) => (
      <SelectItem
        key={option.value}
        className="pl-6"
        disabled={option.disabled}
        value={option.value}
      >
        {option.render ? option.render() : option.text}
      </SelectItem>
    ))}
    {Object.entries(groupedOptions.groups).map(([label, groupOptions]) => (
      <SelectGroup key={label}>
        <SelectLabel>{label}</SelectLabel>
        {groupOptions.map((option) => (
          <SelectItem
            key={option.value}
            className="pl-6"
            disabled={option.disabled}
            value={option.value}
          >
            {option.render ? option.render() : option.text}
          </SelectItem>
        ))}
      </SelectGroup>
    ))}
  </>
);

// ─── Components ───────────────────────────────────────────────────────────────

/** @internal Drawer-only dropdown variant used by HuiInputDropdown. Also intended for reuse by a future HuiTable's pagination bar. */
const MobileDropdown: React.FC<BaseInputDropdownProps & { id?: string; drawerTitle?: string }> = (
  props
) => {
  const {
    value,
    onChange,
    options,
    multiselect = false,
    placeholder,
    className,
    style,
    disabled,
    readOnly = false,
    drawerTitle,
    id,
  } = props;

  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const groupedOptions = useGroupedOptions(options);
  const selectedValues = React.useMemo(
    () => (value == null ? [] : Array.isArray(value) ? value : [value]),
    [value]
  );

  const handleOptionSelect = (val: string) => {
    if (readOnly) {
      return;
    }
    onChange(computeNewSelection(val, selectedValues, multiselect));
    if (!multiselect) {
      setIsDrawerOpen(false);
    }
  };

  return (
    <div className={cn('relative', className)} style={style}>
      <Drawer onOpenChange={setIsDrawerOpen} open={isDrawerOpen}>
        <DrawerTrigger
          render={
            <Input
              autoComplete="off"
              className="cursor-pointer pr-8"
              disabled={disabled}
              id={id}
              onKeyDown={(e) => e.preventDefault()}
              placeholder={placeholder}
              readOnly
              type="text"
              value={formatDisplayText(value, options)}
            />
          }
        />
        <ChevronDown
          className={cn(
            'pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-muted-foreground',
            disabled && 'opacity-50'
          )}
        />
        <DrawerContent className="[--drawer-height:60vh]">
          {drawerTitle && (
            <DrawerHeader>
              <DrawerTitle>{drawerTitle}</DrawerTitle>
            </DrawerHeader>
          )}
          <div className="overflow-y-auto p-4">
            <OptionList
              groupedOptions={groupedOptions}
              onSelect={handleOptionSelect}
              selectedValues={selectedValues}
            />
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
};

const RawInputDropdown: React.FC<BaseInputDropdownProps & { id?: string; drawerTitle?: string }> = (
  props
) => {
  const {
    value,
    onChange,
    options,
    multiselect = false,
    placeholder,
    className,
    style,
    disabled,
    readOnly = false,
    id,
  } = props;

  const isMobile = useIsMobile();
  const groupedOptions = useGroupedOptions(options);

  if (isMobile) {
    return <MobileDropdown {...props} />;
  }

  return (
    <Select
      disabled={disabled}
      multiple={multiselect}
      onValueChange={(val) => onChange(val as string | string[] | null)}
      readOnly={readOnly}
      value={value}
    >
      <SelectTrigger className={cn('w-full', className)} id={id} style={style}>
        <SelectValue>
          {(val: string | string[] | null) => formatDisplayText(val, options, placeholder)}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectOptionItems groupedOptions={groupedOptions} />
      </SelectContent>
    </Select>
  );
};

const EnhancedInputDropdown = withInputField(RawInputDropdown);

/** Props for HuiInputDropdown. */
type HuiInputDropdownProps = BaseInputDropdownProps & FieldLayoutProps;

/** Dropdown with single or multi-select. Renders a bottom-sheet drawer on mobile instead of a popup. */
const HuiInputDropdown: React.FC<HuiInputDropdownProps> = (props) => {
  const { value, onChange, ...rest } = props;
  const hasValue = Array.isArray(value) ? value.length > 0 : value !== null && value !== '';
  const onClear = hasValue ? () => onChange(props.multiselect === true ? [] : null) : undefined;

  return (
    <EnhancedInputDropdown
      {...rest}
      drawerTitle={props.label ?? props.placeholder}
      onChange={onChange}
      onClear={onClear}
      value={value}
    />
  );
};

export { HuiInputDropdown, MobileDropdown as HuiMobileDropdown };
export type { HuiInputDropdownOption, HuiInputDropdownProps };
