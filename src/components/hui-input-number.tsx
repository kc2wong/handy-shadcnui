import { ChevronDown, ChevronUp } from 'lucide-react';
import * as React from 'react';

import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/shadcn/ui/input-group';
import { cn } from '@/lib/utils';

import {
  inputAppearanceClass,
  withInputField,
  type FieldLayoutProps,
  type InputAppearance,
} from './with-input-field';

/**
 * Base number input props. Providing step switches the field into spin-button mode: direct
 * typing is disabled and up/down controls increment/decrement by step, clamped to min/max.
 * formatter applies only when the field is not focused.
 */
type BaseInputNumberProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'defaultValue' | 'type' | 'value' | 'onChange' | 'id' | 'min' | 'max'
> & {
  value: number | null;
  onChange: (value: number | null) => void;
  /** When false, the minus key is blocked. Defaults to true. */
  allowNegative?: boolean;
  /** Formats the display value when unfocused. */
  formatter?: (value: number) => string;
  /** Content rendered inside the input, left-aligned (e.g. an icon). */
  contentBefore?: React.ReactNode;
  /** Visual style of the input box. Defaults to 'outline'. */
  appearance?: InputAppearance;
  /** Custom CSS class for the number input root. */
  className?: string;
  /** Custom CSS styles for the number input root. */
  style?: React.CSSProperties;
} & (
    | {
        step?: undefined;
        /** Number of decimal places allowed. Defaults to 0. */
        precision?: number;
        min?: number;
        max?: number;
      }
    | {
        /** Enables spin-button mode with this increment. precision is fixed at 0 when step is set. */
        step: number;
        precision?: 0;
        min?: number;
        max?: number;
      }
  );

const RawInputNumber: React.FC<BaseInputNumberProps & { id?: string }> = (props) => {
  const {
    value,
    onChange,
    precision = 0,
    allowNegative = true,
    formatter,
    onFocus,
    onBlur,
    step,
    min,
    max,
    className,
    style,
    disabled,
    readOnly,
    contentBefore,
    appearance,
    ...rest
  } = props;

  const [isFocused, setIsFocused] = React.useState(false);
  const [inputValue, setInputValue] = React.useState<string>(
    value !== null ? value.toString() : ''
  );
  // Tracks the last `value` synced into `inputValue`, so an external value change while
  // unfocused is picked up during render (avoids the extra render pass a useEffect would add).
  const [syncedValue, setSyncedValue] = React.useState(value);

  if (!isFocused && value !== syncedValue) {
    setSyncedValue(value);
    setInputValue(value !== null ? value.toString() : '');
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const key = e.key;
    if (
      ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter', 'Escape'].includes(key)
    ) {
      return;
    }
    if (key === '-') {
      if (!allowNegative || e.currentTarget.selectionStart !== 0 || inputValue.includes('-')) {
        e.preventDefault();
      }
      return;
    }
    if (key === '.') {
      if (precision <= 0 || inputValue.includes('.')) {
        e.preventDefault();
      }
      return;
    }
    if (/^[0-9]$/.test(key)) {
      const dotIndex = inputValue.indexOf('.');
      if (dotIndex !== -1) {
        const decimalPart = inputValue.split('.')[1] || '';
        if (e.currentTarget.selectionStart! > dotIndex && decimalPart.length >= precision) {
          e.preventDefault();
        }
      }
      return;
    }
    e.preventDefault();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '' || val === '-' || val === '.') {
      setInputValue(val);
      onChange(null);
      return;
    }
    const numberValue = parseFloat(val);
    if (!isNaN(numberValue)) {
      setInputValue(val);
      onChange(numberValue);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setIsFocused(false);
    if (inputValue === '-' || inputValue === '.') {
      setInputValue('');
      onChange(null);
    } else if (inputValue.endsWith('.')) {
      setInputValue(inputValue.slice(0, -1));
    }
    onBlur?.(e);
  };

  if (step) {
    const displayValue =
      !isFocused && value !== null ? (formatter ? formatter(value) : value.toString()) : inputValue;

    const interactive = !disabled && !readOnly;

    const handleStep = (direction: 1 | -1) => {
      if (!interactive) {
        return;
      }
      const next = (value ?? 0) + direction * step;
      if (direction > 0 && max !== undefined && next > max) {
        return;
      }
      if (direction < 0 && min !== undefined && next < min) {
        return;
      }
      onChange(next);
    };

    const arrowClass = (enabled: boolean) =>
      cn(
        'h-3 w-3 text-muted-foreground',
        enabled ? 'cursor-pointer hover:text-foreground' : 'opacity-50'
      );

    return (
      <InputGroup className={cn(inputAppearanceClass(appearance), className)} style={style}>
        {contentBefore && <InputGroupAddon>{contentBefore}</InputGroupAddon>}
        <InputGroupInput
          {...rest}
          disabled={disabled}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key !== 'Tab') {
              e.preventDefault();
            }
          }}
          readOnly
          type="text"
          value={displayValue}
        />
        <InputGroupAddon align="inline-end" className="flex-col gap-0 py-0">
          <ChevronUp
            className={arrowClass(interactive)}
            onClick={() => handleStep(1)}
            onMouseDown={(e) => e.preventDefault()}
          />
          <ChevronDown
            className={arrowClass(interactive)}
            onClick={() => handleStep(-1)}
            onMouseDown={(e) => e.preventDefault()}
          />
        </InputGroupAddon>
      </InputGroup>
    );
  }

  const displayValue =
    !isFocused && value !== null ? (formatter ? formatter(value) : value.toString()) : inputValue;

  return (
    <InputGroup className={cn(inputAppearanceClass(appearance), className)} style={style}>
      {contentBefore && <InputGroupAddon>{contentBefore}</InputGroupAddon>}
      <InputGroupInput
        {...rest}
        disabled={disabled}
        onBlur={handleBlur}
        onChange={handleChange}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        readOnly={readOnly}
        type="text"
        value={displayValue}
      />
    </InputGroup>
  );
};

const EnhancedInputNumber = withInputField(RawInputNumber);

/** Props for HuiInputNumber. */
type HuiInputNumberProps = BaseInputNumberProps & FieldLayoutProps;
/** Number input with keystroke filtering. Set step to enable spin-button mode (up/down controls, typing disabled). */
const HuiInputNumber: React.FC<HuiInputNumberProps> = (props) => {
  const { value, onChange, ...rest } = props;
  const onClear = value !== null ? () => onChange(null) : undefined;

  return <EnhancedInputNumber {...rest} onChange={onChange} onClear={onClear} value={value} />;
};

export { HuiInputNumber };
export type { HuiInputNumberProps };
