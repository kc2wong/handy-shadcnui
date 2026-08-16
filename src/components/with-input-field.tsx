import { Eraser, Info } from 'lucide-react';
import * as React from 'react';

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/shadcn/ui/field';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import { HuiTooltip } from './hui-tooltip';

/** Visual style of a Hui field's input box. Defaults to 'outline'. */
type InputAppearance = 'outline' | 'underline';

/**
 * Class override for 'underline' appearance: no box, just a bottom border. 'outline' needs none.
 * border-input (the shadcn default) is nearly invisible on its own without the rest of a full
 * box outline, so this uses border-muted-foreground for real contrast; the various bg-input/*
 * variants are also neutralized so dark mode doesn't still read as a filled box. Includes both
 * disabled: (applied directly to a control like Textarea/SelectTrigger) and has-disabled: (applied
 * to an InputGroup wrapping a disabled control) since this helper is used both ways.
 */
const inputAppearanceClass = (appearance: InputAppearance = 'outline') => {
  if (appearance !== 'underline') {
    return undefined;
  }
  return 'rounded-none border-0 border-b border-b-muted-foreground bg-transparent dark:bg-transparent dark:hover:bg-transparent disabled:bg-transparent dark:disabled:bg-transparent has-disabled:bg-transparent dark:has-disabled:bg-transparent';
};

/**
 * Common layout and labeling properties shared across all input components.
 */
type FieldLayoutProps = {
  /** The text to display as the field label. Pass `null` to completely omit the label container. */
  label?: string | null;
  /** Whether the field is mandatory (displays a red asterisk). */
  required?: boolean;
  /** Supplemental information displayed in a tooltip. Triggers rendering of an info icon. */
  hint?: string;
  /** Error message displayed in red below the input. */
  errorMessage?: string;
  /** Informational message displayed in grey below the input (hidden if errorMessage is present). */
  infoMessage?: string;
  /** If true, the message area (error/info) and its reserved space are not rendered. */
  noMessage?: boolean;
  /** Additional message or component to display on the right side of the message container. */
  additionalMessage?: React.ReactNode;
  /** Display eraser icon or not for clearing the content. Default is true */
  clearable?: boolean;
} &
  /**
   * Layout direction:
   * - 'vertical' (default): Label above the input (stacks on mobile).
   * - 'horizontal': Label to the left of the input.
   */
  (
    | { layout?: 'vertical'; labelWidth?: never }
    | {
        layout: 'horizontal';
        labelWidth?: 'quarter' | 'third' | 'half' | 'auto';
      }
  );

const labelWidthClasses: Record<string, string> = {
  quarter: 'w-1/4',
  third: 'w-1/3',
  half: 'w-1/2',
  auto: 'w-auto',
};

/**
 * A Higher-Order Component that wraps an input component with consistent
 * labeling, validation messaging, and responsive layout logic.
 *
 * @param WrappedComponent The base input component to be enhanced.
 * @returns A component enhanced with standard field layout behaviors.
 */
const withInputField = <P extends { readOnly?: boolean; disabled?: boolean; id?: string }>(
  WrappedComponent: React.ComponentType<P>
) => {
  const ComponentWithInputField = (props: P & FieldLayoutProps & { onClear?: () => void }) => {
    const {
      label,
      required,
      hint,
      errorMessage,
      infoMessage,
      noMessage = false,
      layout = 'vertical',
      labelWidth = 'quarter',
      additionalMessage,
      clearable = true,
      onClear,
      ...wrappedProps
    } = props;

    const isMobile = useIsMobile();
    const generatedId = React.useId();
    // Respect an id already threaded down from an outer withInputField instance (e.g.
    // HuiInputMultiLangText's visible field nested inside its own outer field wrapper) — otherwise
    // this instance's own generated id would replace it, leaving the outer FieldLabel's htmlFor
    // pointing at an id no element actually has. Only generate a fresh one when none was passed in.
    const inputId = props.id ?? generatedId;
    const isHorizontal = layout === 'horizontal';

    const hasLabel = label !== null;
    const labelText = label === undefined || label === '' ? '\u00A0' : label;

    return (
      <Field
        data-invalid={!!errorMessage || undefined}
        orientation={isHorizontal && !isMobile ? 'horizontal' : 'vertical'}
      >
        {hasLabel && (
          <FieldLabel
            className={cn(
              'flex !flex-none flex-row items-center gap-2 overflow-hidden',
              isHorizontal && !isMobile && labelWidthClasses[labelWidth]
            )}
            data-testid="label"
            htmlFor={inputId}
          >
            <span className="min-w-0 shrink overflow-hidden text-ellipsis whitespace-nowrap">
              {labelText}
            </span>
            {required && <span className="text-destructive">*</span>}

            {hint && (
              <HuiTooltip showOn="click" text={hint}>
                <Info className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              </HuiTooltip>
            )}

            {clearable !== false &&
              onClear &&
              wrappedProps.readOnly !== true &&
              wrappedProps.disabled !== true && (
                <Eraser
                  className="h-4 w-4 shrink-0 cursor-pointer text-muted-foreground hover:text-foreground"
                  data-testid="eraser-icon"
                  onClick={onClear}
                />
              )}
          </FieldLabel>
        )}

        <FieldContent>
          <WrappedComponent {...(wrappedProps as P)} id={inputId} />
          {!noMessage && (
            <div className="flex flex-row items-center justify-between gap-4">
              {errorMessage ? (
                <FieldError className="pl-4 text-xs leading-snug">{errorMessage}</FieldError>
              ) : (
                <FieldDescription
                  className={cn(
                    'pl-4 text-xs leading-snug',
                    !infoMessage && 'invisible',
                    infoMessage && 'text-green-600'
                  )}
                >
                  {infoMessage ?? ' '}
                </FieldDescription>
              )}
              {additionalMessage && (
                <FieldDescription className="shrink-0 text-xs leading-snug">
                  {additionalMessage}
                </FieldDescription>
              )}
            </div>
          )}
        </FieldContent>
      </Field>
    );
  };

  return ComponentWithInputField;
};

export { withInputField, inputAppearanceClass };
export type { FieldLayoutProps, InputAppearance };
