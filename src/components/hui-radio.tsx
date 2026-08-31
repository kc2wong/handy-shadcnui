import React from 'react';

import { Label } from '@/components/shadcn/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/shadcn/ui/radio-group';
import { cn } from '@/lib/utils';

import { withInputField, type FieldLayoutProps } from './with-input-field';
import { useIsMobile } from '@/hooks/use-mobile';

// Define a pure, independent prop type supported by both FluentUI and shadcn
interface HuiRadioProps {
  /** The value submitted when this option is selected. */
  value: string;
  /** Label rendered next to the radio button. */
  label: string;
  /** Map from FluentUI 'disabled': Disables interaction if true */
  disabled?: boolean;
  /** Custom CSS class for the item + label wrapper. */
  className?: string;
  /** Optional id override; auto-generated when omitted. */
  id?: string;
}

/** A single radio option: pairs RadioGroupItem with its Label. Use inside a <HuiRadioGroup>. */
const HuiRadio: React.FC<HuiRadioProps> = ({ value, label, disabled, className, id }) => {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {/* border-input is barely visible against the page background at this scale in both themes —
          use a stronger, higher-contrast border for the unchecked state, matching HuiCheckbox. The
          checked state already has strong contrast via its primary-colored fill, untouched here. */}
      <RadioGroupItem
        className="border-muted-foreground"
        disabled={disabled}
        id={inputId}
        value={value}
      />
      {label && <Label htmlFor={inputId}>{label}</Label>}
    </div>
  );
};

// horizontal-stacked is intentionally excluded from layout — not a supported variant here
type RadioListLayout = 'vertical' | 'horizontal';

// Define a pure, independent prop type supported by both FluentUI and shadcn
interface BaseRadioGroupProps {
  /** Controlled value of the currently selected option. */
  value?: string;
  /** Uncontrolled initial value. */
  defaultValue?: string;
  /** Name shared by the underlying radio inputs, used on form submission. */
  name?: string;
  /** Map from FluentUI 'disabled': Disables the entire group. */
  disabled?: boolean;
  /** Map from FluentUI 'required': Marks the group mandatory. */
  required?: boolean;
  /** Fires with the newly selected value. */
  onChange?: (value: string) => void;
  /** One or more <HuiRadio> options. */
  children?: React.ReactNode;
  /** Custom CSS class for the radio group root. */
  className?: string;
  /** Custom CSS styles for the radio group root. */
  style?: React.CSSProperties;
  /** When true, change events are silently swallowed. Defaults to false. */
  readOnly?: boolean;
}

/** Props for HuiRadioGroup. */
type HuiRadioGroupProps = BaseRadioGroupProps & FieldLayoutProps;

const RawInputRadio: React.FC<
  BaseRadioGroupProps & {
    id?: string;
    radioListLayout: RadioListLayout;
    isMobile?: boolean;
  }
> = ({
  id,
  value,
  defaultValue,
  name,
  disabled,
  required,
  onChange,
  children,
  radioListLayout,
  className,
  style,
  readOnly = false,
  // Not used by this component — the D/M wrappers below pass it through only so
  // EnhancedInputRadioD/M (withInputField(RawInputRadio)) type-check; discarded here rather than
  // left in the destructured props, matching hui-input-text.tsx's own RawInputText.
  isMobile: _isMobile,
}) => {
  const handleChange = (nextValue: string) => {
    if (!readOnly) {
      onChange?.(nextValue);
    }
  };

  return (
    <RadioGroup
      className={cn(
        radioListLayout === 'horizontal' ? 'flex flex-row flex-wrap gap-4' : 'flex flex-col gap-2',
        className
      )}
      defaultValue={defaultValue}
      disabled={disabled}
      id={id}
      name={name}
      onValueChange={handleChange}
      required={required}
      style={style}
      value={value}
    >
      {children}
    </RadioGroup>
  );
};

const EnhancedInputRadioD = withInputField(RawInputRadio);
const EnhancedInputRadioM = withInputField(RawInputRadio);

const HuiRadioGroupD: React.FC<HuiRadioGroupProps> = (props) => {
  const { layout = 'vertical', labelWidth = 'auto', ...rest } = props;

  return layout === 'vertical' ? (
    // no labelWidth for vertical
    <EnhancedInputRadioD {...rest} isMobile={false} layout="vertical" radioListLayout="horizontal" />
  ) : (
    <EnhancedInputRadioD
      {...rest}
      isMobile={false}
      labelWidth={labelWidth}
      layout="horizontal"
      radioListLayout="vertical"
    />
  );
};

const HuiRadioGroupM: React.FC<HuiRadioGroupProps> = (props) => {
  const { layout = 'vertical', labelWidth = 'auto', ...rest } = props;

  return layout === 'vertical' ? (
    // no labelWidth for vertical
    <EnhancedInputRadioM {...rest} isMobile={true} layout="vertical" radioListLayout="horizontal" />
  ) : (
    <EnhancedInputRadioM
      {...rest}
      isMobile={true}
      labelWidth={labelWidth}
      layout="horizontal"
      radioListLayout="vertical"
    />
  );
};

const HuiRadioGroup: React.FC<HuiRadioGroupProps> = (props) => {
  const isMobile = useIsMobile();
  return isMobile ? <HuiRadioGroupM {...props} /> : <HuiRadioGroupD {...props} />;
};

export { HuiRadioGroup, HuiRadioGroupD, HuiRadioGroupM, HuiRadio };
export type { HuiRadioGroupProps, HuiRadioProps };
