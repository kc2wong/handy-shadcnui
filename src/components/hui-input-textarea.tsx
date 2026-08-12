import * as React from 'react';

import { Textarea } from '@/components/shadcn/ui/textarea';
import { cn } from '@/lib/utils';

import {
  inputAppearanceClass,
  withInputField,
  type FieldLayoutProps,
  type InputAppearance,
} from './with-input-field';

type BaseInputTextAreaProps = Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  'defaultValue' | 'id' | 'value' | 'onChange'
> & {
  value: string | null;
  onChange: (value: string | null) => void;
  /** Visual style of the textarea box. Defaults to 'outline'. */
  appearance?: InputAppearance;
  /** Custom CSS class for the textarea root. */
  className?: string;
  /** Custom CSS styles for the textarea root. */
  style?: React.CSSProperties;
};

const RawInputTextArea: React.FC<BaseInputTextAreaProps & { id?: string }> = (props) => {
  const { value, onChange, className, style, rows = 4, appearance, ...rest } = props;

  return (
    <Textarea
      {...rest}
      className={cn('field-sizing-fixed', inputAppearanceClass(appearance), className)}
      onChange={(ev) => onChange(ev.target.value ?? null)}
      rows={rows}
      style={style}
      value={value ?? ''}
    />
  );
};

const EnhancedInputTextArea = withInputField(RawInputTextArea);

/** Props for HuiInputTextArea. When maxLength is set, a character counter appears in the message area unless additionalMessage is provided. */
type HuiInputTextAreaProps = BaseInputTextAreaProps & FieldLayoutProps;

/** Multi-line text area. Automatically appends a character counter when maxLength is set and no additionalMessage is given. */
const HuiInputTextArea: React.FC<HuiInputTextAreaProps> = (props) => {
  const { value, maxLength, additionalMessage, onChange, ...rest } = props;

  const charCounter =
    maxLength !== undefined ? (
      <span className="text-xs text-muted-foreground">
        {(value ?? '').length}/{maxLength}
      </span>
    ) : undefined;
  const onClear = value !== null && value !== '' ? () => onChange(null) : undefined;

  return (
    <EnhancedInputTextArea
      {...rest}
      additionalMessage={additionalMessage ?? charCounter}
      maxLength={maxLength}
      onChange={onChange}
      onClear={onClear}
      value={value}
    />
  );
};

export { HuiInputTextArea };
export type { HuiInputTextAreaProps };
