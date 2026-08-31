import React, { useId } from 'react';

import { Checkbox } from '@/components/shadcn/ui/checkbox';
import { Field, FieldLabel } from '@/components/shadcn/ui/field';
import { cn } from '@/lib/utils';

import type { ConditionalOnChange } from './with-input-field';

type CheckboxOnChangeData = boolean;

type HuiCheckboxBaseProps = {
  /** Map from FluentUI 'checked': Indicates if the switch is toggled on */
  checked?: CheckboxOnChangeData;
  /** Map from FluentUI 'label': Text displayed next to the switch */
  label: string;
  /** Custom CSS class for the switch root. */
  className?: string;
  /** Custom CSS styles for the switch root. */
  style?: React.CSSProperties;
};

// 2. Define a pure, independent prop type without any Fluent UI imports
type HuiCheckboxProps = HuiCheckboxBaseProps & ConditionalOnChange<(data: CheckboxOnChangeData) => void>;

/** Checkbox with optional read-only mode that visually appears interactive but ignores changes. */
const HuiCheckbox: React.FC<HuiCheckboxProps> = (props) => {
  const { style, checked = false, className, label, onChange } = props;
  const readOnly = props.readOnly ?? false;
  const disabled = props.disabled ?? false;

  const id = useId();
  const handleCheckedChange = (value: CheckboxOnChangeData) => {
    onChange?.(value);
  };

  return (
    <Field className="flex w-fit items-center gap-4" orientation="horizontal">
      <Checkbox
        checked={checked}
        // border-input is barely visible against the page background at checkbox scale (16px) in
        // both themes — use a stronger, higher-contrast border for the unchecked state. The
        // checked state already has strong contrast via its primary-colored fill, untouched here.
        className={cn('border-muted-foreground', className)}
        disabled={disabled}
        id={id}
        onCheckedChange={!readOnly && !disabled ? handleCheckedChange : undefined}
        style={style}
      />
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
    </Field>
  );
};

export { HuiCheckbox };
export type { HuiCheckboxProps };
