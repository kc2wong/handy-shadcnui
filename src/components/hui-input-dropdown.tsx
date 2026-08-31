import { Check, ChevronDown, X } from 'lucide-react';
import * as React from 'react';

import { Input } from '@/components/shadcn/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/shadcn/ui/select';
import { Separator } from '@/components/shadcn/ui/separator';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import { HuiIconButton } from './hui-button';
import { HuiDrawerM, HuiDrawerHeader, HuiDrawerBody } from './hui-drawer';
import {
  inputAppearanceClass,
  withInputField,
  type ConditionalOnChange,
  type FieldLayoutProps,
  type InputAppearance,
} from './with-input-field';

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
  /** List of options to display. */
  options: HuiInputDropdownOption[];
  /** Enables multi-select (toggles options, keeps the popup open). Defaults to false. */
  multiselect?: boolean;
  placeholder?: string;
  /** Visual style of the dropdown box. Defaults to 'outline'. */
  appearance?: InputAppearance;
  /** Content rendered inside the dropdown box, left-aligned (e.g. an icon). */
  contentBefore?: React.ReactNode;
  /** Custom CSS class for the dropdown root. */
  className?: string;
  /** Custom CSS styles for the dropdown root. */
  style?: React.CSSProperties;
} & ConditionalOnChange<(value: string | string[] | null) => void>;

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
  className?: string;
}> = ({ option, selected, onSelect, className }) => (
  <div
    aria-disabled={option.disabled}
    aria-selected={selected}
    className={cn(
      'flex cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none',
      selected && 'bg-accent text-accent-foreground',
      option.disabled
        ? 'pointer-events-none opacity-50'
        : 'hover:bg-accent hover:text-accent-foreground',
      className
    )}
    onClick={() => onSelect(option.value)}
    role="option"
  >
    <span className="min-w-0 flex-1">{option.render ? option.render() : option.text}</span>
    {selected && <Check className="h-4 w-4 shrink-0" />}
  </div>
);

const OptionList: React.FC<{
  groupedOptions: GroupedOptions;
  selectedValues: string[];
  onSelect: (value: string) => void;
}> = ({ groupedOptions, selectedValues, onSelect }) => {
  const groupEntries = Object.entries(groupedOptions.groups);

  return (
    <div className="flex flex-col gap-0.5" role="listbox">
      {groupedOptions.ungrouped.map((option) => (
        <OptionRow
          key={option.value}
          onSelect={onSelect}
          option={option}
          selected={selectedValues.includes(option.value)}
        />
      ))}
      {groupEntries.map(([label, groupOptions], index) => (
        <React.Fragment key={label}>
          {(index > 0 || groupedOptions.ungrouped.length > 0) && <Separator className="my-1" />}
          <div className="px-4 py-1.5 text-xs font-medium text-muted-foreground">{label}</div>
          {groupOptions.map((option) => (
            <OptionRow
              key={option.value}
              className="pl-6"
              onSelect={onSelect}
              option={option}
              selected={selectedValues.includes(option.value)}
            />
          ))}
        </React.Fragment>
      ))}
    </div>
  );
};

const SelectOptionItems: React.FC<{ groupedOptions: GroupedOptions }> = ({ groupedOptions }) => {
  const groupEntries = Object.entries(groupedOptions.groups);

  return (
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
      {groupEntries.map(([label, groupOptions], index) => (
        <React.Fragment key={label}>
          {(index > 0 || groupedOptions.ungrouped.length > 0) && <SelectSeparator />}
          <SelectGroup>
            <SelectLabel className="pl-6">{label}</SelectLabel>
            {groupOptions.map((option) => (
              <SelectItem
                key={option.value}
                className="pl-9"
                disabled={option.disabled}
                value={option.value}
              >
                {option.render ? option.render() : option.text}
              </SelectItem>
            ))}
          </SelectGroup>
        </React.Fragment>
      ))}
    </>
  );
};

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
    drawerTitle,
    id,
    appearance,
    contentBefore,
  } = props;
  const readOnly = props.readOnly ?? false;
  const disabled = props.disabled ?? false;

  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const groupedOptions = useGroupedOptions(options);
  const selectedValues = React.useMemo(
    () => (value == null ? [] : Array.isArray(value) ? value : [value]),
    [value]
  );

  const handleOptionSelect = (val: string) => {
    if (readOnly || disabled) {
      return;
    }
    onChange?.(computeNewSelection(val, selectedValues, multiselect));
    if (!multiselect) {
      setIsDrawerOpen(false);
    }
  };

  return (
    <div className={cn('relative', className)} style={style}>
      {contentBefore && (
        <span
          className={cn(
            'pointer-events-none absolute inset-y-0 left-2.5 my-auto flex items-center text-muted-foreground [&_svg]:size-4',
            disabled && 'opacity-50'
          )}
        >
          {contentBefore}
        </span>
      )}
      <Input
        autoComplete="off"
        className={cn(
          inputAppearanceClass(appearance),
          'cursor-pointer pr-8',
          contentBefore && 'pl-8',
          className
        )}
        disabled={disabled}
        id={id}
        onClick={() => setIsDrawerOpen(true)}
        onKeyDown={(e) => e.preventDefault()}
        placeholder={placeholder}
        readOnly
        type="text"
        value={formatDisplayText(value, options)}
      />
      <ChevronDown
        className={cn(
          'pointer-events-none absolute inset-y-0 right-2.5 my-auto h-4 w-4 text-muted-foreground',
          disabled && 'opacity-50'
        )}
      />
      <HuiDrawerM
        onOpenChange={setIsDrawerOpen}
        open={isDrawerOpen}
        position="bottom"
        style={{ '--drawer-content-max-height': '50vh' } as React.CSSProperties}
      >
        {drawerTitle && (
          <HuiDrawerHeader
            action={
              <HuiIconButton
                aria-label="Close"
                className="-mr-2"
                icon={<X className="h-4 w-4" />}
                onClick={() => setIsDrawerOpen(false)}
              />
            }
            className="px-6"
            title={drawerTitle}
          />
        )}
        <HuiDrawerBody className="px-6 py-4">
          <OptionList
            groupedOptions={groupedOptions}
            onSelect={handleOptionSelect}
            selectedValues={selectedValues}
          />
        </HuiDrawerBody>
      </HuiDrawerM>
    </div>
  );
};

const RawInputDropdown: React.FC<
  BaseInputDropdownProps & { id?: string; drawerTitle?: string; isMobile?: boolean }
> = (props) => {
  const {
    value,
    onChange,
    options,
    multiselect = false,
    placeholder,
    className,
    style,
    id,
    appearance,
    contentBefore,
    isMobile = false,
  } = props;
  const readOnly = props.readOnly ?? false;
  const disabled = props.disabled ?? false;

  const groupedOptions = useGroupedOptions(options);

  if (isMobile) {
    return <MobileDropdown {...props} />;
  }

  return (
    <Select
      disabled={disabled}
      multiple={multiselect}
      onValueChange={(val) => {
        // Base UI's underlying Select has no native concept of readOnly (only disabled, which
        // it already blocks interaction for on its own) — readOnly is passed through below only
        // for aria/styling purposes, so it's guarded explicitly here too.
        if (readOnly || disabled) {
          return;
        }
        onChange?.(val as string | string[] | null);
      }}
      readOnly={readOnly}
      value={value}
    >
      <SelectTrigger
        className={cn(inputAppearanceClass(appearance), 'w-full', className)}
        id={id}
        style={style}
      >
        {contentBefore && (
          <span className="flex items-center text-muted-foreground [&_svg]:size-4">{contentBefore}</span>
        )}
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

const HuiInputDropdownCore: React.FC<HuiInputDropdownProps & { isMobile: boolean }> = ({
  isMobile,
  ...props
}) => {
  const { value, onChange } = props;
  const hasValue = Array.isArray(value) ? value.length > 0 : value !== null && value !== '';
  const onClear =
    hasValue && !props.readOnly && !props.disabled
      ? () => onChange?.(props.multiselect === true ? [] : null)
      : undefined;

  return (
    <EnhancedInputDropdown
      {...props}
      drawerTitle={props.label ?? props.placeholder}
      isMobile={isMobile}
      onClear={onClear}
    />
  );
};

/** Desktop layout — a Select popup. */
const HuiInputDropdownD: React.FC<HuiInputDropdownProps> = (props) => (
  <HuiInputDropdownCore {...props} isMobile={false} />
);

/** Mobile layout — a bottom-sheet drawer. */
const HuiInputDropdownM: React.FC<HuiInputDropdownProps> = (props) => (
  <HuiInputDropdownCore {...props} isMobile={true} />
);

/** Dropdown with single or multi-select. Renders a bottom-sheet drawer on mobile instead of a
 * popup. Picks HuiInputDropdownD or HuiInputDropdownM via useIsMobile() — use those directly
 * instead when the viewport is already known, which also skips the useIsMobile()/
 * HandyShadcnUiProvider requirement entirely. */
const HuiInputDropdown: React.FC<HuiInputDropdownProps> = (props) => {
  const isMobile = useIsMobile();
  return isMobile ? <HuiInputDropdownM {...props} /> : <HuiInputDropdownD {...props} />;
};

export {
  HuiInputDropdown,
  HuiInputDropdownD,
  HuiInputDropdownM,
  MobileDropdown as HuiMobileDropdown,
};
export type { HuiInputDropdownOption, HuiInputDropdownProps };
