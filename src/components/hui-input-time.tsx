import { ChevronDown, ChevronUp } from 'lucide-react';
import * as React from 'react';

import { Input } from '@/components/shadcn/ui/input';
import { cn } from '@/lib/utils';

import { withInputField, type FieldLayoutProps } from './with-input-field';

type Time = {
  hour: number;
  minute: number;
  second: number;
};

type BaseInputTimeProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  'defaultValue' | 'id' | 'onChange' | 'type' | 'value'
> & {
  value: Time | null;
  onChange: (time: Time | null) => void;
  /** When true, show the time in 24-hour format, otherwise show an AM/PM toggle. Defaults to true. */
  in24HourFormat?: boolean;
  /** When true, allow selecting a value for seconds. Defaults to false. */
  withSeconds?: boolean;
  /** When true, incrementing past a segment boundary (e.g. 59m -> 0m) also advances the next segment. */
  cascadeCarry?: boolean;
  /** Custom CSS class for the input root. */
  className?: string;
  /** Custom CSS styles for the input root. */
  style?: React.CSSProperties;
};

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

const RawInputTime: React.FC<BaseInputTimeProps & { id?: string }> = (props) => {
  const {
    value,
    onChange,
    in24HourFormat = true,
    withSeconds = false,
    cascadeCarry = false,
    readOnly = false,
    disabled,
    className,
    style,
    id,
    ...rest
  } = props;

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
    onChange(adjustTime(value, segment, delta, cascadeCarry));
  };

  const handleAmPmToggle = () => {
    if (!interactive) {
      return;
    }
    const base = value ?? NULL_TIME;
    onChange({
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
    <div className={cn('relative', className)} style={style}>
      <Input
        {...rest}
        ref={inputRef}
        autoComplete="off"
        className={cn(showAmPm && 'pl-9', 'pr-8')}
        disabled={disabled}
        id={id}
        onBlur={handleBlur}
        onClick={handleClick}
        onFocus={handleFocus}
        onKeyDown={(e) => {
          if (e.key !== 'Tab') {
            e.preventDefault();
          }
        }}
        readOnly={readOnly}
        style={{ minWidth: withSeconds ? '8ch' : '5ch' }}
        type="text"
        value={formatTime(value, withSeconds, in24HourFormat)}
      />
      {showAmPm && (
        <span
          className={cn(
            'absolute inset-y-0 left-2.5 flex items-center text-xs font-semibold select-none',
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
      <div className="absolute inset-y-0 right-2.5 flex flex-col items-center justify-center">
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
      </div>
    </div>
  );
};

const EnhancedInputTime = withInputField(RawInputTime);

/** Props for HuiInputTime. */
type HuiInputTimeProps = BaseInputTimeProps & FieldLayoutProps;

/** Time picker with up/down arrows to adjust the active hh:mm[:ss] segment. Typing is disabled; shows an AM/PM toggle when in24HourFormat is false. */
const HuiInputTime: React.FC<HuiInputTimeProps> = (props) => {
  const { value, onChange, ...rest } = props;
  const onClear =
    value !== null && !props.readOnly && !props.disabled ? () => onChange(null) : undefined;

  return <EnhancedInputTime {...rest} onChange={onChange} onClear={onClear} value={value} />;
};

export { HuiInputTime };
export type { HuiInputTimeProps, Time as HuiTime };
