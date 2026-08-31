import React, { useId } from 'react';

import { Field, FieldLabel } from '@/components/shadcn/ui/field';
import { Switch as ShadcnSwitch } from '@/components/shadcn/ui/switch';

import type { ConditionalOnChange } from './with-input-field';

type HuiSwitchBaseProps = {
  /** Map from FluentUI 'checked': Indicates if the switch is toggled on */
  checked?: boolean;
  /** Map from FluentUI 'defaultChecked': Initial value for uncontrolled state */
  defaultChecked?: boolean;
  /** Map from FluentUI 'label': Text displayed next to the switch */
  label: string;
  /** Custom CSS class for the switch root. */
  className?: string;
  /** Custom CSS styles for the switch root. */
  style?: React.CSSProperties;
};

// Define a pure, independent prop type without any Fluent UI imports
type HuiSwitchProps = HuiSwitchBaseProps & ConditionalOnChange<(value: boolean) => void>;

const HuiSwitch: React.FC<HuiSwitchProps> = (props) => {
  const { checked = false, label, onChange, className, style } = props;
  const readOnly = props.readOnly ?? false;
  const disabled = props.disabled ?? false;

  const id = useId();
  const handleCheckedChange = (value: boolean) => {
    onChange?.(value);
  };

  return (
    <Field className="flex w-fit items-center gap-4" orientation="horizontal">
      <ShadcnSwitch
        checked={checked}
        className={className}
        disabled={disabled}
        id={id}
        onCheckedChange={!readOnly && !disabled ? handleCheckedChange : undefined}
        style={style}
      />
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
    </Field>
  );
};

export { HuiSwitch };
export type { HuiSwitchProps };
