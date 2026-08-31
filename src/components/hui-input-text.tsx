import { Eye, EyeOff } from 'lucide-react';
import React, { useState } from 'react';

import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/shadcn/ui/input-group';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import { HuiIconButton } from './hui-button';
import {
  inputAppearanceClass,
  withInputField,
  type ConditionalOnChange,
  type FieldLayoutProps,
  type InputAppearance,
} from './with-input-field';

type BaseInputTextProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'defaultValue' | 'type' | 'id' | 'value' | 'onChange' | 'readOnly' | 'disabled'
> & {
  value: string | null;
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
} & ConditionalOnChange<(value: string | null) => void>;

const RawInputText: React.FC<
  BaseInputTextProps & {
    id?: string;
    isMobile?: boolean;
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
    // Not used by this component — discarded here rather than left in `...rest`, which is
    // spread onto the underlying <input>, where an unrecognized `isMobile` attribute would
    // otherwise trigger a React DOM warning.
    isMobile: _isMobile,
    ...rest
  } = props;
  const readOnly = props.readOnly ?? false;
  const disabled = props.disabled ?? false;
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
    if (readOnly || disabled) {
      return;
    }
    onChange?.(ev.target.value);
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
        disabled={disabled}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        readOnly={readOnly}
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

const HuiInputTextCore: React.FC<HuiInputTextProps & { isMobile: boolean }> = ({
  // No longer forwarded anywhere — withInputField's own layout is CSS-driven now (see
  // with-input-field.tsx) — but HuiInputTextD/M (below) still pass it, so it stays in the type
  // rather than touching the D/M split itself.
  isMobile: _isMobile,
  ...props
}) => {
  const { value, onChange } = props;
  // Spreads the original `props` object wholesale (rather than destructuring onChange out and
  // reconstructing it) so the readOnly/disabled/onChange discriminated union stays intact —
  // rebuilding it field-by-field would widen onChange to `T | undefined`, which doesn't match
  // any single branch of ConditionalOnChange.
  const onClear =
    value !== null && value !== '' && !props.readOnly && !props.disabled
      ? () => onChange?.(null)
      : undefined;

  return <EnhancedInputText {...props} onClear={onClear} />;
};

/** Desktop layout. */
const HuiInputTextD: React.FC<HuiInputTextProps> = (props) => (
  <HuiInputTextCore {...props} isMobile={false} />
);

/** Mobile layout. */
const HuiInputTextM: React.FC<HuiInputTextProps> = (props) => (
  <HuiInputTextCore {...props} isMobile={true} />
);

/** Text input. password type adds a show/hide toggle; email type blocks a second '@' character.
 * Picks HuiInputTextD or HuiInputTextM via useIsMobile() — use those directly instead when the
 * viewport is already known, which also skips the useIsMobile()/HandyShadcnUiProvider
 * requirement entirely. */
const HuiInputText: React.FC<HuiInputTextProps> = (props) => {
  const isMobile = useIsMobile();
  return isMobile ? <HuiInputTextM {...props} /> : <HuiInputTextD {...props} />;
};

export { HuiInputText, HuiInputTextD, HuiInputTextM };
export type { HuiInputTextProps };
