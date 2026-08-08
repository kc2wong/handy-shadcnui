import { useId } from 'react';

import { Field, FieldGroup, FieldLabel } from '@/components/shadcn/ui/field';
import { Switch as ShadcnSwitch } from '@/components/shadcn/ui/switch';

// Define a pure, independent prop type without any Fluent UI imports
interface HuiSwitchProps {
  /** Map from FluentUI 'checked': Indicates if the switch is toggled on */
  checked?: boolean;
  /** Map from FluentUI 'defaultChecked': Initial value for uncontrolled state */
  defaultChecked?: boolean;
  /** Map from FluentUI 'label': Text displayed next to the switch */
  label: string;
  /** Map from FluentUI 'disabled': Disables interaction if true */
  disabled?: boolean;
  /** When true, change events are silently swallowed. Defaults to false. */
  readOnly?: boolean;
  onChange: (value: boolean) => void;
  /** Custom CSS class for the switch root. */
  className?: string;
  /** Custom CSS styles for the switch root. */
  style?: React.CSSProperties;
}

const HuiSwitch: React.FC<HuiSwitchProps> = ({
  checked = false,
  label,
  disabled = false,
  onChange,
  className,
  style,
  readOnly = false,
}) => {
  const id = useId();
  const handleCheckedChange: HuiSwitchProps['onChange'] = (value) => {
    if (!readOnly) {
      onChange(value);
    }
  };

  return (
    <FieldGroup className="size-auto">
      <Field className="flex items-center gap-4" orientation="horizontal">
        <ShadcnSwitch
          checked={checked}
          className={className}
          disabled={disabled}
          id={id}
          onCheckedChange={handleCheckedChange}
          style={style}
        />
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
      </Field>
    </FieldGroup>
  );
};

export { HuiSwitch };
export type { HuiSwitchProps };
