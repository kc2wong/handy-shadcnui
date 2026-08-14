import { Eye, EyeOff } from 'lucide-react';
import React, { useState } from 'react';

import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/shadcn/ui/input-group';
import { cn } from '@/lib/utils';

import { HuiIconButton } from './hui-button';
import {
  inputAppearanceClass,
  withInputField,
  type FieldLayoutProps,
  type InputAppearance,
} from './with-input-field';

type BaseInputTextProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'defaultValue' | 'type' | 'id' | 'value' | 'onChange'
> & {
  value: string | null;
  onChange: (value: string | null) => void;
  type?: 'text' | 'email' | 'password';
  /** Content rendered inside the input, left-aligned (e.g. an icon). */
  contentBefore?: React.ReactNode;
  /** Content rendered inside the input, right-aligned (e.g. an icon button). Ignored when type is 'password'. */
  contentAfter?: React.ReactNode;
  /** Visual style of the input box. Defaults to 'outline'. */
  appearance?: InputAppearance;
  /** Custom CSS class for the input root. */
  className?: string;
  /** Custom CSS styles for the input root. */
  style?: React.CSSProperties;
};

const RawInputText: React.FC<
  BaseInputTextProps & {
    id?: string;
  }
> = (props) => {
  const {
    type = 'text',
    onChange,
    onKeyDown,
    className,
    style,
    contentBefore,
    contentAfter,
    appearance,
    ...rest
  } = props;
  const [showPassword, setShowPassword] = useState(false);

  // If type is email, block typing '@' if already present
  const handleKeyDown =
    type === 'email'
      ? (ev: React.KeyboardEvent<HTMLInputElement>) => {
          if (ev.key === '@' && props.value?.includes('@')) {
            ev.preventDefault();
          }
          onKeyDown?.(ev);
        }
      : onKeyDown;

  const handleChange = (ev: React.ChangeEvent<HTMLInputElement>) => {
    onChange(ev.target.value);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const inputType = type === 'password' && showPassword ? 'text' : type;
  const hasValue = (props.value?.length ?? 0) > 0;

  const trailingContent =
    type === 'password'
      ? hasValue && (
          <HuiIconButton
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="h-7 w-7 shrink-0 text-muted-foreground hover:text-foreground"
            icon={showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            onClick={togglePasswordVisibility}
            type="button"
          />
        )
      : contentAfter;

  return (
    <InputGroup className={cn(inputAppearanceClass(appearance), className)} style={style}>
      {contentBefore && <InputGroupAddon>{contentBefore}</InputGroupAddon>}
      <InputGroupInput
        {...rest}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        type={inputType}
        value={props.value ?? ''}
      />
      {trailingContent && <InputGroupAddon align="inline-end">{trailingContent}</InputGroupAddon>}
    </InputGroup>
  );
};

const EnhancedInputText = withInputField(RawInputText);

/** Props for HuiInputText. */
type HuiInputTextProps = BaseInputTextProps & FieldLayoutProps;
/** Text input. password type adds a show/hide toggle; email type blocks a second '@' character. */
const HuiInputText: React.FC<HuiInputTextProps> = (props) => {
  const { value, onChange, ...rest } = props;
  const onClear = value !== null && value !== '' ? () => onChange(null) : undefined;

  return <EnhancedInputText {...rest} onChange={onChange} onClear={onClear} value={value} />;
};

export { HuiInputText };
export type { HuiInputTextProps };
