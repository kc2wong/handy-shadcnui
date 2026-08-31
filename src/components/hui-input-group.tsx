import * as React from 'react';

import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import { withInputField, type FieldLayoutProps } from './with-input-field';

type GroupableInputProps<V extends string | number | Date> = FieldLayoutProps & {
  value?: V | null;
  onChange: (value: V | null) => void;
};

type HuiInputGroupItem<T extends GroupableInputProps<string | number | Date>> = {
  element: React.ReactElement<T>;
  /** Flex-grow factor relative to siblings. Defaults to 1. */
  weight?: number;
};

type HuiInputGroupProps<T extends GroupableInputProps<string | number | Date>> = Omit<
  FieldLayoutProps,
  'label'
> & {
  label: string;
  items: HuiInputGroupItem<T>[];
  /** Custom CSS class for the group container. */
  className?: string;
  /** Custom CSS styles for the group container. */
  style?: React.CSSProperties;
};

type RawInputGroupProps = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  items: Array<{ element: React.ReactElement<any>; weight?: number }>;
  id?: string;
  className?: string;
  style?: React.CSSProperties;
  readOnly?: boolean;
  disabled?: boolean;
  isMobile?: boolean;
};

const RawInputGroup: React.FC<RawInputGroupProps> = ({
  items,
  className,
  style,
  isMobile = false,
}) => {
  return (
    <div
      className={cn('flex w-full', isMobile ? 'flex-col gap-1' : 'flex-row gap-4', className)}
      style={style}
    >
      {items.map(({ element, weight = 1 }, index) => {
        const { label, placeholder } = element.props;
        const finalPlaceholder = placeholder ?? label;

        return (
          <div
            key={index}
            style={isMobile ? { flex: '1 1 auto' } : { flex: `${weight} 1 0px`, minWidth: 0 }}
          >
            {React.cloneElement(element, {
              label: null,
              noMessage: false,
              placeholder: finalPlaceholder,
            })}
          </div>
        );
      })}
    </div>
  );
};

const EnhancedInputGroup = withInputField(RawInputGroup);

const HuiInputGroupCore = <T extends GroupableInputProps<string | number | Date>>(
  props: HuiInputGroupProps<T> & { isMobile: boolean }
): React.ReactElement => {
  const { items, className, style, isMobile } = props;

  const hasValue = items.some(({ element }) => {
    const val = element.props.value;
    return val != null && val !== '';
  });

  const onClear = hasValue
    ? () => items.forEach(({ element }) => element.props.onChange(null))
    : undefined;

  return (
    <EnhancedInputGroup
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      {...(props as any)}
      className={className}
      isMobile={isMobile}
      noMessage
      onClear={onClear}
      style={style}
    />
  );
};

/** Desktop layout — items laid out in a row, weighted by `weight`. */
const HuiInputGroupD = <T extends GroupableInputProps<string | number | Date>>(
  props: HuiInputGroupProps<T>
): React.ReactElement => <HuiInputGroupCore {...props} isMobile={false} />;

/** Mobile layout — items stack vertically regardless of `weight`. */
const HuiInputGroupM = <T extends GroupableInputProps<string | number | Date>>(
  props: HuiInputGroupProps<T>
): React.ReactElement => <HuiInputGroupCore {...props} isMobile={true} />;

/**
 * Groups multiple inputs under one shared label with weighted flex distribution. Items stack
 * vertically on mobile regardless of weight. Each item's own label is hidden — the group label
 * takes over — while each item keeps its own error/info message area. Picks HuiInputGroupD or
 * HuiInputGroupM via useIsMobile() — use those directly instead when the viewport is already
 * known, which also skips the useIsMobile()/HandyShadcnUiProvider requirement entirely.
 */
const HuiInputGroup = <T extends GroupableInputProps<string | number | Date>>(
  props: HuiInputGroupProps<T>
): React.ReactElement => {
  const isMobile = useIsMobile();
  return isMobile ? <HuiInputGroupM {...props} /> : <HuiInputGroupD {...props} />;
};

export { HuiInputGroup, HuiInputGroupD, HuiInputGroupM };
export type { HuiInputGroupProps };
