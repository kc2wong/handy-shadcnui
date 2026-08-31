import { ChevronDown, ChevronUp } from 'lucide-react';
import * as React from 'react';

import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/shadcn/ui/input-group';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

import {
  inputAppearanceClass,
  withInputField,
  type ConditionalOnChange,
  type FieldLayoutProps,
  type InputAppearance,
} from './with-input-field';

type Time = {
  hour: number;
  minute: number;
  second: number;
};

type BaseInputTimeProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'defaultValue' | 'id' | 'onChange' | 'type' | 'value' | 'readOnly' | 'disabled'
> & {
  value: Time | null;
  /** When true, show the time in 24-hour format, otherwise show an AM/PM toggle. Defaults to true. */
  in24HourFormat?: boolean;
  /** When true, allow selecting a value for seconds. Defaults to false. */
  withSeconds?: boolean;
  /** When true, incrementing past a segment boundary (e.g. 59m -> 0m) also advances the next segment. */
  cascadeCarry?: boolean;
  /** Content rendered inside the input, left-aligned (e.g. an icon). Shares space with the AM/PM toggle. */
  contentBefore?: React.ReactNode;
  /** Visual style of the input box. Defaults to 'outline'. */
  appearance?: InputAppearance;
  /** Custom CSS class for the input root. */
  className?: string;
  /** Custom CSS styles for the input root. */
  style?: React.CSSProperties;
} & ConditionalOnChange<(time: Time | null) => void>;

// ─── Helpers ─────────────────────────────────────────────────────────────────

type Segment = 'h' | 'm' | 's';

const NULL_TIME: Time = { hour: 0, minute: 0, second: 0 };

const formatTime = (value: Time | null, withSeconds: boolean, in24HourFormat: boolean): string => {
  if (value === null) {
    return '';
  }
  const displayH = in24HourFormat ? value.hour : value.hour % 12 || 12;
  const hStr = String(displayH).padStart(2, '0');
  const mStr = String(value.minute).padStart(2, '0');
  const sStr = String(value.second).padStart(2, '0');
  return withSeconds ? `${hStr}:${mStr}:${sStr}` : `${hStr}:${mStr}`;
};

const getSegment = (pos: number | null | undefined, withSeconds: boolean): Segment => {
  if (pos == null) {
    return withSeconds ? 's' : 'm';
  }
  if (pos < 3) {
    return 'h';
  }
  if (pos < 6) {
    return 'm';
  }
  return 's';
};

const adjustTime = (
  value: Time | null,
  segment: Segment,
  delta: 1 | -1,
  advanceNext: boolean
): Time => {
  const base = value ?? NULL_TIME;

  if (segment === 's') {
    const next = base.second + delta;
    if (advanceNext && next < 0) {
      return adjustTime({ ...base, second: 59 }, 'm', -1, advanceNext);
    }
    if (advanceNext && next >= 60) {
      return adjustTime({ ...base, second: 0 }, 'm', 1, advanceNext);
    }
    return { ...base, second: (next + 60) % 60 };
  }

  if (segment === 'm') {
    const next = base.minute + delta;
    if (advanceNext && next < 0) {
      return adjustTime({ ...base, minute: 59 }, 'h', -1, advanceNext);
    }
    if (advanceNext && next >= 60) {
      return adjustTime({ ...base, minute: 0 }, 'h', 1, advanceNext);
    }
    return { ...base, minute: (next + 60) % 60 };
  }

  return { ...base, hour: (base.hour + delta + 24) % 24 };
};

// ─── Component ───────────────────────────────────────────────────────────────

const RawInputTime: React.FC<BaseInputTimeProps & { id?: string; isMobile?: boolean }> = (
  props
) => {
  const {
    value,
    onChange,
    in24HourFormat = true,
    withSeconds = false,
    cascadeCarry = false,
    className,
    style,
    id,
    contentBefore,
    appearance,
    // Not used by this component — discarded here rather than left in `...rest`, which is
    // spread onto the underlying <input>, where an unrecognized `isMobile` attribute would
    // otherwise trigger a React DOM warning.
    isMobile: _isMobile,
    ...rest
  } = props;
  const readOnly = props.readOnly ?? false;
  const disabled = props.disabled ?? false;

  const inputRef = React.useRef<HTMLInputElement>(null);
  const [activeSegment, setActiveSegment] = React.useState<Segment | null>(null);
  const pendingCursorPos = React.useRef<number | null>(null);

  const interactive = !readOnly && !disabled;
  const isPm = value !== null && value.hour >= 12;
  const showAmPm = !in24HourFormat && value !== null;

  React.useEffect(() => {
    if (pendingCursorPos.current !== null && inputRef.current) {
      inputRef.current.setSelectionRange(pendingCursorPos.current, pendingCursorPos.current);
      pendingCursorPos.current = null;
    }
  });

  const handleClick = () => {
    setActiveSegment(getSegment(inputRef.current?.selectionStart, withSeconds));
  };

  const handleFocus = () => {
    setActiveSegment(getSegment(inputRef.current?.selectionStart, withSeconds));
  };

  const handleBlur = () => setActiveSegment(null);

  const handleArrow = (delta: 1 | -1) => {
    if (!interactive) {
      return;
    }
    const segment = activeSegment ?? (withSeconds ? 's' : 'm');
    pendingCursorPos.current = inputRef.current?.selectionStart ?? null;
    onChange?.(adjustTime(value, segment, delta, cascadeCarry));
  };

  const handleAmPmToggle = () => {
    if (!interactive) {
      return;
    }
    const base = value ?? NULL_TIME;
    onChange?.({
      ...base,
      hour: base.hour >= 12 ? base.hour - 12 : base.hour + 12,
    });
  };

  const arrowClass = (enabled: boolean) =>
    cn(
      'h-3 w-3 text-muted-foreground',
      enabled ? 'cursor-pointer hover:text-foreground' : 'opacity-50'
    );

  return (
    <InputGroup className={cn(inputAppearanceClass(appearance), className)} style={style}>
      {(contentBefore || showAmPm) && (
        <InputGroupAddon className="gap-1.5">
          {contentBefore}
          {showAmPm && (
            <span
              className={cn(
                'text-xs font-semibold select-none',
                interactive
                  ? 'cursor-pointer text-foreground'
                  : 'cursor-default text-muted-foreground opacity-50'
              )}
              onClick={interactive ? handleAmPmToggle : undefined}
              onMouseDown={interactive ? (e) => e.preventDefault() : undefined}
            >
              {isPm ? 'PM' : 'AM'}
            </span>
          )}
        </InputGroupAddon>
      )}
      <InputGroupInput
        {...rest}
        ref={inputRef}
        autoComplete="off"
        disabled={disabled}
        id={id}
        onBlur={handleBlur}
        onClick={handleClick}
        onFocus={handleFocus}
        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
          if (e.key !== 'Tab') {
            e.preventDefault();
          }
        }}
        readOnly={readOnly}
        style={{ minWidth: withSeconds ? '8ch' : '5ch' }}
        type="text"
        value={formatTime(value, withSeconds, in24HourFormat)}
      />
      <InputGroupAddon align="inline-end" className="flex-col gap-0 py-0">
        <ChevronUp
          className={arrowClass(interactive)}
          onClick={() => handleArrow(1)}
          onMouseDown={(e) => e.preventDefault()}
        />
        <ChevronDown
          className={arrowClass(interactive)}
          onClick={() => handleArrow(-1)}
          onMouseDown={(e) => e.preventDefault()}
        />
      </InputGroupAddon>
    </InputGroup>
  );
};

const EnhancedInputTime = withInputField(RawInputTime);

/** Props for HuiInputTime. */
type HuiInputTimeProps = BaseInputTimeProps & FieldLayoutProps;

const HuiInputTimeCore: React.FC<HuiInputTimeProps & { isMobile: boolean }> = ({
  // No longer forwarded anywhere — withInputField's own layout is CSS-driven now (see
  // with-input-field.tsx) — but HuiInputTimeD/M (below) still pass it, so it stays in the type
  // rather than touching the D/M split itself.
  isMobile: _isMobile,
  ...props
}) => {
  const { value, onChange } = props;
  const onClear =
    value !== null && !props.readOnly && !props.disabled ? () => onChange?.(null) : undefined;

  return <EnhancedInputTime {...props} onClear={onClear} />;
};

/** Desktop layout. */
const HuiInputTimeD: React.FC<HuiInputTimeProps> = (props) => (
  <HuiInputTimeCore {...props} isMobile={false} />
);

/** Mobile layout. */
const HuiInputTimeM: React.FC<HuiInputTimeProps> = (props) => (
  <HuiInputTimeCore {...props} isMobile={true} />
);

/** Time picker with up/down arrows to adjust the active hh:mm[:ss] segment. Typing is disabled;
 * shows an AM/PM toggle when in24HourFormat is false. Picks HuiInputTimeD or HuiInputTimeM via
 * useIsMobile() — use those directly instead when the viewport is already known, which also
 * skips the useIsMobile()/HandyShadcnUiProvider requirement entirely. */
const HuiInputTime: React.FC<HuiInputTimeProps> = (props) => {
  const isMobile = useIsMobile();
  return isMobile ? <HuiInputTimeM {...props} /> : <HuiInputTimeD {...props} />;
};

export { HuiInputTime, HuiInputTimeD, HuiInputTimeM };
export type { HuiInputTimeProps, Time as HuiTime };
