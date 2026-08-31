import { Languages, X } from 'lucide-react';
import * as React from 'react';

import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import { HuiIconButton } from './hui-button';
import { HuiDrawerD, HuiDrawerM, HuiDrawerBody, HuiDrawerHeader } from './hui-drawer';
import { HuiInputText, type HuiInputTextProps } from './hui-input-text';
import {
  withInputField,
  type ConditionalOnChange,
  type FieldLayoutProps,
  type InputAppearance,
} from './with-input-field';

/** Holds text in up to three languages, mapped positionally to the slots in langLabel.languages. Null means the slot is unpopulated. */
type MultiLangText = {
  /** Value for the first configured language. */
  valueInLangOne: string | null;
  /** Value for the second configured language. */
  valueInLangTwo: string | null;
  /** Value for the third configured language. */
  valueInLangThree: string | null;
};

type BaseInputMultiLangTextProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'defaultValue' | 'id' | 'onChange' | 'type' | 'value' | 'readOnly' | 'disabled'
> & {
  value: MultiLangText | null;
  /** Must provide a label; it also doubles as the per-language drawer title. */
  label: string;
  /** Language slot names shown in the drawer (up to 3). Fewer than 2 hides the translate icon. */
  langLabel?: { languages: string[] };
  /** Content rendered inside the input, left-aligned (e.g. an icon). */
  contentBefore?: React.ReactNode;
  /** Visual style of the input box. Defaults to 'outline'. */
  appearance?: InputAppearance;
  /** Custom CSS class for the input root. */
  className?: string;
  /** Custom CSS styles for the input root. */
  style?: React.CSSProperties;
  /** Component used to render each per-language field. Must accept HuiInputTextProps. Defaults to HuiInputText. */
  textComponent?: React.ComponentType<HuiInputTextProps>;
} & ConditionalOnChange<(value: MultiLangText | null) => void>;

const RawInputMultiLangText: React.FC<
  BaseInputMultiLangTextProps & { id?: string; drawerTitle: string; isMobile?: boolean }
> = (props) => {
  const {
    value,
    onChange,
    drawerTitle,
    className,
    style,
    langLabel,
    textComponent: TextComponent = HuiInputText,
    isMobile = false,
    ...rest
  } = props;
  const readOnly = props.readOnly ?? false;
  const disabled = props.disabled ?? false;

  const languages = (langLabel?.languages ?? []).slice(0, 3);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);

  const interactive = !disabled && !readOnly;
  const showTranslate = languages.length > 1;

  const displayValue = value
    ? (value.valueInLangOne ?? value.valueInLangTwo ?? value.valueInLangThree ?? '')
    : '';

  const handleChange = (newValue: string | null) => {
    if (!value) {
      onChange?.({ valueInLangOne: newValue || null, valueInLangTwo: null, valueInLangThree: null });
      return;
    }
    if (value.valueInLangOne !== null) {
      onChange?.({ ...value, valueInLangOne: newValue || null });
    } else if (value.valueInLangTwo !== null) {
      onChange?.({ ...value, valueInLangTwo: newValue || null });
    } else if (value.valueInLangThree !== null) {
      onChange?.({ ...value, valueInLangThree: newValue || null });
    } else {
      onChange?.({ ...value, valueInLangOne: newValue || null });
    }
  };

  const handleFieldChange = (field: keyof MultiLangText, newValue: string | null) => {
    onChange?.({
      valueInLangOne: value?.valueInLangOne ?? null,
      valueInLangTwo: value?.valueInLangTwo ?? null,
      valueInLangThree: value?.valueInLangThree ?? null,
      [field]: newValue,
    });
  };

  // TextComponent's own prop type is the same readOnly/disabled/onChange discriminated union
  // (ConditionalOnChange) as this component's — but `interactive` here is already the combined
  // "neither flag is true" check, so TypeScript can't re-derive which single union branch these
  // props satisfy from `readOnly`/`disabled` alone. Building each props object as a plain
  // Record and casting once (rather than inlining individually-checked JSX attributes) keeps
  // this file from having to fork every call site into two near-identical JSX branches; the
  // actual runtime guarantee (onChange never fires when readOnly/disabled) still lives inside
  // TextComponent itself regardless of what gets passed in here.
  const mainFieldProps = {
    ...rest,
    className,
    clearable: false,
    contentAfter: showTranslate ? (
      <Languages
        className={cn(
          'h-4 w-4 text-muted-foreground',
          interactive ? 'cursor-pointer hover:text-foreground' : 'opacity-50'
        )}
        onClick={interactive ? () => setIsDrawerOpen(true) : undefined}
      />
    ) : undefined,
    disabled,
    label: null,
    noMessage: true,
    onChange: interactive ? handleChange : undefined,
    readOnly,
    style,
    value: displayValue,
  } as HuiInputTextProps;

  // Used on both mobile and desktop (only the style prop differs) — picked explicitly from the
  // already-resolved `isMobile` prop rather than rendering the auto-picking HuiDrawer, which
  // would call useIsMobile() again itself and reintroduce the HandyShadcnUiProvider requirement.
  const DrawerComponent = isMobile ? HuiDrawerM : HuiDrawerD;

  return (
    <>
      <TextComponent {...mainFieldProps} />
      {showTranslate && (
        <DrawerComponent
          className="rounded-r-xl border-r"
          onOpenChange={setIsDrawerOpen}
          open={isDrawerOpen}
          position="end"
          style={
            isMobile
              ? ({
                  '--drawer-content-max-height': '50vh',
                  minHeight: '33vh',
                } as React.CSSProperties)
              : ({ '--drawer-content-width': '24rem' } as React.CSSProperties)
          }
        >
          <HuiDrawerHeader
            action={
              <HuiIconButton
                aria-label="Close"
                className="-mr-2"
                icon={<X className="h-4 w-4" />}
                onClick={() => setIsDrawerOpen(false)}
              />
            }
            className="px-6"
            title={drawerTitle}
          />
          <HuiDrawerBody className="flex flex-col gap-4 px-6 py-4">
            <TextComponent
              {...({
                disabled,
                label: languages[0] || 'Lang One',
                onChange: interactive ? (v: string | null) => handleFieldChange('valueInLangOne', v) : undefined,
                readOnly,
                value: value?.valueInLangOne ?? null,
              } as HuiInputTextProps)}
            />
            {languages[1] && (
              <TextComponent
                {...({
                  disabled,
                  label: languages[1],
                  onChange: interactive ? (v: string | null) => handleFieldChange('valueInLangTwo', v) : undefined,
                  readOnly,
                  value: value?.valueInLangTwo ?? null,
                } as HuiInputTextProps)}
              />
            )}
            {languages[2] && (
              <TextComponent
                {...({
                  disabled,
                  label: languages[2],
                  onChange: interactive
                    ? (v: string | null) => handleFieldChange('valueInLangThree', v)
                    : undefined,
                  readOnly,
                  value: value?.valueInLangThree ?? null,
                } as HuiInputTextProps)}
              />
            )}
          </HuiDrawerBody>
        </DrawerComponent>
      )}
    </>
  );
};

const EnhancedInputMultiLangText = withInputField(RawInputMultiLangText);

/** Props for HuiInputMultiLangText. label is required and doubles as the per-language drawer title. */
type HuiInputMultiLangTextProps = BaseInputMultiLangTextProps & FieldLayoutProps;

const HuiInputMultiLangTextCore: React.FC<HuiInputMultiLangTextProps & { isMobile: boolean }> = ({
  isMobile,
  ...props
}) => {
  const { value, onChange } = props;
  const hasValue =
    !!value && (!!value.valueInLangOne || !!value.valueInLangTwo || !!value.valueInLangThree);
  const onClear =
    hasValue && !props.readOnly && !props.disabled ? () => onChange?.(null) : undefined;

  return (
    <EnhancedInputMultiLangText
      {...props}
      drawerTitle={props.label ?? props.placeholder ?? ''}
      isMobile={isMobile}
      onClear={onClear}
    />
  );
};

/** Desktop layout. */
const HuiInputMultiLangTextD: React.FC<HuiInputMultiLangTextProps> = (props) => (
  <HuiInputMultiLangTextCore {...props} isMobile={false} />
);

/** Mobile layout. */
const HuiInputMultiLangTextM: React.FC<HuiInputMultiLangTextProps> = (props) => (
  <HuiInputMultiLangTextCore {...props} isMobile={true} />
);

/** Text input with per-language values. Translate icon opens a drawer with one input per
 * configured language. Picks HuiInputMultiLangTextD or HuiInputMultiLangTextM via useIsMobile()
 * — use those directly instead when the viewport is already known, which also skips the
 * useIsMobile()/HandyShadcnUiProvider requirement entirely. */
const HuiInputMultiLangText: React.FC<HuiInputMultiLangTextProps> = (props) => {
  const isMobile = useIsMobile();
  return isMobile ? (
    <HuiInputMultiLangTextM {...props} />
  ) : (
    <HuiInputMultiLangTextD {...props} />
  );
};

export { HuiInputMultiLangText, HuiInputMultiLangTextD, HuiInputMultiLangTextM };
export type { HuiInputMultiLangTextProps, MultiLangText };
