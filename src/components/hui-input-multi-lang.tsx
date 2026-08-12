import { Languages, X } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/shadcn/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/shadcn/ui/drawer';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import { HuiInputText, type HuiInputTextProps } from './hui-input-text';
import { withInputField, type FieldLayoutProps, type InputAppearance } from './with-input-field';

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
  'defaultValue' | 'id' | 'onChange' | 'type' | 'value'
> & {
  value: MultiLangText | null;
  onChange: (value: MultiLangText | null) => void;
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
};

const RawInputMultiLangText: React.FC<
  BaseInputMultiLangTextProps & { id?: string; drawerTitle: string }
> = (props) => {
  const {
    value,
    onChange,
    disabled,
    drawerTitle,
    className,
    readOnly = false,
    style,
    langLabel,
    textComponent: TextComponent = HuiInputText,
    ...rest
  } = props;

  const isMobile = useIsMobile();
  const languages = (langLabel?.languages ?? []).slice(0, 3);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);

  const interactive = !disabled && !readOnly;
  const showTranslate = languages.length > 1;

  const displayValue = value
    ? (value.valueInLangOne ?? value.valueInLangTwo ?? value.valueInLangThree ?? '')
    : '';

  const handleChange = (newValue: string | null) => {
    if (!value) {
      onChange({ valueInLangOne: newValue || null, valueInLangTwo: null, valueInLangThree: null });
      return;
    }
    if (value.valueInLangOne !== null) {
      onChange({ ...value, valueInLangOne: newValue || null });
    } else if (value.valueInLangTwo !== null) {
      onChange({ ...value, valueInLangTwo: newValue || null });
    } else if (value.valueInLangThree !== null) {
      onChange({ ...value, valueInLangThree: newValue || null });
    } else {
      onChange({ ...value, valueInLangOne: newValue || null });
    }
  };

  const handleFieldChange = (field: keyof MultiLangText, newValue: string | null) => {
    onChange({
      valueInLangOne: value?.valueInLangOne ?? null,
      valueInLangTwo: value?.valueInLangTwo ?? null,
      valueInLangThree: value?.valueInLangThree ?? null,
      [field]: newValue,
    });
  };

  return (
    <>
      <TextComponent
        {...rest}
        className={className}
        clearable={false}
        contentAfter={
          showTranslate ? (
            <Languages
              className={cn(
                'h-4 w-4 text-muted-foreground',
                interactive ? 'cursor-pointer hover:text-foreground' : 'opacity-50'
              )}
              onClick={interactive ? () => setIsDrawerOpen(true) : undefined}
            />
          ) : undefined
        }
        disabled={disabled}
        label={null}
        noMessage
        onChange={handleChange}
        readOnly={readOnly}
        style={style}
        value={displayValue}
      />
      {showTranslate && (
        <Drawer
          onOpenChange={setIsDrawerOpen}
          open={isDrawerOpen}
          swipeDirection={isMobile ? 'down' : 'right'}
        >
          <DrawerContent
            className={cn(!isMobile && 'max-w-[60vw]')}
            style={
              isMobile
                ? ({ '--drawer-content-max-height': '50vh' } as React.CSSProperties)
                : ({ '--drawer-content-width': '24rem' } as React.CSSProperties)
            }
          >
            <DrawerHeader className="flex flex-row items-center justify-between px-6">
              <DrawerTitle>{drawerTitle}</DrawerTitle>
              <DrawerClose
                render={
                  <Button aria-label="Close" className="-mr-2" size="icon" variant="ghost">
                    <X className="h-4 w-4" />
                  </Button>
                }
              />
            </DrawerHeader>
            <div className="flex flex-col gap-4 overflow-y-auto px-6 py-4">
              <TextComponent
                disabled={disabled}
                label={languages[0] || 'Lang One'}
                onChange={(v) => handleFieldChange('valueInLangOne', v)}
                readOnly={readOnly}
                value={value?.valueInLangOne ?? null}
              />
              {languages[1] && (
                <TextComponent
                  disabled={disabled}
                  label={languages[1]}
                  onChange={(v) => handleFieldChange('valueInLangTwo', v)}
                  readOnly={readOnly}
                  value={value?.valueInLangTwo ?? null}
                />
              )}
              {languages[2] && (
                <TextComponent
                  disabled={disabled}
                  label={languages[2]}
                  onChange={(v) => handleFieldChange('valueInLangThree', v)}
                  readOnly={readOnly}
                  value={value?.valueInLangThree ?? null}
                />
              )}
            </div>
          </DrawerContent>
        </Drawer>
      )}
    </>
  );
};

const EnhancedInputMultiLangText = withInputField(RawInputMultiLangText);

/** Props for HuiInputMultiLangText. label is required and doubles as the per-language drawer title. */
type HuiInputMultiLangTextProps = BaseInputMultiLangTextProps & FieldLayoutProps;

/** Text input with per-language values. Translate icon opens a drawer with one input per configured language. */
const HuiInputMultiLangText: React.FC<HuiInputMultiLangTextProps> = (props) => {
  const { value, onChange, ...rest } = props;
  const hasValue =
    !!value && (!!value.valueInLangOne || !!value.valueInLangTwo || !!value.valueInLangThree);
  const onClear = hasValue && !props.readOnly && !props.disabled ? () => onChange(null) : undefined;

  return (
    <EnhancedInputMultiLangText
      {...rest}
      drawerTitle={props.label ?? props.placeholder ?? ''}
      onChange={onChange}
      onClear={onClear}
      value={value}
    />
  );
};

export { HuiInputMultiLangText };
export type { HuiInputMultiLangTextProps, MultiLangText };
