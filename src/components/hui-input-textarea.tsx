import * as React from 'react';

import { Textarea } from '@/components/shadcn/ui/textarea';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import {
  inputAppearanceClass,
  withInputField,
  type ConditionalOnChange,
  type FieldLayoutProps,
  type InputAppearance,
} from './with-input-field';

type BaseInputTextAreaProps = Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  'defaultValue' | 'id' | 'value' | 'onChange' | 'readOnly' | 'disabled'
> & {
  value: string | null;
  /** Visual style of the textarea box. Defaults to 'outline'. */
  appearance?: InputAppearance;
  /** Custom CSS class for the textarea root. */
  className?: string;
  /** Custom CSS styles for the textarea root. */
  style?: React.CSSProperties;
} & ConditionalOnChange<(value: string | null) => void>;

const RawInputTextArea: React.FC<BaseInputTextAreaProps & { id?: string; isMobile?: boolean }> = (
  props
) => {
  const {
    value,
    onChange,
    className,
    style,
    rows = 4,
    appearance,
    // Not used by this component — discarded here rather than left in `...rest`, which is
    // spread onto the underlying <textarea>, where an unrecognized `isMobile` attribute would
    // otherwise trigger a React DOM warning.
    isMobile: _isMobile,
    ...rest
  } = props;
  const readOnly = props.readOnly ?? false;
  const disabled = props.disabled ?? false;

  const handleChange = (ev: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (readOnly || disabled) {
      return;
    }
    onChange?.(ev.target.value ?? null);
  };

  return (
    <Textarea
      {...rest}
      className={cn('field-sizing-fixed', inputAppearanceClass(appearance), className)}
      disabled={disabled}
      onChange={handleChange}
      readOnly={readOnly}
      rows={rows}
      style={style}
      value={value ?? ''}
    />
  );
};

const EnhancedInputTextArea = withInputField(RawInputTextArea);

/** Props for HuiInputTextArea. When maxLength is set, a character counter appears in the message area unless additionalMessage is provided. */
type HuiInputTextAreaProps = BaseInputTextAreaProps & FieldLayoutProps;

const HuiInputTextAreaCore: React.FC<HuiInputTextAreaProps & { isMobile: boolean }> = ({
  // No longer forwarded anywhere — withInputField's own layout is CSS-driven now (see
  // with-input-field.tsx) — but HuiInputTextAreaD/M (below) still pass it, so it stays in the
  // type rather than touching the D/M split itself.
  isMobile: _isMobile,
  ...props
}) => {
  const { value, maxLength, additionalMessage, onChange } = props;

  const charCounter =
    maxLength !== undefined ? (
      <span className="text-xs text-muted-foreground">
        {(value ?? '').length}/{maxLength}
      </span>
    ) : undefined;
  const onClear =
    value !== null && value !== '' && !props.readOnly && !props.disabled
      ? () => onChange?.(null)
      : undefined;

  return (
    <EnhancedInputTextArea
      {...props}
      additionalMessage={additionalMessage ?? charCounter}
      onClear={onClear}
    />
  );
};

/** Desktop layout. */
const HuiInputTextAreaD: React.FC<HuiInputTextAreaProps> = (props) => (
  <HuiInputTextAreaCore {...props} isMobile={false} />
);

/** Mobile layout. */
const HuiInputTextAreaM: React.FC<HuiInputTextAreaProps> = (props) => (
  <HuiInputTextAreaCore {...props} isMobile={true} />
);

/** Multi-line text area. Automatically appends a character counter when maxLength is set and no
 * additionalMessage is given. Picks HuiInputTextAreaD or HuiInputTextAreaM via useIsMobile() —
 * use those directly instead when the viewport is already known, which also skips the
 * useIsMobile()/HandyShadcnUiProvider requirement entirely. */
const HuiInputTextArea: React.FC<HuiInputTextAreaProps> = (props) => {
  const isMobile = useIsMobile();
  return isMobile ? <HuiInputTextAreaM {...props} /> : <HuiInputTextAreaD {...props} />;
};

export { HuiInputTextArea, HuiInputTextAreaD, HuiInputTextAreaM };
export type { HuiInputTextAreaProps };
